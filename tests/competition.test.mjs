import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { board, grade, onRequestGet, onRequestPost } from "../functions/api/competition.js";
import { createSessionCookie } from "../functions/_lib/auth.js";
import catalog from "../data/formasi.json" with { type: "json" };
import bank from "../data/bank.json" with { type: "json" };

function fixture() {
  const db = new DatabaseSync(":memory:");
  for (const f of readdirSync("migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    db.exec(readFileSync("migrations/" + f, "utf8"));
  }
  for (const id of ["one", "two", "three"]) {
    db.prepare(
      "INSERT INTO users(id,email,email_verified_at) VALUES(?,?,datetime('now'))",
    ).run(id, id + "@example.test");
  }
  const DB = {
    prepare(sql) {
      const s = db.prepare(sql);
      return {
        bind(...args) {
          return {
            first: () => s.get(...args),
            all: () => ({ results: s.all(...args) }),
            run: () => ({ meta: s.run(...args) }),
          };
        },
      };
    },
  };
  return { env: { DB, SESSION_SECRET: crypto.randomUUID() }, db };
}
const origin = "https://example.test";
async function login(env, id) {
  return (await createSessionCookie(id, env)).split(";")[0];
}
test("all packets recompute full scores from canonical answers", () => {
  for (let i = 1; i <= 10; i++) {
    const qs = bank.items.filter((q) =>
      q.id.startsWith("SKD26-SET" + String(i).padStart(2, "0") + "-"),
    );
    assert.deepEqual(
      grade(
        i,
        qs.map((x) => (x.tkp ? x.scores.indexOf(5) : x.a)),
      ),
      [150, 175, 225],
    );
  }
  assert.equal(grade(1, Array(110).fill(null)), null);
  assert.equal(grade(2, Array(109).fill(0)), null);
});
test("authenticated ranked start, save, scoring and single submission", async () => {
  const { env, db } = fixture();
  const cookie = await login(env, "one");
  const call = (body) =>
    onRequestPost({
      env,
      request: new Request(origin + "/api/competition", {
        method: "POST",
        headers: { cookie, origin },
        body: JSON.stringify(body),
      }),
    });
  const target = catalog.rows[0].id;
  for (const action of ["save", "save", "remove", "save"])
    assert.equal((await call({ action, target })).status, 200);
  assert.equal(db.prepare("select count(*) n from skd_targets").get().n, 1);
  const { id, ids } = await (await call({ action: "start" })).json();
  assert.equal(new Set(ids).size, 110);
  const submit = {
    action: "submit",
    id,
    answers: ids.map((id) => {
      const q = bank.items.find((x) => x.id === id);
      return q.tkp ? q.scores.indexOf(5) : q.a;
    }),
  };
  assert.deepEqual((await (await call(submit)).json()).scores, [150, 175, 225]);
  assert.equal((await call(submit)).status, 409);
  assert.equal((await call({ action: "withdraw" })).status, 200);
  assert.equal(db.prepare("select count(*) n from skd_attempts").get().n, 0);
});
test("WIB weeks, ties, personal improvement, groups and aliases", async () => {
  const { db, env } = fixture();
  const now = Date.parse("2026-12-18T07:00:00+07:00");
  for (const who of ["one", "two", "three"])
    db.prepare("INSERT INTO skd_alias VALUES(?,?)").run(
      who,
      crypto.randomUUID(),
    );
  function add(user, points, days) {
    const time = now - days * 86400000;
    db.prepare("INSERT INTO skd_attempts VALUES(?,?,1,?,?,?,100,200)").run(
      crypto.randomUUID(),
      user,
      time - 1000,
      time,
      points,
    );
  }
  add("one", 80, 1);
  add("two", 100, 2);
  add("one", 100, 0);
  add("three", 130, 6);
  const rows = await board(env.DB, "one", true, "", now);
  assert.deepEqual(
    rows.map((r) => r.position),
    [1, 1],
  );
  assert.equal(rows.find((r) => r.mine).change, 1);
  assert.ok(!("user_id" in rows[0]));
  assert.equal((await board(env.DB, "one", false, "", now))[0].total, 430);
  db.prepare("INSERT INTO skd_targets VALUES('one','target')").run();
  assert.equal((await board(env.DB, "one", false, "target", now)).length, 1);
});
test("BPK regional quotas and historical cohorts reconcile", () => {
  const { rows } = catalog;
  assert.equal(new Set(rows.map((x) => x.id)).size, 51);
  assert.deepEqual(
    ["Umum", "Putra/Putri Papua", "Penyandang Disabilitas"].map((k) =>
      rows.filter((x) => x.kind === k).reduce((a, b) => a + b.quota, 0),
    ),
    [920, 12, 20],
  );
  assert.equal(rows.filter((f) => f.history).length, 20);
  for (const { history: h } of rows.filter((x) => x.history)) {
    assert.ok(
      h.lowSKB <= h.min &&
        h.min <= h.avg &&
        h.avg <= h.max &&
        h.max <= 550 &&
        h.n <= h.participants,
    );
  }
  const window = {};
  runInNewContext(readFileSync("assets/competition.js", "utf8"), {
    window,
    document: { querySelector: () => null },
  });
  const { analysis } = window.SKDCompetition;
  assert.match(
    analysis(rows[0], { TWK: 60, TIU: 175, TKP: 225 }),
    /5 poin TWK.*6 poin di atas/,
  );
  assert.match(
    analysis(
      rows.find((f) => f.kind !== "Umum"),
      { TWK: 50, TIU: 60, TKP: 176 },
    ),
    /terpenuhi.*Belum ada/,
  );
});

test("ranking runs independently of pending redeem tables", async () => {
  const db = new DatabaseSync(":memory:");
  for (const file of readdirSync("migrations").sort()) {
    if (file.endsWith(".sql") && file !== "0008_redeem_system.sql")
      db.exec(readFileSync("migrations/" + file, "utf8"));
  }
  const DB = { prepare(sql) {
    const stmt = db.prepare(sql);
    return { bind(...args) { return { all: () => ({results: stmt.all(...args)}) }; } };
  }};
  assert.deepEqual(await board(DB, "one", false, "", Date.now()), []);
  assert.equal(db.prepare("SELECT count(*) AS n FROM skd_targets").get().n, 0);
  assert.equal(db.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name='user_entitlements'").get().n, 0);
  db.exec(readFileSync("migrations/0008_redeem_system.sql", "utf8"));
  assert.deepEqual(db.prepare("pragma foreign_key_check").all(), []);
  db.close();
});

test("community counts only consistent complete attempts, handles ties and small groups privately", async () => {
  const {community}=await import("../functions/api/competition.js");
  const {env,db}=fixture();
  const now=Date.parse("2026-12-18T06:00:00+07:00");
  function score(right,days=0){
    return {TWK:right*5,TIU:175,TKP:225,createdAt:new Date(now-days*86400000).toISOString(),r:"b".repeat(right)+"s".repeat(30-right)+"b".repeat(35)+"5".repeat(45)};
  }
  const add=(id,...tries)=>{
    db.prepare("INSERT OR IGNORE INTO users(id,email) VALUES(?,?)").run(id,id+"@example.test");
    db.prepare("INSERT INTO user_learning_progress(user_id,progress_json) VALUES(?,?)").run(id,JSON.stringify({tryoutHistory:tries}));
  };
  add("one",score(2),score(21),score(25,7));
  add("two",score(21));
  add("three",{...score(30),r:"k".repeat(110)}, {...score(30),TWK:100},score(30,-2));
  assert.deepEqual(await community(env.DB,"one",false,now),{population:2,groups:[],mine:null});
  for(let i=0;i<10;i++)add("other"+i,score(i<3?22:i));
  const all=await community(env.DB,"one",false,now);
  assert.equal(all.population,12);
  assert.deepEqual(all.mine,{position:1,total:525});
  assert.deepEqual(all.groups.map(g=>g.count),[5,7]);
  const week=await community(env.DB,"one",true,now);
  assert.deepEqual(week.mine,{position:4,total:505});
  assert.deepEqual(week.standings.slice(0,3),[
    {score:510,position:1,count:3},
    {score:505,position:4,count:2},
    {score:445,position:6,count:1},
  ]);
  assert.equal(all.standings.reduce((n,x)=>n+x.count,0),12);
  const stranger=await community(env.DB,"three",true,now);
  assert.equal(stranger.mine,null);
  assert.deepEqual(stranger.standings,week.standings);
  assert.ok(!JSON.stringify(stranger).includes("other"));
  db.exec("INSERT INTO skd_alias VALUES('one','@tina'),('two','@budi'),('other1','Peserta abc123')");
  const named=await community(env.DB,"one",true,now);
  assert.deepEqual(named.standings[1],{score:505,position:4,count:2,names:["@budi","@tina"],ownIndex:1});
  const viewer=await community(env.DB,"three",true,now);
  assert.equal(viewer.standings[1].ownIndex,undefined);
  assert.ok(!JSON.stringify(viewer).includes("abc123"));
  db.close();
});

test("live updates pause on a hidden leaderboard and stop after navigation",async()=>{
  const listeners={},timers=new Map();
  const register=(k,fn)=>listeners[k]=fn;
  const remove=k=>delete listeners[k];
  const stamp={},refresh={},body={},status={dataset:{},querySelector:key=>key==="button"?refresh:stamp};
  const form={elements:{publish:{},username:{focus(){}}},querySelector:()=>({})};
  const root={querySelector:key=>key===".rank-profile form"?form:key===".live-status"?status:body,
    querySelectorAll:()=>[{value:"all"},{value:""}],append(){}};
  const window={addEventListener:register,removeEventListener:remove};
  const document={hidden:false,querySelector:()=>null,getElementById:()=>root,createElement:()=>({}),addEventListener:register,removeEventListener:remove};
  let calls=0;
  let username="";
  const fetch=async (url,options)=>{
    if(options.method==="POST"){
      const data=JSON.parse(options.body);
      assert.equal(data.action,"profile");
      username=data.anonymous?"":data.username;
      return Response.json({username});
    }
    if(url.startsWith("/data"))return Response.json(catalog);
    if(!url.includes("?board"))return Response.json({targets:[]});
    calls++;
    return Response.json({rows:[],summary:{population:20+calls,mine:{position:1,total:510},standings:[{score:510,position:1,count:2,names:username?["@budi","@"+username]:[],ownIndex:username?1:undefined},{score:490,position:3,count:18+calls}],groups:[{bottom:0,top:550,count:20+calls}]}});
  };
  runInNewContext(readFileSync("assets/competition.js","utf8"),{window,document,fetch,URLSearchParams,location:{hash:"#leaderboard"},
    setTimeout(fn,ms){timers.set(ms,fn);return ms},clearTimeout(ms){timers.delete(ms)}});
  await window.SKDCompetition.page("leaderboard",[],()=>{});
  assert.match(body.innerHTML,/21 peserta/);
  await timers.get(60000)();
  assert.match(body.innerHTML,/22 peserta/);
  assert.equal(body.innerHTML.match(/<tr class=/g).length,22);
  assert.equal(body.innerHTML.match(/<td>#1<\/td>/g).length,2);
  assert.match(body.innerHTML,/<td>Kamu.*Peserta 002.*#3.*Peserta 003.*Peserta 022/);
  assert.match(body.innerHTML,/Top 3.*Top 10<.*Top 10%/);
  assert.doesNotMatch(body.innerHTML,/<td>#2<\/td>/);
  document.hidden=true;
  listeners.visibilitychange();
  assert.equal(timers.size,0);
  document.hidden=false;
  listeners.visibilitychange();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(calls,3);
  form.elements.publish.checked=true;
  form.elements.publish.onchange();
  form.elements.username.value="tina";
  await form.onsubmit({preventDefault(){}});
  assert.match(body.innerHTML,/@budi.*@tina \(Kamu\)/);
  form.elements.publish.checked=false;
  form.elements.publish.onchange();
  await form.onsubmit({preventDefault(){}});
  assert.doesNotMatch(body.innerHTML,/@tina/);
  assert.equal(form.elements.username.disabled,true);
  listeners.hashchange();
  assert.equal(timers.size,0);
  assert.equal(listeners.visibilitychange,undefined);
});

test("leaderboard usernames require opt-in, stay unique and can be released", async()=>{
  const {env,db}=fixture();
  const call=async(id,body)=>{
    const cookie=await login(env,id);
    const request=new Request(origin+"/api/competition",{
      headers:{origin,cookie},method:body?"POST":"GET",
      body:body?JSON.stringify({action:"profile",...body}):undefined
    });
    return (body?onRequestPost:onRequestGet)({env,request});
  };
  const show=username=>({anonymous:false,username});
  const get=async id=>(await (await call(id)).json()).username;
  assert.equal(await get("one"),"");
  assert.equal((await call("one",{username:"User"})).status,400);
  for(const name of ["admin","x","a b","z@example.test","<test>","a".repeat(21)])
    assert.equal((await call("one",show(name))).status,400);
  assert.equal((await call("one",show("Nova_1"))).status,200);
  assert.equal(await get("one"),"nova_1");
  assert.equal(await get("two"),"");
  assert.equal((await call("two",show("NOVA_1"))).status,409);
  assert.equal((await call("two",show("Mira"))).status,200);
  assert.equal((await call("two",show("nova_1"))).status,409);
  assert.equal(await get("two"),"mira");
  db.exec("INSERT INTO skd_attempts VALUES ('x','one',1,0,1,100,100,150)");
  assert.equal((await board(env.DB,"two",false,"",Date.now()))[0].alias,"@nova_1");
  assert.equal((await call("one",{anonymous:true})).status,200);
  assert.equal(await get("one"),"");
  assert.match((await board(env.DB,"two",false,"",Date.now()))[0].alias,/^Anonim /);
  assert.equal((await call("two",show("nova_1"))).status,200);
  db.close();
});

test("returning user welcome is account-specific and persists either choice",async()=>{
  const {db,env}=fixture();
  db.exec("UPDATE users SET created_at='2026-12-01' WHERE id!='three'; UPDATE users SET created_at='2026-12-19' WHERE id='three'");
  const call=async(id,body)=>{
    const cookie=await login(env,id);
    const request=new Request(origin+"/api/competition?welcome=1",{
      headers:{origin,cookie},method:body?"POST":"GET",
      body:body?JSON.stringify({action:"profile",welcome:true,userId:id,...body}):undefined
    });
    return (body?onRequestPost:onRequestGet)({env,request});
  };
  const eligible=async id=>(await (await call(id)).json()).welcome;
  assert.equal(await eligible("three"),false);
  assert.equal(await eligible("one"),true);
  assert.equal((await call("one",{userId:"two",anonymous:true})).status,409);
  assert.equal(await eligible("one"),true);
  assert.equal((await call("one",{anonymous:true})).status,200);
  assert.equal(await eligible("one"),false);
  db.exec("INSERT INTO skd_alias VALUES('two','Peserta 1a2b3c4d')");
  assert.equal(await eligible("two"),true);
  assert.equal((await call("two",{anonymous:false,username:"Saya_1"})).status,200);
  assert.equal(await eligible("two"),false);
  assert.equal((await call("two",{anonymous:true})).status,409);
  assert.equal(db.prepare("SELECT alias FROM skd_alias WHERE user_id='two'").get().alias,"@saya_1");
  db.close();
});

test("formation interest counts each saved account once and keeps identities private",async()=>{
  const {env,db}=fixture();
  const [a,b]=[national.rows[0][0],catalog.rows[0].id];
  const call=async(id,body)=>{
    const cookie=await login(env,id);
    const request=new Request(origin+"/api/competition?interest=1",{
      headers:{origin,cookie},method:body?"POST":"GET",
      body:body?JSON.stringify(body):undefined
    });
    const res=await (body?onRequestPost:onRequestGet)({env,request});
    assert.equal(res.status,200);
    return res.json();
  };
  const initial=await call("one");
  assert.equal(Object.keys(initial.interest).length,catalog.rows.length);
  assert.equal(initial.interest[a] ?? 0,0);
  for (const id of ["one","one","two"])
    assert.equal((await call(id,{action:"save",target:a})).count,id==="one"?1:2);
  await call("two",{action:"save",target:b});
  const mine=await call("one");
  assert.deepEqual(mine.targets,[a]);
  assert.equal(mine.interest[a],2);
  assert.equal(mine.interest[b],1);
  assert.deepEqual(await call("three"),{targets:[],interest:mine.interest});
  for (const id of ["two","two","one"])
    assert.equal((await call(id,{action:"remove",target:a})).count,id==="two"?1:0);
  assert.equal((await call("two")).interest[b],1);
  db.close();
});

test("formation cards reflect server counts after saving, removing and failed reads",async()=>{
  const grid={},filters={},note={},target=catalog.rows[0].id;
  const root={
    querySelectorAll:()=>[{value:""},{value:""},{value:""},{value:""},{value:""},{selectedIndex:0}],
    querySelector:key=>key===".comp-grid"?grid:key===".comp-filters"?filters:note,
    prepend(){}
  };
  const window={};
  const document={querySelector:()=>null,getElementById:()=>root,createElement:()=>({})};
  let offline=false;
  const fetch=async(url,options)=>{
    if(url.startsWith("/data"))return Response.json(catalog);
    if(url.endsWith("?interest=1"))return offline?Response.error():Response.json({targets:[],interest:{[target]:0}});
    if(options.method==="POST")return Response.json({ok:true,count:JSON.parse(options.body).action==="save"?2:1});
    return Response.json({});
  };
  runInNewContext(readFileSync("assets/competition.js","utf8"),{window,document,fetch,location:{hash:"#formasi"}});
  const open=()=>window.SKDCompetition.page("formasi",[],()=>{});
  const toggle=()=>root.onclick({target:{closest:()=>({dataset:{target}})}});
  await open();
  assert.match(grid.innerHTML,/0 peminat/);
  await toggle();
  assert.match(grid.innerHTML,/2 peminat<\/strong> di Belajar SKD · termasuk kamu/);
  await toggle();
  assert.match(grid.innerHTML,/1 peminat/);
  assert.doesNotMatch(grid.innerHTML,/termasuk kamu/);
  offline=true;
  await open();
  assert.match(grid.innerHTML,/Jumlah peminat belum tersedia/);
  assert.doesNotMatch(grid.innerHTML,/0 peminat/);
});

const national=JSON.parse(readFileSync("data/cpns-2026.json","utf8"));
test("SSCASN 2026 reconciles all national seats and preserves BPK targets",()=>{
  const {rows,dicts}=national;
  const legacy=new Map(catalog.rows.map(f=>[f.id,f]));
  const ids=JSON.parse(readFileSync("data/cpns-ids.json","utf8"));
  assert.equal(rows.length,28683);
  assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
  assert.equal(new Set(rows.map(r=>r[1])).size,23);
  assert.equal(rows.reduce((n,r)=>n+r[6],0),142954);
  assert.equal(rows.filter(r=>!dicts[4][r[5]]).length,263);
  const external=[];
  for(const row of rows){
    const [id,org,role,area,kind,education,seats,min,max,str]=row;
    dicts.forEach((d,i)=>assert.ok(row[i+1]>=0&&row[i+1]<d.length));
    assert.ok(seats>0 && min<=max && [0,1].includes(str));
    if(dicts[0][org]==="Badan Pemeriksa Keuangan"){
      const f=legacy.get(id);
      assert.equal(f.quota,seats);
      assert.equal(f.kind.toUpperCase(),dicts[3][kind]);
      legacy.delete(id);
    }else{
      assert.match(id,/^[a-f0-9]{12}$/);
      external.push(id);
    }
  }
  assert.equal(legacy.size,0);
  assert.deepEqual(external,ids);
});

const skdHistory=JSON.parse(readFileSync("data/skd-history.json","utf8"));
const archiveRows=JSON.parse(readFileSync("data/skd-archive.json","utf8"));

test("SKD aggregates are traceable to unique official pages and contain only group data",()=>{
  assert.equal(archiveRows.length,skdHistory.count);
  const index=new Map();
  for(const h of archiveRows){
    assert.deepEqual(Object.keys(h).sort(),"area avg edu kind lowSKB max min n page participants role source total".split(" "));
    const ref=skdHistory.sources[h.source];
    if(h.source==="12"){
      assert.equal(new URL(ref.announcement).hostname,"sdmao.kkp.go.id");
      assert.equal(ref.url,"https://drive.google.com/file/d/1-ui6wPD3kyb92zThVqilBKG2TOB4W87W/view");
    }else assert.match(new URL(ref.url).hostname,/\.go\.id$/);
    assert.match(ref.sha256,/^[a-f0-9]{64}$/);
    assert.ok(h.page>0 && h.participants>=h.n && h.n>0);
    assert.ok(h.lowSKB<=h.min && h.min<=h.avg && h.avg<=h.max && h.max<=550);
    assert.ok(Math.abs(h.avg-h.total/h.n)<0.005001);
    index.set(h.source+"-"+h.page,h);
  }
  assert.equal(index.size,archiveRows.length);
  const ids=new Map(national.rows.map(r=>[r[0],r]));
  for(const [id,[key,related]] of Object.entries(skdHistory.matches)){
    const row=ids.get(id), h=index.get(key);
    assert.deepEqual(skdHistory.groups[key],h);
    if(row[1]===18)assert.equal(h.source,"19b");
    else assert.equal(row[1],parseInt(h.source,10));
    assert.equal(national.dicts[3][row[4]],h.kind);
    assert.equal(typeof related,"boolean");
  }
  const kkp=archiveRows.filter(h=>h.source==="12");
  assert.equal(kkp.length,65);
  assert.equal(kkp.reduce((sum,h)=>sum+h.n,0),184);
  assert.equal(index.get("12-198").avg,419.5);
  assert.equal(Object.values(skdHistory.matches).filter(([key])=>key.startsWith("12-")).length,4);
  const bin=archiveRows.filter(h=>h.source==="1");
  assert.equal(bin.length,113);
  assert.equal(bin.reduce((sum,h)=>sum+h.n,0),230);
  assert.equal(index.get("1-388").avg,369.33);
  assert.equal(Object.values(skdHistory.matches).filter(([key])=>key.startsWith("1-")).length,4);
  assert.equal(index.get("6-162").n,1773);
  assert.equal(index.get("6-162").avg,395.35);
});

test("reviewed comparisons preserve the hospital or education unit",()=>{
  const reviewed=JSON.parse(readFileSync("scripts/skd-reviewed-units.json","utf8"));
  const count={14:0,18:0};
  const normalize=value=>value.toUpperCase().replace(/\s+/g,"");
  const units=value=>value.split("|").map(normalize);
  for(const [id,a,r,l,k,e] of national.rows){
    if(a!==14 && a!==18 || !skdHistory.matches[id])continue;
    const [key,related]=skdHistory.matches[id];
    assert.equal(key,reviewed[id]);
    assert.equal(related,true);
    const h=skdHistory.groups[key];
    const current=units(national.dicts[2][l]), past=units(h.area);
    assert.equal(normalize(national.dicts[1][r]),normalize(h.role));
    const degrees=units(national.dicts[4][e]);
    const historic=h.edu.split(/\/\s+/).map(normalize);
    assert.ok(degrees.some(d=>historic.includes(d)));
    if(a===14){
      assert.deepEqual(degrees,historic);
      assert.deepEqual(current.slice(2,4),past.slice(2,4));
      assert.match(current.at(-1),/^DEPARTEMEN/);
      assert.match(past.at(-1),/^KSM/);
    }else{
      assert.equal(current.at(-1),past.at(-1));
    }
    count[a]++;
  }
  assert.deepEqual(count,{14:17,18:9});
  assert.equal(Object.keys(reviewed).length,26);
});

test("national search, agency, pagination and historic filters",async()=>{
  const grid={},filters={},note={scrollIntoView(){}},label={};
  const archive={open:true},input={value:"BPS Arsiparis"},results={};
  const fields=Array.from({length:6},()=>({value:"",selectedIndex:0}));
  const root={querySelectorAll:()=>fields,querySelector:key=>({
    ".skd-archive":archive,".archive-query":input,".archive-results":results,
    ".comp-grid":grid,".comp-filters":filters,"[role=status]":note,".page-label":label
  }[key]||{})};
  const window={},document={querySelector:()=>null,getElementById:()=>root};
  const fetch=async url=>Response.json(url.includes("cpns-2026")?national:
    url.includes("skd-history")?skdHistory:url.includes("skd-archive")?archiveRows:
    url.includes("formasi.json")?catalog:{targets:[],interest:{}});
  runInNewContext(readFileSync("assets/competition.js","utf8"),{window,document,fetch,location:{hash:"#formasi"}});
  await window.SKDCompetition.page("formasi",[],()=>{});
  assert.match(root.innerHTML,/23 instansi/);
  assert.match(note.textContent,/28.683 kelompok formasi · 142.954 kursi/);
  assert.equal(grid.innerHTML.match(/<article/g).length,30);
  for(const agency of national.dicts[0])assert.ok(grid.innerHTML.includes(agency));
  await root.onclick({target:{closest:()=>({dataset:{page:"1"}})}});
  assert.match(label.textContent,/Halaman 2 dari 957/);
  fields[1].value="Kementerian Kehutanan";
  filters.oninput();
  assert.match(note.textContent,/70.000 kursi/);
  assert.match(label.textContent,/Halaman 1 dari/);
  fields[1].value="";
  fields[0].value="BGN akuntansi";
  fields[2].value="Penajam Paser Utara";
  filters.oninput();
  assert.match(grid.innerHTML,/Badan Gizi Nasional/);
  fields[0].value=fields[2].value="";
  fields[5].selectedIndex=2;
  filters.oninput();
  assert.ok(note.textContent.startsWith((20+Object.keys(skdHistory.matches).length)+" kelompok"));
  fields[0].value="Jaksa Ahli Pertama";
  filters.oninput();
  assert.match(grid.innerHTML,/Kelompok serupa/);
  assert.match(grid.innerHTML,/Hasil Kejaksaan 2024, hlm. 162/);
  fields[0].value="";
  fields[1].value=national.dicts[0][12];
  filters.oninput();
  assert.match(note.textContent,/^4 kelompok/);
  assert.match(grid.innerHTML,/Hasil KKP 2024, hlm. 198/);
  assert.match(grid.innerHTML,/Pengumuman resmi KKP/);
  fields[1].value=national.dicts[0][14];
  filters.oninput();
  assert.match(note.textContent,/^17 kelompok/);
  assert.match(grid.innerHTML,/Subunit 2024 berbeda/);
  fields[1].value=national.dicts[0][18];
  filters.oninput();
  assert.match(note.textContent,/^9 kelompok/);
  assert.match(grid.innerHTML,/Data Kemendikbudristek 2024 untuk unit yang sama/);
  await archive.ontoggle();
  assert.match(results.innerHTML,/ARSIPARIS/);
  assert.doesNotMatch(results.innerHTML,/data-target/);
  assert.match(grid.innerHTML,/rata-rata SKD/);
});
