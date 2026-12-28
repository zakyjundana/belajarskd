import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const window = {};
runInNewContext(readFileSync(new URL('../assets/daon-daily.js',import.meta.url),'utf8'),{window});
const {day,empty,streak,answer,record,planFor} = window.DaonDaily;
const ids = ['a','b','c','d','e','f','g','h','i','j'];
const make = (state,today,stats={}) => planFor(state,today,ids,k=>k,stats,x=>x);

test('WIB changes the mission at 17:00 UTC',()=>{
  const newDay = Date.parse('2026-12-31T17:00:00Z');
  assert.equal(day(newDay)-day(newDay-1),1);
});

test('due reviews first, then weaker topics, no duplicate or early reviews',()=>{
  const s=empty();
  record(s,'i',null,1);
  record(s,'h',4,2);
  record(s,'a',0,2);
  record(s,'a',5,2);
  s.plan=make(s,2,{d:{n:10,c:0}});
  assert.deepEqual([...s.plan.ids],['i','h','d','b','c']);
  assert.equal(make(s,2),s.plan);
  assert.equal(make(s,3).ids[0],'i');
});

test('one completion per WIB day even after reload, gaps reset only current streak',()=>{
  let s=empty();
  for(const today of [10,11,13]){
    s.plan=make(s,today);
    s.plan.ids.forEach((id,i)=>{
      assert.equal(answer(s,today,i,id,0),true);
      s=JSON.parse(JSON.stringify(s));
      assert.equal(answer(s,today,i,id,5),false);
      if(i<4) assert.ok(!s.days.includes(today));
    });
    assert.equal(streak(s,today),today===11?2:1);
  }
  assert.equal(s.best,2);
  assert.equal(streak(s,14),1);
  assert.equal(streak(s,15),0);
  assert.equal(s.days.length,3);
});

test('stale answers cannot change progress after midnight',()=>{
  const s=empty();
  s.plan=make(s,1);
  assert.equal(answer(s,2,0,'a',0),false);
  assert.equal(s.plan.scores.length,0);
  assert.equal(Object.keys(s.bank).length,0);
});

test('perfect reviews schedule 1, 3, 7 days before graduation, mistakes reset',()=>{
  const s=empty();
  record(s,'x',4,2);
  record(s,'x',5,2);
  record(s,'x',5,2);
  assert.equal(s.bank.x.due,3);
  record(s,'x',5,3);
  assert.equal(s.bank.x.due,6);
  record(s,'x',null,4);
  assert.equal(s.bank.x.stage,0);
  for(const d of [4,5,8]) record(s,'x',5,d);
  assert.equal(s.bank.x.due,15);
  record(s,'x',5,15);
  assert.equal(s.bank.x,undefined);
  assert.equal(streak(s,15),0);
});

const {mergeDaily}=window.DaonDaily;
test('older browser records migrate and a stale device cannot revive a graduated item',()=>{
  const old={days:[20,21],best:2,plan:null,bank:{'q:x':{score:null,stage:0,due:21,last:21}}};
  const migrated=mergeDaily(null,old);
  assert.ok(migrated.bank['q:x'].at>0);
  for(const d of [21,22,25,32]) record(migrated,'q:x',5,d);
  const merged=mergeDaily(migrated,old);
  assert.equal(merged.bank['q:x'],undefined);
  assert.ok(merged.cleared['q:x']);
  record(merged,'q:x',2,33);
  assert.equal(mergeDaily(migrated,merged).bank['q:x'].score,2);
});

test('two devices unite completion days, derive best streak and preserve the furthest mission',()=>{
  const a=empty(), b=empty();
  a.days=[2,3,5]; b.days=[1,2,4];
  a.plan=make(a,6);b.plan=make(b,6);
  answer(a,6,0,'a',0);
  answer(b,6,0,'a',5);
  answer(b,6,1,'b',4);
  const merged=mergeDaily(a,b);
  assert.deepEqual([...merged.days],[1,2,3,4,5]);
  assert.equal(merged.best,5);
  assert.deepEqual([...merged.plan.scores],[5,4]);
  assert.equal(merged.bank.a.score,0);
  assert.equal(merged.bank.b.score,4);
  assert.deepEqual(mergeDaily(merged,a),merged);
});

test('equal offline missions keep the server sequence, newer daily plan supersedes old scores',()=>{
  const a=empty(),b=empty();
  a.plan=make(a,7);b.plan=make(b,7);
  b.plan.ids.reverse();
  answer(a,7,0,a.plan.ids[0],0);
  answer(b,7,0,b.plan.ids[0],4);
  assert.deepEqual(mergeDaily(a,b).plan,a.plan);
  b.plan=make(b,8);
  assert.equal(mergeDaily(a,b).plan.day,8);
});

const app=readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
const scorePlan=runInNewContext(app.match(/const PG=.*?;/)[0]+app.slice(app.indexOf('function scorePlan('),app.indexOf('function scoreCoach('))+';scorePlan');
const base={today:20800,scorePlan,study:{goal:425,exam:null,minutes:30,at:1},
  latest:{TWK:90,TIU:95,TKP:211},
  T:{nas:{s:'TWK',n:'Nasionalisme'},hit:{s:'TIU',n:'Berhitung'},der:{s:'TIU',n:'Deret'},pel:{s:'TKP',n:'Pelayanan'}},
  stats:{hit:{n:20,c:15},der:{n:25,c:10}},due:{},history:[]};
const agenda=changes=>window.DaonDaily.agenda({...base,...changes});
test('396/425 targets the weaker TIU topic, while unmet thresholds outrank a met total',()=>{
  assert.equal(agenda().score.gap,29);
  assert.equal(agenda().focus,'der');
  assert.equal(agenda({due:{hit:2}}).focus,'hit');
  const high=agenda({latest:{TWK:60,TIU:175,TKP:220},due:{der:9}});
  assert.equal(high.score.gap,0);
  assert.equal(high.focus,'nas');
  assert.match(high.reason,/5 poin/);
  assert.equal(agenda({latest:null,stats:{},due:{pel:1}}).focus,'pel');
});
test('time budgets include the same ten-minute mission, lighter H-2 and no stale exam limit',()=>{
  for(const minutes of [10,20,30,45]){
    const study={...base.study,minutes};
    assert.equal(agenda({study}).tasks.reduce((n,t)=>n+t.min,10),minutes);
    assert.equal(agenda({study:{...study,exam:20802}}).minutes,Math.min(20,minutes));
    assert.equal(agenda({study:{...study,exam:20799}}).minutes,minutes);
  }
});
test('WIB completion markers retain actual topics, expire tomorrow and never award a streak',()=>{
  const history=[{createdAt:new Date(20800*86400000).toISOString(),k:'hit'}];
  const lesson={day:20800,k:'nas',at:123};
  const done=agenda({history,lesson});
  assert.deepEqual(Array.from(done.tasks,t=>t.k),['nas','hit']);
  assert.ok(done.tasks.every(t=>t.done));
  assert.ok(agenda({history,lesson,today:20801}).tasks.every(t=>!t.done));
  const merged=mergeDaily({...empty(),study:base.study,lesson},{...empty(),study:{...base.study,at:2,goal:450}});
  assert.equal(merged.study.goal,450);
  assert.equal(merged.lesson.k,'nas');
  assert.equal(streak(merged,20800),0);
});
test('focused missions still take due reviews first and never overwrite started work',()=>{
  const state=empty();
  record(state,'b',0,1);
  const topic=id=>['i','j'].includes(id)?'der':id;
  state.plan=planFor(state,2,ids,topic,{},x=>x,'der');
  assert.deepEqual([...state.plan.ids.slice(0,3)],['b','i','j']);
  assert.equal(planFor(state,2,ids,topic,{},x=>x,'c'),state.plan);
});

test('journey tracks manual steps, independent from streak, bank and simulated score',()=>{
  const {stages,checklist}=window.DaonDaily;
  assert.equal(stages.length,7);
  assert.match(stages[4][0],/SKB/);
  assert.match(stages[5][0],/sanggah/);
  assert.match(stages[6][0],/NIP/);
  const left={...empty(),journey:{'5-1':101,'6-1':102,'7-3':110},days:[20800]};
  const right={...empty(),journey:{'6-1':-105,'7-1':108}};
  const merged=mergeDaily(left,right);
  assert.equal(checklist(4,merged.journey).count,1);
  assert.equal(checklist(5,merged.journey).count,0);
  assert.equal(checklist(6,merged.journey).count,2);
  assert.equal(merged.best,1);
  assert.deepEqual(mergeDaily(merged,left),merged);
});
