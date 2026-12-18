import { redeemEnabled } from "../../../_lib/redeem.js";
import { getCurrentUser } from "../../../_lib/auth.js";
import { addUtcDays, generateRedeemToken, hashRedeemToken, isRedeemAdmin } from "../../../_lib/redeem.js";
import { isRateLimited } from "../../../_lib/rate-limit.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../../_lib/http.js";

const ORDER_REFERENCE_PATTERN = /^[A-Za-z0-9._-]{3,100}$/;
const ISO_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/;

export async function onRequestPost({ request, env }) {
  if (!redeemEnabled(env)) return errorResponse("Redeem belum tersedia.", 404);
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan redeem belum dikonfigurasi.", 503);

  const user = await getCurrentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);
  if (!isRedeemAdmin(user.id, env)) return errorResponse("Akses admin diperlukan.", 403);

  if (await isRateLimited(env, request, "redeem-admin-generate", user.id, 30, 60 * 60, {
    identityMaximum: 60,
    ipMaximum: 100
  })) {
    return errorResponse("Terlalu banyak penerbitan kode. Coba lagi nanti.", 429);
  }

  const body = await readJson(request);
  const sku = typeof body?.sku === "string" ? body.sku.trim() : "";
  const orderReference = typeof body?.orderReference === "string"
    ? body.orderReference.trim()
    : "";
  const purchasedAtInput = typeof body?.purchasedAt === "string"
    ? body.purchasedAt.trim()
    : "";

  if (!/^[a-z0-9_]{3,40}$/.test(sku)) {
    return errorResponse("SKU produk tidak valid.");
  }
  if (!ORDER_REFERENCE_PATTERN.test(orderReference)) {
    return errorResponse("Referensi pesanan wajib 3-100 karakter alfanumerik, titik, garis bawah, atau tanda hubung.");
  }
  if (!ISO_TIMESTAMP_PATTERN.test(purchasedAtInput) || !Number.isFinite(Date.parse(purchasedAtInput))) {
    return errorResponse("Tanggal pembelian harus berupa timestamp ISO 8601 dengan zona waktu.");
  }

  const purchasedAt = new Date(purchasedAtInput).toISOString();
  const now = Date.now();
  const purchasedTime = Date.parse(purchasedAt);
  if (purchasedTime > now + 5 * 60 * 1000) {
    return errorResponse("Tanggal pembelian tidak boleh berada di masa depan.");
  }

  const product = await env.DB.prepare(
    "SELECT sku, name, duration_days FROM access_products WHERE sku = ? AND is_active = 1 LIMIT 1"
  ).bind(sku).first();
  if (!product) return errorResponse("Produk tidak ditemukan atau tidak aktif.", 404);

  const accessExpiresAt = addUtcDays(purchasedAt, Number(product.duration_days));
  if (!accessExpiresAt || Date.parse(accessExpiresAt) <= now) {
    return errorResponse("Masa akses dari tanggal pembelian ini sudah berakhir. Kode tidak dapat diterbitkan.", 409);
  }

  const batchId = crypto.randomUUID();
  const codeId = crypto.randomUUID();
  const eventId = crypto.randomUUID();
  const token = generateRedeemToken();
  const tokenHash = await hashRedeemToken(token);
  const tokenHint = token.slice(-4);

  try {
    await env.DB.batch([
      env.DB.prepare(
        "INSERT INTO redeem_batches (id, product_sku, external_order_ref, purchased_at, access_expires_at, created_by) VALUES (?, ?, ?, ?, ?, ?)"
      ).bind(batchId, sku, orderReference, purchasedAt, accessExpiresAt, user.id),
      env.DB.prepare(
        "INSERT INTO redeem_codes (id, batch_id, token_hash, token_hint) VALUES (?, ?, ?, ?)"
      ).bind(codeId, batchId, tokenHash, tokenHint),
      env.DB.prepare(
        "INSERT INTO redeem_events (id, redeem_code_id, actor_user_id, event_type, details_json) VALUES (?, ?, ?, 'GENERATED', ?)"
      ).bind(eventId, codeId, user.id, JSON.stringify({
        sku,
        orderReference,
        purchasedAt,
        accessExpiresAt
      }))
    ]);
  } catch (error) {
    const existing = await env.DB.prepare(
      "SELECT id FROM redeem_batches WHERE external_order_ref = ? LIMIT 1"
    ).bind(orderReference).first().catch(() => null);
    if (existing) return errorResponse("Kode untuk referensi pesanan ini sudah pernah diterbitkan.", 409);
    console.error("Redeem code generation failed", error instanceof Error ? error.name : "unknown");
    return errorResponse("Kode belum berhasil diterbitkan. Coba kembali.", 503);
  }

  return json({
    ok: true,
    code: token,
    product: { sku: product.sku, name: product.name, durationDays: Number(product.duration_days) },
    orderReference,
    purchasedAt,
    accessStartsAt: purchasedAt,
    accessExpiresAt,
    redeemBy: accessExpiresAt,
    note: "Simpan dan kirim kode ini sekarang. Kode plaintext hanya ditampilkan satu kali."
  }, 201, { "cache-control": "no-store" });
}
