import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createLocalD1,insertUser} from './d1-shim.mjs';
import {createSessionCookie} from '../functions/_lib/auth.js';
import {onRequestPost as visit} from '../functions/api/analytics/visit.js';
import {onRequestPost as support} from '../functions/api/analytics/support.js';
import {onRequestGet as report} from '../functions/api/admin/analytics.js';

const origin='https://test.invalid';
async function fixture(){
  const DB=createLocalD1();
  const env={DB,SESSION_SECRET:'testing-in-memory-only',ANALYTICS_ADMIN_USER_IDS:'owner'};
  const cookies={};
  for(const id of ['owner','student']){
    insertUser(DB.db,{id,email:id+'@example.invalid'});
    cookies[id]=(await createSessionCookie(id,env)).split(';')[0];
  }
  function post(fn,event,source='instagram',id='',extra={},from=origin){
    const request=new Request(origin+'/api/analytics/'+(fn===visit?'visit':'support'),{
      method:'POST',headers:{origin:from,'content-type':'application/json',cookie:cookies[id]||''},
      body:JSON.stringify({source,event,...extra})});
    return fn({request,env});
  }
  const read=(id='owner',days=7)=>report({env,request:new Request(origin+'/api/admin/analytics?days='+days,{headers:{cookie:cookies[id]||''}})});
  return {DB,post,read};
}

test('traffic stays anonymous, support requires a session, reports require an analytics admin',async()=>{
  const {post,read}=await fixture();
  assert.equal((await post(visit,'visit','instagram','',{},'https://another.invalid')).status,403);
  assert.equal((await post(visit,'card_view')).status,400);
  assert.equal((await post(visit,'visit','instagram','',{email:'not-accepted'})).status,400);
  assert.equal((await post(visit,'visit','full-url.invalid')).status,400);
  assert.equal((await post(support,'card_click')).status,401);
  assert.equal((await read('student')).status,403);
  assert.equal((await read('')).status,401);
  assert.equal((await read('owner',91)).status,400);
});

test('deduplicate by account across sources, separate home and card, count repeat clicks',async()=>{
  const {DB,post,read}=await fixture();
  for(const source of ['instagram','instagram','threads']) {
    assert.equal((await post(visit,'visit',source)).status,200);
    for (const event of ['card_view','card_click','home_click']) {
      assert.equal((await post(support,event,source,'student')).status,200);
    }
  }
  await post(support,'card_view','threads','owner');
  const {results}=await (await read()).json();
  assert.deepEqual(results[0],{channel:'all',visits:3,viewers:2,clickers:1,clicks:3,home_clickers:1,all_clickers:1});
  assert.equal(results[1].channel,'instagram');
  assert.equal(results[1].visits,2);
  assert.equal(results[2].viewers,2);
  assert.equal(DB.db.prepare("select count(*) n from site_analytics where actor in ('student','owner') or (event='visit' and actor!='')").get().n,0);
});

test('WIB windows and expiration, including clicks delivered before an impression',async()=>{
  const {DB,read,post}=await fixture();
  DB.db.exec("INSERT INTO site_analytics(day,source,event,actor) VALUES(date('now','+7 hours','-7 days'),'google','visit',''),(date('now','+7 hours','-90 days'),'email','visit','')");
  await post(support,'card_click','google','student');
  const seven=(await (await read()).json()).results[0];
  assert.equal(seven.visits,0);
  assert.equal(seven.viewers,1);
  assert.equal((await (await read('owner',30)).json()).results[0].visits,1);
  assert.equal(DB.db.prepare("select count(*) n from site_analytics where source='email'").get().n,0);
});

const script=readFileSync('assets/site-analytics.js','utf8');
test('one visit across login and refresh, new channel, timeout, privacy signals and safe referrers',()=>{
  const sent=[],storage=new Map();
  let now=1;
  function open(path,referrer='',privacy=false){
    const window={addEventListener(){}};
    vm.runInNewContext(script,{window,URL,Date:{now:()=>now},location:new URL(path,origin),
      navigator:{globalPrivacyControl:privacy},document:{referrer,getElementById:()=>null},
      sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
      fetch:async(url,options)=>sent.push(JSON.parse(options.body))});
    return window;
  }
  open('/account?next='+encodeURIComponent('/?utm_source=ig&secret=private'));
  open('/').trackSupport('card_view');
  open('/blog/','https://www.threads.com/a');
  open('/blog/','https://www.threads.com/a');
  now+=1800000;
  open('/','https://google.com.fake.invalid/email');
  open('/?utm_source=facebook','',true);
  assert.deepEqual(sent,[{event:'visit',source:'instagram'},{event:'card_view',source:'instagram'},{event:'visit',source:'threads'},{event:'visit',source:'other'}]);
});
