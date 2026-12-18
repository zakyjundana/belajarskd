import { redeemEnabled } from "../../../_lib/redeem.js";
import { getCurrentUser } from "../../../_lib/auth.js";
import { isRedeemAdmin } from "../../../_lib/redeem.js";
import { isRateLimited } from "../../../_lib/rate-limit.js";
import { errorResponse, json } from "../../../_lib/http.js";

export async function onRequestGet({ request, env }) {
  if (!redeemEnabled(env)) return errorResponse("Redeem belum tersedia.", 404);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan redeem belum dikonfigurasi.", 503);
  const user = await getCurrentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);
  if (!isRedeemAdmin(user.id, env)) return errorResponse("Akses admin diperlukan.", 403);

  if (await isRateLimited(env, request, "redeem-admin-list", user.id, 60, 60 * 60, {
    identityMaximum: 120,
    ipMaximum: 180
  })) return errorResponse("Terlalu banyak permintaan. Coba lagi nanti.", 429);

  const url = new URL(request.url);
  const requestedLimit = Number(url.searchParams.get("limit") || 30);
  const limit = Number.isInteger(requestedLimit) ? Math.max(1, Math.min(50, requestedLimit)) : 30;

  const result = await env.DB.prepare(
    "SELECT rb.id AS batch_id, rb.external_order_ref, rb.product_sku, ap.name AS product_name, " +
    "rb.purchased_at, rb.access_expires_at, rc.status, rc.token_hint, rc.redeemed_at, " +
    "rc.revoked_at, rc.created_at " +
    "FROM redeem_batches rb INNER JOIN access_products ap ON ap.sku = rb.product_sku " +
    "INNER JOIN redeem_codes rc ON rc.batch_id = rb.id " +
    "ORDER BY rc.created_at DESC LIMIT ?"
  ).bind(limit).all();

  return json({ ok: true, items: result.results || [] }, 200, {
    "cache-control": "no-store"
  });
}
