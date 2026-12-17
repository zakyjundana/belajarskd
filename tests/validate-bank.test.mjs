import test from "node:test";
import assert from "node:assert/strict";
import { validateBank, quantifierConflicts, benchmarkBank } from "../scripts/validate-bank.mjs";
const q=(id,question)=>({id,question});

test("universal and particular statements are not automatically contradictory",()=>{
  assert.equal(quantifierConflicts("Semua pegawai hadir.","Sebagian pegawai hadir.").length,0);
});
test("universal and not-all conflict only for the exact same proposition",()=>{
  const result=quantifierConflicts("Semua pegawai hadir tepat waktu.","Tidak semua pegawai hadir tepat waktu.");
  assert.equal(result.length,1);
});
test("same subject with a different predicate is not a contradiction",()=>{
  assert.equal(quantifierConflicts("Semua pegawai hadir.","Tidak semua pegawai memakai seragam.").length,0);
});
test("existential and no-existence conflict for the same proposition",()=>{
  assert.equal(quantifierConflicts("Ada petugas memeriksa dokumen.","Tidak ada petugas memeriksa dokumen.").length,1);
});
test("cross-question premises are never compared",()=>{
  const report=validateBank([
    q("A","Semua pegawai hadir tepat waktu."),
    q("B","Tidak semua pegawai hadir tepat waktu.")
  ]);
  assert.deepEqual(report.quantifierIssues,[]);
});
test("different TIU symbols remain distinct tokens",()=>{
  const report=validateBank([
    q("ARROW","Urutan pola: → ↑ ← ↓."),
    q("SHAPES","Urutan pola: ○ △ □ ◇.")
  ],{threshold:0.5});
  assert.equal(report.nearDuplicatePairs.length,0);
});
test("three near-duplicate items form one transitive cluster",()=>{
  const report=validateBank([
    q("A","Petugas memeriksa dokumen warga sebelum pelayanan dimulai."),
    q("B","Petugas memeriksa dokumen warga sebelum pelayanan dimulai setiap hari."),
    q("C","Petugas memeriksa dokumen warga sebelum pelayanan dimulai pada pagi hari.")
  ],{threshold:0.55});
  assert.equal(report.status,"REVIEW");
  assert.equal(report.nearDuplicatePairs.length,3);
  assert.deepEqual(report.duplicateClusters,[["A","B","C"]]);
});
test("length filter rejects impossible pairs without dropping exact matches",()=>{
  const report=validateBank([
    q("short","Pegawai memeriksa dokumen."),
    q("long","Pegawai memeriksa dokumen warga sesuai prosedur pelayanan publik di kantor kecamatan setiap hari kerja.")
  ],{threshold:0.9});
  assert.equal(report.nearDuplicatePairs.length,0);
  assert.equal(report.incomplete,false);
});
test("empty text and duplicate IDs fail structurally",()=>{
  const report=validateBank([q("X",""),q("X","Pertanyaan valid untuk pengujian.")]);
  assert.equal(report.status,"FAIL");
  assert.ok(report.errors.some((item)=>item.includes("empty question text")));
  assert.ok(report.errors.some((item)=>item.includes("duplicate question ID")));
});
test("time budget exhaustion fails closed",()=>{
  const rows=Array.from({length:500},(_,i)=>q("Q"+i,"Petugas memeriksa dokumen pelayanan publik tahap "+(i%3)+" sesuai prosedur."));
  const report=validateBank(rows,{budgetMs:0.000001});
  assert.equal(report.status,"INCOMPLETE");
  assert.equal(report.incomplete,true);
  assert.ok(report.errors.some((item)=>item.includes("Validation incomplete")));
});
test("PPJoin candidates include every brute-force Jaccard match on a deterministic fixture",()=>{
  const rows=Array.from({length:70},(_,i)=>q("R"+i,"Petugas "+(i%9)+" memeriksa dokumen warga tahap "+(i%13)+" sesuai prosedur pelayanan publik "+(i%4)+" ."));
  const threshold=0.55,report=validateBank(rows,{threshold});
  const tokens=(text)=>{
    const list=text.toLocaleLowerCase("id-ID").match(/[\p{L}\p{N}]+/gu)||[],set=new Set(list);
    for(let i=0;i<list.length-1;i++)set.add(list[i]+"_"+list[i+1]);
    return set;
  };
  const expected=[];
  for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
    const a=tokens(rows[i].question),b=tokens(rows[j].question);
    const intersection=[...a].filter((token)=>b.has(token)).length;
    if(intersection/(a.size+b.size-intersection)>=threshold)expected.push("R"+i+":R"+j);
  }
  const actual=report.nearDuplicatePairs.map((pair)=>pair.leftId+":"+pair.rightId);
  assert.deepEqual(actual.sort(),expected.sort(),"PPJoin pair set must exactly match brute-force oracle");
});
test("large postings are fully evaluated without silent truncation",()=>{
  const rows=Array.from({length:180},(_,i)=>q("D"+i,"Semua petugas memeriksa dokumen warga sesuai prosedur pelayanan publik."));
  const report=validateBank(rows,{threshold:0.82});
  assert.equal(report.nearDuplicatePairs.length,180*179/2);
  assert.equal(report.duplicateClusters.length,1);
  assert.equal(report.duplicateClusters[0].length,180);
});
test("10k benchmark completes with 100 planted three-item clusters",()=>{
  const report=benchmarkBank(10000,{budgetMs:10000});
  assert.equal(report.status,"REVIEW");
  assert.equal(report.duplicateClusters.length,100);
  assert.ok(report.duplicateClusters.every((cluster)=>cluster.length===3));
  assert.equal(report.stats.theoreticalPairs,49995000);
});
test("benchmark reports deterministic counters",()=>{
  const report=benchmarkBank(250,{budgetMs:5000});
  assert.equal(report.benchmark.requestedDocuments,250);
  assert.ok(report.benchmark.elapsedMs>=0);
  assert.equal(report.benchmark.theoreticalPairs,250*249/2);
});
test("PPJoin includes exact Jaccard boundaries in either order",()=>{
  const words=Array.from({length:18},(_,i)=>"word"+i);
  const short=q("short",words.slice(0,15).join(" "));
  const long=q("long",words.join(" "));
  // 15 and 18 distinct words produce nested sets of 29 and 35 tokens.
  const threshold=29/35;
  for(const rows of [[short,long],[long,short]]) {
    assert.equal(validateBank(rows,{threshold}).nearDuplicatePairs.length,1);
    assert.equal(validateBank(rows,{threshold:threshold+Number.EPSILON}).nearDuplicatePairs.length,0);
  }
});

test("empty banks and stems without usable tokens cannot pass",()=>{
  assert.equal(validateBank([]).status,"FAIL");
  assert.equal(validateBank([q("X","...")]).status,"FAIL");
});
