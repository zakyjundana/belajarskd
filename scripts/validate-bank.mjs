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
    .replace(/[’‘\`]/g, "'").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}
function words(value) { return normalizeText(value).split(" ").filter(Boolean); }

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
    const context=tokens.slice(Math.max(0,i-3),Math.min(tokens.length,i+parts.length+5));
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
const OPPOSITES=new Set(["universal|particular","particular|universal","universal|negative-universal","negative-universal|universal","particular|negative-particular","negative-particular|particular","existential|negative-universal","negative-universal|existential"]);
function compareQuantifiers(left,right) {
  const conflicts=[];
  for(const a of left) for(const b of right) {
    if(!a.target||!b.target) continue;
    const at=new Set(words(a.target)),bt=new Set(words(b.target));
    const overlap=[...at].filter((token)=>bt.has(token)).length;
    if(overlap/Math.max(1,Math.min(at.size,bt.size))<0.5) continue;
    if(OPPOSITES.has(a.polarity+"|"+b.polarity)) conflicts.push({left:a,right:b,reason:"same target with incompatible quantifier polarity"});
  }
  return conflicts;
}
export function quantifierConflicts(leftText,rightText) {
  return compareQuantifiers(extractQuantifiers(leftText),extractQuantifiers(rightText));
}
function tokenize(value) {
  const tokens=words(value),set=new Set(tokens);
  for(let i=0;i<tokens.length-1;i++) set.add(tokens[i]+"_"+tokens[i+1]);
  return [...set].sort();
}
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
  const questions=input.map((item,index)=>({id:questionId(item,index),text:String(questionText(item)),tokens:tokenize(questionText(item)),index}));
  const errors=[],warnings=[],ids=new Set();
  for(const q of questions) {
    if(!q.text.trim()) errors.push(q.id+": empty question text");
    if(ids.has(q.id)) errors.push(q.id+": duplicate question ID");
    ids.add(q.id);
  }
  let incompleteReason=null;
  const checkBudget=()=>{
    if(performance.now()-started>budgetMs) return "time-budget-exceeded";
    if(process.memoryUsage().heapUsed/1048576>maxHeapMb) return "memory-budget-exceeded";
    return null;
  };
  const quantifierById=questions.map((q)=>extractQuantifiers(q.text)),targetIndex=new Map(),quantifierIssues=[];
  for(let i=0;i<quantifierById.length;i++) for(const quantifier of quantifierById[i]) {
    for(const token of new Set(words(quantifier.target))) {
      if(!targetIndex.has(token)) targetIndex.set(token,new Set());
      targetIndex.get(token).add(i);
    }
  }
  const quantifierPairs=new Set();
  for(const indices of targetIndex.values()) {
    const list=[...indices].sort((a,b)=>a-b);
    for(let a=0;a<list.length;a++) for(let b=a+1;b<list.length;b++) {
      quantifierPairs.add(list[a]+":"+list[b]);
      if((quantifierPairs.size&1023)===0) {incompleteReason=checkBudget();if(incompleteReason)break;}
    }
    if(incompleteReason)break;
  }
  for(const pair of quantifierPairs) {
    if(incompleteReason)break;
    const [i,j]=pair.split(":").map(Number);
    const conflicts=compareQuantifiers(quantifierById[i],quantifierById[j]);
    if(conflicts.length)quantifierIssues.push({leftId:questions[i].id,rightId:questions[j].id,conflicts});
  }

  // PPJoin: global rare-token order, full prefixes, exact length bounds, complete postings,
  // integer token IDs, exact Jaccard verification, and no sampling or candidate truncation.
  const df=new Map();
  for(const q of questions)for(const token of q.tokens)df.set(token,(df.get(token)||0)+1);
  const vocabulary=[...df.keys()].sort((a,b)=>(df.get(a)-df.get(b))||a.localeCompare(b));
  const tokenId=new Map(vocabulary.map((token,index)=>[token,index]));
  const ordered=questions.map((q)=>({...q,tokens:Uint32Array.from(q.tokens.map((token)=>tokenId.get(token)).sort((a,b)=>a-b))}));
  const prefixLength=(length)=>Math.max(0,length-Math.ceil(threshold*length)+1);
  const inverted=new Map(),verified=[],uf=unionFind(questions.length);
  let candidatePairsEvaluated=0,indexEntriesTotal=0;
  for(let i=0;i<ordered.length&&!incompleteReason;i++) {
    const current=ordered[i],minLength=Math.ceil(threshold*current.tokens.length);
    const maxLength=Math.floor(current.tokens.length/threshold),seen=new Set();
    const prefix=prefixLength(current.tokens.length);
    for(let p=0;p<prefix;p++) {
      const posting=inverted.get(current.tokens[p]);
      if(!posting)continue;
      for(const prior of posting) {
        if(prior.length<minLength||prior.length>maxLength||seen.has(prior.index))continue;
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
    quantifierScopeMethod:"Longest-phrase-first detection with a two-token target noun-phrase heuristic; flags are review candidates, not semantic verdicts.",
    questionCount:questions.length,errors,warnings,quantifierIssues,
    nearDuplicatePairs:verified.sort((a,b)=>a.leftId.localeCompare(b.leftId)||a.rightId.localeCompare(b.rightId)),
    duplicateClusters,
    stats:{elapsedMs,candidatePairsEvaluated,theoreticalPairs,indexEntriesTotal,documentFrequencyTerms:df.size,
      heapDeltaMb:Number(((process.memoryUsage().heapUsed-(options.initialHeapBytes??process.memoryUsage().heapUsed))/1048576).toFixed(2))}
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
    const file=args.find((arg)=>!arg.startsWith("--"))||"data/BelajarSKD_QuestionBank_v3_draft.json";
    const thresholdIndex=args.indexOf("--threshold"),budgetIndex=args.indexOf("--budget-ms");
    report=validateBank(loadInput(file),{threshold:thresholdIndex>=0?Number(args[thresholdIndex+1]):DEFAULT_THRESHOLD,
      budgetMs:budgetIndex>=0?Number(args[budgetIndex+1]):30000});
    report.source=file;
  }
  console.log(JSON.stringify(report,null,2));
  if(report.status==="FAIL"||report.status==="INCOMPLETE")process.exitCode=1;
}