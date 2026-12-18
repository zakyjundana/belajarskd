import { redeemEnabled } from "../../../_lib/redeem.js";
import { getCurrentUser } from "../../../_lib/auth.js";
import { hashRedeemToken, isRedeemAdmin, normalizeRedeemToken } from "../../../_lib/redeem.js";
import { isRateLimited } from "../../../_lib/rate-limit.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../../_lib/http.js";

export async function onRequestPost({ request, env }) {
  if (!redeemEnabled(env)) return errorResponse("Redeem belum tersedia.", 404);
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan redeem belum dikonfigurasi.", 503);

  const user = await getCurrentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);
  if (!isRedeemAdmin(user.id, env)) return errorResponse("Akses admin diperlukan.", 403);

  const body = await readJson(request);
  const token = normalizeRedeemToken(body?.code);
  if (!token) return errorResponse("Kode redeem tidak valid.");

  if (await isRateLimited(env, request, "redeem-admin-revoke", user.id, 30, 60 * 60, {
    identityMaximum: 60,
    ipMaximum: 100
  })) {
    return errorResponse("Terlalu banyak permintaan pembatalan. Coba lagi nanti.", 429);
  }

  const tokenHash = await hashRedeemToken(token);
  const code = await env.DB.prepare(
    "SELECT id, status FROM redeem_codes WHERE token_hash = ? LIMIT 1"
  ).bind(tokenHash).first();

  if (!code) return errorResponse("Kode redeem tidak ditemukan.", 404);
  if (code.status === "REDEEMED") {
    return errorResponse("Kode sudah diredeem. Pembatalan kode tidak otomatis mencabut entitlement akun.", 409);
  }
  if (code.status === "REVOKED") return errorResponse("Kode sudah pernah dibatalkan.", 409);

  const revocationId = crypto.randomUUID();
  const revokedAt = new Date().toISOString();
  const eventId = crypto.randomUUID();

  try {
    const results = await env.DB.batch([
      env.DB.prepare(
        "UPDATE redeem_codes SET status = 'REVOKED', revoked_by = ?, revoked_at = ?, revocation_id = ? " +
        "WHERE token_hash = ? AND status = 'AVAILABLE' AND revocation_id IS NULL"
      ).bind(user.id, revokedAt, revocationId, tokenHash),
      env.DB.prepare(
        "INSERT INTO redeem_events (id, redeem_code_id, actor_user_id, event_type, details_json) " +
        "SELECT ?, rc.id, ?, 'REVOKED', ? FROM redeem_codes rc " +
        "WHERE rc.token_hash = ? AND rc.status = 'REVOKED' AND rc.revocation_id = ? AND rc.revoked_by = ?"
      ).bind(eventId, user.id, JSON.stringify({ reason: "admin_revocation" }), tokenHash, revocationId, user.id)
    ]);

    if (Number(results?.[0]?.meta?.changes || 0) !== 1 ||
        Number(results?.[1]?.meta?.changes || 0) !== 1) {
      return errorResponse("Kode sudah berubah status atau tidak dapat dibatalkan.", 409);
    }
  } catch (error) {
    console.error("Redeem code revocation failed", error instanceof Error ? error.name : "unknown");
    return errorResponse("Kode belum berhasil dibatalkan. Coba kembali.", 503);
  }

  return json({ ok: true, message: "Kode redeem berhasil dibatalkan." }, 200, {
    "cache-control": "no-store"
  });
}
