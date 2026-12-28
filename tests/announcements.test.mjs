import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {monitor,listing,classifyStage,sources,download} from '../functions/_lib/announcements.js';
import {onRequestGet} from '../functions/api/announcements.js';

const window={};
runInNewContext(readFileSync('assets/announcements.js','utf8'),{window});
const {digits,includesId,supported}=window.SKDNotices;
const sample='<a href="/assets&#x2F;docs&#x2F;2026/hasil.pdf"><span>Hasil</span> SKD CPNS BPS 2026</a>';
test('whole participant number, including leading zeros, must match one page and line',()=>{
  const id=digits('0012-3456 7890');
  assert.equal(id,'001234567890');
  for(const input of ['0012-3456-7890','No 001234567890 Peserta','0012 3456 7890'])assert.ok(includesId(input,id));
  for(const input of ['1001234567890','0012345678909','0012 3456 7890 1234','0012\t3456 7890','001234\n567890','00123456789O','1234567890','A001234567890'])assert.equal(includesId(input,id),false);
  for(const input of ['','a12345678','1234567','1'.repeat(25)])assert.equal(digits(input),null);
});

test('only allowlisted listings and matching CPNS cycle links are used',()=>{
  assert.deepEqual(Array.from(supported).sort(),Object.keys(sources).sort());
  const items=listing('BPS',sample+sample+
    sample.replace('hasil.pdf','another.pdf').replace('CPNS','PPPK')+
    sample.replace('2026/','2025/').replace('2026','2024')+
    sample.replace('/assets','https://other.example/assets')+
    '<script>'+sample.replace('hasil','fake')+'</script>');
  assert.equal(items.length,1);
  assert.equal(items[0].url,'https://casn.bps.go.id/assets/docs/2026/hasil.pdf');
  assert.equal(items[0].stage,5);
  assert.equal(items[0].pdf,true);
  assert.equal(classifyStage('Hasil akhir integrasi SKD dan SKB'),6);
  assert.equal(classifyStage('Hasil administrasi pasca sanggah'),3);
  assert.equal(classifyStage('Pengisian DRH dan pemberkasan'),7);
  assert.equal(classifyStage('Jadwal SKD'),4);
});
test('listings cache successes for an hour, retain stale records and recover',async()=>{
  let calls=0;
  const fetcher=async(url,options)=>{
    assert.equal(url,sources.BPS[0]);assert.equal(options.redirect,'error');
    calls++;return new Response(sample);
  };
  const first=await monitor('BPS',null,1,fetcher);
  assert.equal(first.stale,false);
  assert.equal(await monitor('BPS',first,3000,fetcher),first);
  assert.equal(calls,1);
  const failed=await monitor('BPS',first,3600002,async()=>new Response('<html>Maintenance</html>'));
  assert.equal(failed.stale,true);
  assert.equal(failed.checked,1);
  assert.deepEqual(failed.items,first.items);
  assert.equal((await monitor('BPS',failed,4200003,fetcher)).stale,false);
  assert.equal(calls,2);
});
test('only listed PDFs are downloadable, without forwarding request credentials',async t=>{
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(options.headers,undefined);
    if(url===sources.BPS[0])return new Response(sample);
    assert.equal(url,'https://casn.bps.go.id/assets/docs/2026/hasil.pdf');
    return new Response('%PDF-test');
  });
  const get=query=>onRequestGet({request:new Request('https://example.org/api/announcements?'+query,{headers:{Cookie:'session=test'}})});
  assert.equal((await get('agency=other')).status,404);
  assert.equal((await get('agency=BPS&pdf=https://other.example/x.pdf')).status,404);
  const response=await get('agency=BPS&pdf=https://casn.bps.go.id/assets/docs/2026/hasil.pdf');
  assert.equal(await response.text(),'%PDF-test');
  await assert.rejects(download(sources.BPS[0],2,async()=>new Response('abc')),/limit/);
});

test('saved formasi are grouped by agency, including legacy BPK, with an account guard',async()=>{
  const national=JSON.parse(readFileSync('data/cpns-2026.json','utf8'));
  const targets=['bpk26-1-0',...national.rows.filter(row=>row[1]===4).slice(0,2).map(row=>row[0])];
  const win={};
  const fetch=async url=>url.startsWith('/api/')?Response.json({userId:'a',targets}):
    url.includes('skd-history')?Response.error():Response.json(JSON.parse(readFileSync('.'+url,'utf8')));
  runInNewContext(readFileSync('assets/competition.js','utf8'),{window:win,document:{querySelector:()=>null},fetch});
  await assert.rejects(win.SKDCompetition.incaran('b'),/Akun berubah/);
  const groups=await win.SKDCompetition.incaran('a');
  assert.deepEqual(Array.from(groups,x=>x.agency),['BPK','BPS']);
  assert.ok(groups.every(g=>g.roles.length));
});
