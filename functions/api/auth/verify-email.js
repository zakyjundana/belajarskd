import { hashAuthToken } from "../../_lib/auth-tokens.js";
import { isRateLimited } from "../../_lib/rate-limit.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";
import { activatePendingSubscription } from "../../_lib/newsletter.js";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan akun belum dikonfigurasi.", 503);

  // Verification tokens are high entropy, but invalid public attempts still
  // cause hashing and D1 work. Apply an IP-only budget to bound that work.
  if (await isRateLimited(env, request, "verify-email", "", 10, 3600)) {
    return errorResponse("Terlalu banyak percobaan verifikasi. Coba lagi satu jam lagi.", 429);
  }

  const body = await readJson(request);
  const token = typeof body?.token === "string" ? body.token : "";
  if (!/^[a-f0-9]{64}$/i.test(token)) return errorResponse("Link verifikasi tidak valid atau sudah kedaluwarsa.", 400);

  const tokenHash = await hashAuthToken(token);
  const now = new Date().toISOString();
  const results = await env.DB.batch([
    env.DB.prepare(
      "UPDATE users SET email_verified_at = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = (SELECT user_id FROM auth_tokens WHERE token_hash = ? AND purpose = 'email_verification' AND consumed_at IS NULL AND expires_at > ? LIMIT 1)"
    ).bind(now, tokenHash, now),
    env.DB.prepare(
      "UPDATE auth_tokens SET consumed_at = ? WHERE token_hash = ? AND purpose = 'email_verification' AND consumed_at IS NULL AND expires_at > ?"
    ).bind(now, tokenHash, now)
  ]);

  const changed = Number(results?.[0]?.meta?.changes || 0);
  if (!changed) return errorResponse("Link verifikasi tidak valid atau sudah kedaluwarsa.", 400);

  // Pending newsletter consent is activated only now that the address is
  // verified. A failure here must never break account verification.
  try {
    const verified = await env.DB.prepare(
      "SELECT user_id FROM auth_tokens WHERE token_hash = ? AND purpose = 'email_verification' LIMIT 1"
    ).bind(tokenHash).first();
    if (verified?.user_id) await activatePendingSubscription(env, verified.user_id);
  } catch (error) {
    console.warn("Newsletter activation after verification failed", error instanceof Error ? error.name : "unknown");
  }

  return json({ ok: true, message: "Email berhasil diverifikasi. Sekarang kamu bisa login." });
}
