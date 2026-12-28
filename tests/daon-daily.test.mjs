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
