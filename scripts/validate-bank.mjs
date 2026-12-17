import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const DEFAULT_THRESHOLD = 0.82;
const UNIVERSAL = ["seluruh", "semua", "setiap", "tiap", "masing-masing"];
const PARTICULAR = ["sebagian", "beberapa", "sejumlah", "sebagian besar", "mayoritas"];
const NEGATIVE_UNIVERSAL = ["tidak ada", "tak ada", "tidak seorang pun", "tak seorang pun", "bukan seluruh", "tidak semua", "tak semua"];
const EXISTENTIAL = ["ada", "terdapat"];
const NEGATION = ["tidak", "bukan", "belum", "tanpa", "tak"];
const QUANTIFIERS = [...NEGATIVE_UNIVERSAL, ...PARTICULAR, ...UNIVERSAL, ...EXISTENTIAL].sort((a,b)=>b.length-a.length);

export function normalizeText(value) {
  return String(value ?? "").normalize("NFKC").toLocaleLowerCase("id-ID")
    .replace(/[’‘\`]/g, "'").trim().replace(/\s+/g, " ");
}
function words(value) { return normalizeText(value).match(/[\p{L}\p{N}]+|[\p{S}]/gu) ?? []; }

function extractQuantifiers(text) {
  const tokens=words(text), found=[], consumed=new Set();
  for(let i=0;i<tokens.length;i++) {
    if(consumed.has(i)) continue;
    const phrase=QUANTIFIERS.find((candidate)=>{
      const parts=candidate.split(" ");
      return parts.every((part,offset)=>tokens[i+offset]===part&&!consumed.has(i+offset));
    });
    if(!phrase) continue;
    const parts=phrase.split(" ");
    for(let j=0;j<parts.length;j++) consumed.add(i+j);
    const context=tokens;
    const target=tokens.slice(i+parts.length,i+parts.length+2)
      .filter((token)=>!["yang","akan","telah","sudah","dapat","harus","perlu","bisa","dalam","pada","di","ke","dari","untuk","dengan","secara","adalah"].includes(token));
    const preceding=tokens.slice(Math.max(0,i-2),i);
    const negative=NEGATION.some((term)=>preceding.includes(term))||phrase.startsWith("tidak ")||phrase.startsWith("tak ")||phrase.startsWith("bukan ");
    let polarity="other";
    if(NEGATIVE_UNIVERSAL.includes(phrase)) polarity="negative-universal";
    else if(UNIVERSAL.includes(phrase)) polarity=negative?"negative-universal":"universal";
    else if(PARTICULAR.includes(phrase)) polarity=negative?"negative-particular":"particular";
    else if(EXISTENTIAL.includes(phrase)) polarity="existential";
    found.push({phrase,polarity,target:target.join(" "),clause:context.join(" "),tokenIndex:i});
  }
  return found;
}
const OPPOSITES=new Set(["universal|negative-universal","negative-universal|universal","existential|negative-universal","negative-universal|existential"]);
function compareQuantifiers(left,right,leftText,rightText) {
  const conflicts=[];
  const strip=(text,phrase)=>normalizeText(text).replace(new RegExp("\\b"+phrase.replace(/ /g,"\\s+")+"\\b","i"),"").trim();
  for(const a of left) for(const b of right) {
    if(OPPOSITES.has(a.polarity+"|"+b.polarity)&&strip(leftText,a.phrase)===strip(rightText,b.phrase))
      conflicts.push({left:a,right:b,reason:"same exact normalized proposition with incompatible quantifier"});
  }
  return conflicts;
}
export function quantifierConflicts(leftText,rightText) {
  return compareQuantifiers(extractQuantifiers(leftText),extractQuantifiers(rightText),leftText,rightText);
}
export function tokenize(value) {
  const tokens=words(value),set=new Set(tokens);
  for(let i=0;i<tokens.length-1;i++) set.add(tokens[i]+"_"+tokens[i+1]);
  return [...set].sort();
}
export function lexicalSimilarity(leftText,rightText) { return jaccard(tokenize(leftText),tokenize(rightText)); }
function questionText(item) { return item?.question??item?.q??item?.stem??item?.prompt??""; }
function questionId(item,index) { return String(item?.id??item?.question_id??("row-"+(index+1))); }
function jaccard(a,b) {
  let i=0,j=0,intersection=0;
  while(i<a.length&&j<b.length) {
    if(a[i]===b[j]) {intersection++;i++;j++;}
    else if(a[i]<b[j]) i++; else j++;
  }
  return intersection/(a.length+b.length-intersection);
}
function unionFind(size) {
  const parent=Uint32Array.from({length:size},(_,i)=>i),rank=new Uint8Array(size);
  function find(x) {let root=x;while(parent[root]!==root)root=parent[root];while(parent[x]!==x){const next=parent[x];parent[x]=root;x=next;}return root;}
  function union(a,b) {let ra=find(a),rb=find(b);if(ra===rb)return;if(rank[ra]<rank[rb])[ra,rb]=[rb,ra];parent[rb]=ra;if(rank[ra]===rank[rb])rank[ra]++;}
  return {find,union};
}
function loadInput(path) {
  const parsed=JSON.parse(readFileSync(path,"utf8"));
  if(Array.isArray(parsed)) return parsed;
  if(Array.isArray(parsed.questions)) return parsed.questions;
  if(Array.isArray(parsed.sets)) return parsed.sets.flatMap((set)=>set.questions??[]);
  if(Array.isArray(parsed.items)) return parsed.items;
  throw new Error("Unsupported bank shape: expected array, questions, sets[].questions, or items.");
}

export function validateBank(input,options={}) {
  const started=performance.now(),threshold=Number(options.threshold??DEFAULT_THRESHOLD);
  const budgetMs=Number(options.budgetMs??30000),maxHeapMb=Number(options.maxHeapMb??512);
  if(!(threshold>0&&threshold<=1)) throw new RangeError("threshold must be in (0, 1].");
  if(!(budgetMs>0)||!(maxHeapMb>0)) throw new RangeError("budgets must be positive.");
  const initialHeapBytes=process.memoryUsage().heapUsed;
  let incompleteReason=null;
  const checkBudget=()=>performance.now()-started>budgetMs?"time-budget-exceeded":process.memoryUsage().heapUsed/1048576>maxHeapMb?"memory-budget-exceeded":null;
  const questions=[];
  for(let index=0;index<input.length;index++) {
    const item=input[index];
    questions.push({id:questionId(item,index),text:String(questionText(item)),tokens:tokenize(questionText(item)),index});
    if((index&127)===127){incompleteReason=checkBudget();if(incompleteReason)break;}
  }
  const errors=[],warnings=[],ids=new Set();
  if(!input.length) errors.push("Bank must contain questions.");
  for(const q of questions) {
    if(!q.text.trim()) errors.push(q.id+": empty question text");
    else if(!q.tokens.length) errors.push(q.id+": no usable question tokens");
    if(ids.has(q.id)) errors.push(q.id+": duplicate question ID");
    ids.add(q.id);
  }
  const quantifierIssues=[];
  // Premises in different question records are independent hypotheticals.
  incompleteReason=incompleteReason??checkBudget();

  // PPJoin: global rare-token order, full prefixes, exact length bounds, complete postings,
  // integer token IDs, exact Jaccard verification, and no sampling or candidate truncation.
  const df=new Map();
  for(let qi=0;qi<questions.length&&!incompleteReason;qi++) {
    for(const token of questions[qi].tokens)df.set(token,(df.get(token)||0)+1);
    if((qi&127)===127)incompleteReason=checkBudget();
  }
  incompleteReason=incompleteReason??checkBudget();
  const vocabulary=[...df.keys()].sort((a,b)=>(df.get(a)-df.get(b))||a.localeCompare(b));
  const tokenId=new Map(vocabulary.map((token,index)=>[token,index]));
  const ordered=questions.map((q)=>({...q,tokens:Uint32Array.from(q.tokens.map((token)=>tokenId.get(token)).sort((a,b)=>a-b))}));
  // Multiplication can round above an integer, e.g. (29/35)*35.
  // Use the same ratio comparison as exact verification at the boundary.
  const prefixLength=(length)=>{
    if(!length)return 0;
    const floor=Math.floor(threshold*length);
    const required=floor/length>=threshold ? floor : floor+1;
    return length-required+1;
  };
  const inverted=new Map(),verified=[],uf=unionFind(questions.length);
  let candidatePairsEvaluated=0,indexEntriesTotal=0;
  for(let i=0;i<ordered.length&&!incompleteReason;i++) {
    const current=ordered[i],length=current.tokens.length,seen=new Set();
    const prefix=prefixLength(length);
    for(let p=0;p<prefix;p++) {
      const posting=inverted.get(current.tokens[p]);
      if(!posting)continue;
      for(const prior of posting) {
        if(Math.min(prior.length,length)/Math.max(prior.length,length)<threshold||seen.has(prior.index))continue;
        seen.add(prior.index);candidatePairsEvaluated++;
        const similarity=jaccard(questions[prior.index].tokens,questions[i].tokens);
        if(similarity>=threshold) {
          verified.push({leftId:questions[prior.index].id,rightId:current.id,similarity:Number(similarity.toFixed(6))});
          uf.union(prior.index,i);
        }
        incompleteReason=checkBudget();if(incompleteReason)break;
      }
      if(incompleteReason)break;
    }
    if(incompleteReason)break;
    for(let p=0;p<prefix;p++) {
      const token=current.tokens[p];
      if(!inverted.has(token))inverted.set(token,[]);
      inverted.get(token).push({index:i,length:current.tokens.length});indexEntriesTotal++;
    }
    incompleteReason=checkBudget();
  }
  const theoreticalPairs=questions.length*(questions.length-1)/2;
  if(incompleteReason)errors.push("Validation incomplete: "+incompleteReason+"; results are not a PASS.");
  if(quantifierIssues.length)warnings.push(quantifierIssues.length+" potential quantifier-scope conflicts require human review.");
  if(verified.length)warnings.push(verified.length+" lexical near-duplicate pairs found; review clusters before accepting the bank.");
  const groups=new Map();
  for(let i=0;i<questions.length;i++){const root=uf.find(i);if(!groups.has(root))groups.set(root,[]);groups.get(root).push(questions[i].id);}
  const duplicateClusters=[...groups.values()].filter((group)=>group.length>1).map((group)=>group.sort());
  const elapsedMs=Number((performance.now()-started).toFixed(2));
  const report={
    status:incompleteReason?"INCOMPLETE":errors.length?"FAIL":warnings.length?"REVIEW":"PASS",
    incomplete:Boolean(incompleteReason),incompleteReason,threshold,thresholdCalibrated:false,
    similarityDefinition:"Jaccard over normalized word-unigram plus adjacent-word-bigram token sets; lexical overlap only, not arbitrary semantic paraphrases.",
    quantifierScopeMethod:"Cross-question contradiction detection disabled; standalone helper requires exact normalized proposition equality and remains heuristic.",
    questionCount:questions.length,errors,warnings,quantifierIssues,
    nearDuplicatePairs:verified.sort((a,b)=>a.leftId.localeCompare(b.leftId)||a.rightId.localeCompare(b.rightId)),
    duplicateClusters,
    stats:{elapsedMs,candidatePairsEvaluated,theoreticalPairs,indexEntriesTotal,documentFrequencyTerms:df.size,
      heapDeltaMb:Number(((process.memoryUsage().heapUsed-initialHeapBytes)/1048576).toFixed(2))}
  };
  if(incompleteReason)report.status="INCOMPLETE";
  return report;
}

export function benchmarkBank(count=10000,options={}) {
  const vocabulary=Array.from({length:50000},(_,i)=>"termtopik"+i);
  const questions=Array.from({length:count},(_,i)=>{
    const seed=i<300?Math.floor(i/3):i;
    let state=((seed+1)*0x9e3779b1)>>>0;
    const terms=[];
    for(let n=0;n<10;n++){state=(Math.imul(state,1664525)+1013904223)>>>0;terms.push(vocabulary[state%vocabulary.length]);}
    return {id:"BENCH-"+String(i+1).padStart(5,"0"),question:"Dalam pelayanan publik petugas wajib memeriksa dokumen warga sesuai prosedur "+terms.join(" ")+"."};
  });
  const before=process.memoryUsage().heapUsed,report=validateBank(questions,{...options,initialHeapBytes:before});
  return {...report,benchmark:{requestedDocuments:count,elapsedMs:report.stats.elapsedMs,candidatePairsEvaluated:report.stats.candidatePairsEvaluated,
    theoreticalPairs:report.stats.theoreticalPairs,indexEntriesTotal:report.stats.indexEntriesTotal,heapDeltaMb:report.stats.heapDeltaMb,
    syntheticProfile:"sparse deterministic vocabulary with 100 planted three-item duplicate clusters"}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const args=process.argv.slice(2),benchmarkIndex=args.indexOf("--benchmark");
  let report;
  if(benchmarkIndex>=0)report=benchmarkBank(Number(args[benchmarkIndex+1]||10000));
  else {
    const valueFor=(flag)=>{const index=args.indexOf(flag);if(index<0)return undefined;if(index+1>=args.length||args[index+1].startsWith("--"))throw new Error(flag+" requires a value.");return args[index+1];};
    const file=args.find((arg,index)=>!arg.startsWith("--")&&args[index-1]!=="--threshold"&&args[index-1]!=="--budget-ms")||"data/BelajarSKD_QuestionBank_v3_draft.json";
    report=validateBank(loadInput(file),{threshold:valueFor("--threshold")!==undefined?Number(valueFor("--threshold")):DEFAULT_THRESHOLD,
      budgetMs:valueFor("--budget-ms")!==undefined?Number(valueFor("--budget-ms")):30000});
    report.source=file;
  }
  console.log(JSON.stringify(report,null,2));
  if(report.status==="FAIL"||report.status==="INCOMPLETE")process.exitCode=1;
}