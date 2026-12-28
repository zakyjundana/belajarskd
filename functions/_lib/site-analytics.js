import { getCurrentUser } from './auth.js';
import { isSameOrigin, readJson, json, errorResponse } from './http.js';
import { isRateLimited } from './rate-limit.js';

const sources = new Set(['instagram','threads','facebook','tiktok','youtube','whatsapp','telegram','google','bing','linkedin','x','email','direct','other']);

async function actorKey(secret, id) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret),
    {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', key, encoder.encode('analytics:v1:'+id));
  return Array.from(new Uint8Array(bytes), b=>b.toString(16).padStart(2,'0')).join('');
}

export async function record({request,env}, anonymous) {
  if (!isSameOrigin(request)) return errorResponse('Origin tidak valid.',403);
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return errorResponse('Format tidak valid.',415);
  const data = await readJson(request);
  if (!sources.has(data?.source) || Object.keys(data).length !== 2 ||
      !(anonymous ? data.event === 'visit' : ['card_view','card_click','home_click'].includes(data.event))) {
    return errorResponse('Data tidak valid.');
  }
  const user = anonymous ? null : await getCurrentUser(request,env);
  if (!anonymous && !user) return errorResponse('Silakan masuk.',401);
  if (await isRateLimited(env,request,anonymous?'site-visit':'site-support',user?.id||'',anonymous?120:30,60)) {
    return errorResponse('Terlalu banyak permintaan.',429);
  }
  const actor = user ? await actorKey(env.SESSION_SECRET,user.id) : '';
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO site_analytics(day,source,event,actor)
      VALUES(date('now','+7 hours'),?,?,?)
      ON CONFLICT(day,source,event,actor) DO UPDATE SET hits=hits+1`).bind(data.source,data.event,actor),
    env.DB.prepare("DELETE FROM site_analytics WHERE day < date('now','+7 hours','-89 days')")
  ]);
  return json({ok:true});
}

// A click also proves visibility, even if the observer event was blocked or arrived late.
export const reportSQL = `WITH period AS (
  SELECT * FROM site_analytics WHERE day BETWEEN date('now','+7 hours',?) AND date('now','+7 hours')
), groups AS (
  SELECT source AS channel,* FROM period UNION ALL SELECT 'all',* FROM period
)
SELECT channel,
  SUM(CASE WHEN event='visit' THEN hits ELSE 0 END) visits,
  COUNT(DISTINCT CASE WHEN event IN ('card_view','card_click') THEN actor END) viewers,
  COUNT(DISTINCT CASE WHEN event='card_click' THEN actor END) clickers,
  SUM(CASE WHEN event='card_click' THEN hits ELSE 0 END) clicks,
  COUNT(DISTINCT CASE WHEN event='home_click' THEN actor END) home_clickers,
  COUNT(DISTINCT CASE WHEN event IN ('card_click','home_click') THEN actor END) all_clickers
FROM groups GROUP BY channel ORDER BY channel='all' DESC, visits DESC, channel`;
