import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../assets/app.js',import.meta.url),'utf8');
const day=86400000;
test('support is counted when visible, updates in place and respects both cooldowns',()=>{
 let now=day,notify;
 const events=[];
 const db=new Map(),title={},later={},link={removeAttribute(){}};
 let count=0;
 later.before=()=>{};
 const card={setAttribute(){},querySelector:s=>s==='button'?later:title,remove(){this.isConnected=false}};
 const slot={append(c){count++;c.isConnected=true}};
 const init=vm.runInNewContext(source.slice(source.indexOf('function resultSupport('),source.indexOf('function scoreCoach('))+';resultSupport',{
  accessState:{userId:42},Date:{now:()=>now},window:{IntersectionObserver:true,trackSupport:e=>events.push(e)},
  IntersectionObserver:class{constructor(fn){notify=fn}observe(){}disconnect(){}},
  document:{createElement:()=>card},$:s=>s==='#result-support'?slot:{cloneNode:()=>link,focus(){}},
  LS:{get:(k,d)=>db.get(k)??d,set:(k,v)=>db.set(k,v)}
 });
 const update=init();
 update(425,false);
 assert.match(title.textContent,/Makasih/);
 notify([{isIntersecting:true,intersectionRatio:0.1}]);
 assert.equal(db.size,0);
 assert.deepEqual(events,[]);
 notify([{isIntersecting:true,intersectionRatio:0.8}]);
 assert.equal(db.get('skd26.support.42'),now+7*day);
 update(396,true);
 assert.match(title.textContent,/396/);
 assert.equal(count,1);
 assert.deepEqual(events,["card_view"]);
 link.onclick();
 assert.deepEqual(events,["card_view","card_click"]);
 later.onclick();
 update(425,false);
 assert.equal(card.isConnected,false);
 now+=29*day;
 init()(425,true);
 assert.equal(count,1);
 now+=day;
 init()(425,true);
 assert.equal(count,2);
});
