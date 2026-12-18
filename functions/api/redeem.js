import { redeemEnabled } from "../_lib/redeem.js";
import { getCurrentUser } from "../_lib/auth.js";
import { hashRedeemToken, normalizeRedeemToken } from "../_lib/redeem.js";
import { isRateLimited } from "../_lib/rate-limit.js";
import { errorResponse, isSameOrigin, json, readJson } from "../_lib/http.js";

export async function onRequestPost({ request, env }) {
  if (!redeemEnabled(env)) return errorResponse("Redeem belum tersedia.", 404);
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan redeem belum dikonfigurasi.", 503);

  const user = await getCurrentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);

  const body = await readJson(request);
  const rawToken = typeof body?.code === "string" ? body.code : "";
  if (await isRateLimited(env, request, "redeem-code", rawToken, 5, 15 * 60, {
    identityMaximum: 10,
    ipMaximum: 40
  })) {
    return errorResponse("Terlalu banyak percobaan redeem. Coba lagi 15 menit lagi.", 429);
  }

  const token = normalizeRedeemToken(rawToken);
  if (!token) return errorResponse("Kode redeem tidak valid.", 400);
  const tokenHash = await hashRedeemToken(token);
  const now = new Date().toISOString();

  const code = await env.DB.prepare(
    "SELECT rc.id, rc.status, rb.product_sku, rb.purchased_at, rb.access_expires_at, ap.name AS product_name " +
    "FROM redeem_codes rc INNER JOIN redeem_batches rb ON rb.id = rc.batch_id " +
    "INNER JOIN access_products ap ON ap.sku = rb.product_sku WHERE rc.token_hash = ? LIMIT 1"
  ).bind(tokenHash).first();

  if (!code) return errorResponse("Kode redeem tidak ditemukan.", 404);
  if (code.status === "REDEEMED") return errorResponse("Kode redeem sudah pernah digunakan.", 409);
  if (code.status === "REVOKED") return errorResponse("Kode redeem sudah dibatalkan.", 410);
  if (Date.parse(code.access_expires_at) <= Date.parse(now)) {
    return errorResponse("Masa akses dari tanggal pembelian sudah berakhir. Kode tidak dapat digunakan.", 410);
  }

  const redemptionId = crypto.randomUUID();
  const entitlementId = crypto.randomUUID();
  const eventId = crypto.randomUUID();

  try {
    // D1 batch executes these statements transactionally. The unique
    // redemption_id makes the entitlement insert depend on this exact claim,
    // preventing two accounts from redeeming the same bearer code.
    const results = await env.DB.batch([
      env.DB.prepare(
        "UPDATE redeem_codes SET status = 'REDEEMED', redeemed_by = ?, redeemed_at = ?, redemption_id = ? " +
        "WHERE token_hash = ? AND status = 'AVAILABLE' AND redemption_id IS NULL"
      ).bind(user.id, now, redemptionId, tokenHash),
      env.DB.prepare(
        "INSERT INTO user_entitlements (id, user_id, product_sku, redeem_code_id, starts_at, ends_at) " +
        "SELECT ?, ?, rb.product_sku, rc.id, rb.purchased_at, rb.access_expires_at " +
        "FROM redeem_codes rc INNER JOIN redeem_batches rb ON rb.id = rc.batch_id " +
        "WHERE rc.token_hash = ? AND rc.status = 'REDEEMED' AND rc.redeemed_by = ? AND rc.redemption_id = ?"
      ).bind(entitlementId, user.id, tokenHash, user.id, redemptionId),
      env.DB.prepare(
        "INSERT INTO redeem_events (id, redeem_code_id, actor_user_id, event_type, details_json) " +
        "SELECT ?, rc.id, ?, 'REDEEMED', ? FROM redeem_codes rc " +
        "WHERE rc.token_hash = ? AND rc.redemption_id = ? AND rc.redeemed_by = ?"
      ).bind(eventId, user.id, JSON.stringify({ productSku: code.product_sku }), tokenHash, redemptionId, user.id)
    ]);

    const claimed = Number(results?.[0]?.meta?.changes || 0) === 1;
    const entitlementCreated = Number(results?.[1]?.meta?.changes || 0) === 1;
    if (!claimed || !entitlementCreated) {
      return errorResponse("Kode redeem sudah digunakan atau tidak dapat diaktifkan.", 409);
    }
  } catch (error) {
    console.error("Redeem transaction failed", error instanceof Error ? error.name : "unknown");
    return errorResponse("Aktivasi belum berhasil. Silakan coba kembali.", 503);
  }

  return json({
    ok: true,
    message: "Kode berhasil diaktifkan.",
    entitlement: {
      productSku: code.product_sku,
      productName: code.product_name,
      startsAt: code.purchased_at,
      endsAt: code.access_expires_at
    }
  }, 200, { "cache-control": "no-store" });
}
