import { redeemEnabled } from "../_lib/redeem.js";
import { getCurrentUser } from "../_lib/auth.js";
import { errorResponse, json } from "../_lib/http.js";

export async function onRequestGet({ request, env }) {
  if (!redeemEnabled(env)) return errorResponse("Redeem belum tersedia.", 404);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan entitlement belum dikonfigurasi.", 503);
  const user = await getCurrentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);

  const now = new Date().toISOString();
  const result = await env.DB.prepare(
    "SELECT ue.product_sku, ap.name AS product_name, ue.starts_at, ue.ends_at " +
    "FROM user_entitlements ue INNER JOIN access_products ap ON ap.sku = ue.product_sku " +
    "WHERE ue.user_id = ? AND ue.starts_at <= ? AND ue.ends_at > ? ORDER BY ue.ends_at DESC"
  ).bind(user.id, now, now).all();

  const entitlements = result.results || [];
  return json({
    ok: true,
    entitlements,
    premium: entitlements.length > 0,
    premiumUntil: entitlements.reduce((latest, item) =>
      !latest || item.ends_at > latest ? item.ends_at : latest, null)
  }, 200, { "cache-control": "no-store" });
}
