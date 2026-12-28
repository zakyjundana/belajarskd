import { getCurrentUser } from '../../_lib/auth.js';
import { errorResponse,json } from '../../_lib/http.js';
import { reportSQL } from '../../_lib/site-analytics.js';

export async function onRequestGet({request,env}) {
  const user = await getCurrentUser(request,env);
  if (!user?.id) return errorResponse('Silakan masuk.',401);
  if (!(env.ANALYTICS_ADMIN_USER_IDS||'').split(',').some(id=>id.trim()===user.id)) {
    return errorResponse('Akses admin analitik diperlukan.',403);
  }
  const days = Number(new URL(request.url).searchParams.get('days') ?? 7);
  if (![1,7,30,90].includes(days)) return errorResponse('Rentang tidak valid.');
  const {results} = await env.DB.prepare(reportSQL).bind('-'+(days-1)+' days').all();
  return json({ok:true,days,results});
}
