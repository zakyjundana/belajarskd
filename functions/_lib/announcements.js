// Fixed public CPNS indexes only. Never navigate to a caller-supplied URL.
export const sources = {
  BPK:['https://rekrutmen-asn.bpk.go.id/', '/pengumuman/'],
  BPS:['https://casn.bps.go.id/', '/assets/docs/2026/'],
  Kemenkum:['https://casn.kemenkum.go.id/pengumuman','/pengumuman/'],
  Kementan:['https://casn.pertanian.go.id/2026','/2026/pengumuman/'],
  Kemlu:['https://e-casn.kemlu.go.id/pengumuman/','/pengumuman/detail/'],
  Kemendikdasmen:['https://casn.kemendikdasmen.go.id/cpns/cpns2026','/download/pdf/casn2026/'],
  'Kejaksaan RI':['https://rekrutmen.kejaksaan.go.id/pengumuman','/pengumuman/detail/']
};
const MAX_HTML=2*1024*1024;
export const MAX_PDF=25*1024*1024;
function clean(text) {
  return text.replace(/&#(?:x20|32);/gi,' ').replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|#160);/gi,' ')
    .replace(/&amp;/gi,'&').replace(/&#(?:8211|8212);/g,'–')
    .replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]+/g,' ').replace(/\s+/g,' ').trim();
}
export function classifyStage(title){
  if(/pemberkasan|\bDRH\b|usul.*NIP/i.test(title))return 7;
  if(/administrasi/i.test(title))return 3;
  if(/hasil akhir|integrasi|kelulusan akhir|pasca\s*sanggah/i.test(title))return 6;
  if(/\bSKB\b|kompetensi bidang|hasil.*\bSKD\b/i.test(title))return 5;
  if(/\bSKD\b|kompetensi dasar/i.test(title))return 4;
  if(/pendaftaran|seleksi|pengadaan/i.test(title))return 3;
  return 1;
}
export function listing(key,html) {
  const [portal,prefix]=sources[key];
  const map=new Map();
  const page=html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ');
  for(const a of page.matchAll(/<a\b[^>]*?\shref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a\s*>/gi)){
    let dest;
    try{dest=new URL(a[2].replace(/&#(?:x2f|47);/gi,'/').replaceAll('&amp;','&'),portal)}catch{continue}
    const bpkFile=key==='BPK' && /^\/wp-content\/uploads\/202[67]\/\d{2}\/[^/]+\.pdf$/i.test(dest.pathname);
    if(dest.origin!==new URL(portal).origin||dest.username||dest.password||
       (!bpkFile && !dest.pathname.startsWith(prefix))||dest.href.length>900||/%2f|%5c/i.test(dest.pathname))continue;
    dest.hash='';
    const title=clean(a[3]).replace(/^Baru\s*Pengumuman:\s*/i,'').slice(0,350);
    if(title.length<12||/PPPK|20(?:1\d|2[0-5])\b/i.test(title)||
      !/CPNS|pegawai negeri sipil|\bSK[DB]\b|sanggah|hasil (?:akhir|seleksi)|seleksi administrasi|pemberkasan|\bDRH\b/i.test(title))continue;
    if(!/2026|2027/.test(title+dest.pathname))continue;
    const url=dest.href;
    if(!map.has(url))map.set(url,{title,url,stage:classifyStage(title),pdf:/\.pdf$/i.test(dest.pathname)});
    if(map.size>=20)break;
  }
  return [...map.values()];
}
export async function download(url,limit,fetcher=fetch){
  const response=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(limit===MAX_HTML?10000:25000)});
  if(!response.ok||!response.body||Number(response.headers.get('content-length'))>limit)throw Error('unavailable');
  const reader=response.body.getReader(),parts=[];
  let size=0;
  while(true){
    const {value,done}=await reader.read();
    if(done)break;
    size+=value.length;
    if(size>limit){await reader.cancel();throw Error('limit')}
    parts.push(value);
  }
  const bytes=new Uint8Array(size);
  let offset=0;
  for(const p of parts){bytes.set(p,offset);offset+=p.length}
  return bytes;
}
export async function monitor(key,prior,now=Date.now(),fetcher=fetch){
  if(prior && now-prior.attempted<(prior.stale?600000:3600000))return prior;
  const portal=sources[key][0];
  try{
    const html=new TextDecoder().decode(await download(portal,MAX_HTML,fetcher));
    const items=listing(key,html);
    if(!items.length)throw Error('empty');
    return {portal,items,checked:now,attempted:now,stale:false};
  }catch{
    return {portal,items:prior?.items||[],checked:prior?.checked||null,attempted:now,stale:true};
  }
}
