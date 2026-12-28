import {sources,monitor,download,MAX_PDF} from '../_lib/announcements.js';
import {json,errorResponse} from '../_lib/http.js';

// Account access is enforced by Pages middleware. Only public listings are cached,
// never account identifiers, cookies, formasi IDs, participant numbers or files.
export async function onRequestGet({request,waitUntil}){
  const url=new URL(request.url),key=url.searchParams.get('agency');
  if(!Object.hasOwn(sources,key))return errorResponse('Sumber belum didukung.',404);
  const cache=globalThis.caches?.default;
  const cacheKey=new Request(url.origin+'/__skd-notices/v1/'+encodeURIComponent(key));
  const prior=await cache?.match(cacheKey).then(r=>r?.json()).catch(()=>null);
  const data=await monitor(key,prior);
  if(cache && data!==prior)waitUntil(cache.put(cacheKey,new Response(JSON.stringify(data),{
    headers:{'Content-Type':'application/json','Cache-Control':'public, max-age=604800'}
  })).catch(()=>{}));
  if(!url.searchParams.has('pdf'))return json(data);
  const item=data.items.find(row=>row.pdf && row.url===url.searchParams.get('pdf'));
  if(!item)return errorResponse('Buka ulang daftar pengumuman.',404);
  try{
    const bytes=await download(item.url,MAX_PDF);
    if(new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error();
    return new Response(bytes,{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="pengumuman.pdf"','Cache-Control':'no-store'}});
  }catch{return errorResponse('Unduh sendiri PDF dari instansi lalu pilih berkas di perangkat.',502)}
}
