import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const app=readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
const plan=vm.runInNewContext(app.match(/const PG=.*?;/)[0]+app.slice(app.indexOf('function scorePlan('),app.indexOf('function scoreCoach('))+';scorePlan');
test('396 targets 425 through six additional correct answers',()=>{
 const p=plan({TWK:90,TIU:95,TKP:211},[{s:'TIU',max:15,score:0,k:'der'},{s:'TIU',max:5,score:0,k:'hit'}],425);
 assert.equal(p.gap,29);
 assert.equal(p.projected,426);
 assert.equal(p.focus[0].topic.k,'der');
 assert.equal(p.gains.map(r=>r.s+r.gain).join(','),'TIU20,TWK10');
});
test('threshold takes priority even when total meets goal',()=>{
 const p=plan({TWK:150,TIU:75,TKP:225},[],425);
 assert.equal(p.gap,0);
 assert.equal(p.below[0].s,'TIU');
 assert.equal(p.projected,455);
});
test('perfect scores and goals already met',()=>{
 assert.equal(plan({TWK:150,TIU:175,TKP:225},[],550).focus.length,0);
 assert.equal(plan({TWK:140,TIU:175,TKP:225},[],450).focus[0].s,'TWK');
 assert.equal(plan({TWK:150,TIU:175,TKP:212},[],545).gains[0].gain,8);
});
test('attainable gains with empty, partial and near-perfect scores',()=>{
 for(const TWK of [0,60,65,110,145,150])for(const TIU of [0,75,80,95,170,175])
 for(const TKP of [0,125,165,166,211,224,225])for(const goal of [1,311,400,425,475,549,550]){
  const p=plan({TWK,TIU,TKP},[],goal);
  assert.ok(p.projected>=goal&&p.projected<=550);
  for(const r of p.gains){
   assert.ok(r.gain<=r.room&&r.gain>=r.need);
   if(r.s!=='TKP')assert.equal(r.gain%5,0);
  }
 }
});
