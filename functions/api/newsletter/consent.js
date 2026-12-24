import { getCurrentUser } from "../../_lib/auth.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";
import { isRateLimited } from "../../_lib/rate-limit.js";
import {
  getSubscriptionForUser,
  maskEmail,
  newsletterEnabled,
  subscribeUser,
  unsubscribe
} from "../../_lib/newsletter.js";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan akun belum dikonfigurasi.", 503);
  if (!newsletterEnabled(env)) return errorResponse("Newsletter belum tersedia.", 404);

  const user = await getCurrentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);

  if (await isRateLimited(env, request, "newsletter-consent", user.id, 12, 60 * 60, {
    identityMaximum: 20,
    ipMaximum: 60
  })) {
    return errorResponse("Terlalu banyak perubahan pengaturan. Coba lagi nanti.", 429);
  }

  const body = await readJson(request);
  if (typeof body?.subscribed !== "boolean") {
    return errorResponse("Pilihan langganan tidak valid.");
  }

  if (body.subscribed) {
    const result = await subscribeUser(env, {
      userId: user.id,
      email: user.email,
      source: "account_settings",
      request
    });
    if (!result.ok && result.code === "SUPPRESSED") {
      return errorResponse("Alamat email ini sebelumnya dibatasi oleh sistem email. Hubungi admin untuk membuka kembali.", 409);
    }
    return json({ ok: true, subscribed: true, email_masked: maskEmail(user.email) });
  }

  const existing = await getSubscriptionForUser(env, user.id);
  if (existing) await unsubscribe(env, existing, { source: "account_settings", request });
  return json({ ok: true, subscribed: false, email_masked: maskEmail(user.email) });
}
