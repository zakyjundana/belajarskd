import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";
import { isRateLimited } from "../../_lib/rate-limit.js";
import {
  getSubscriptionByToken,
  isSuppressed,
  maskEmail,
  newsletterEnabled,
  subscribeUser,
  unsubscribe
} from "../../_lib/newsletter.js";

function tokenFrom(request) {
  return new URL(request.url).searchParams.get("token") || "";
}

export async function onRequestGet({ request, env }) {
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan akun belum dikonfigurasi.", 503);
  if (!newsletterEnabled(env)) return errorResponse("Newsletter belum tersedia.", 404);

  const token = tokenFrom(request);
  if (!token) return errorResponse("Tautan tidak lengkap.", 400);
  if (await isRateLimited(env, request, "newsletter-pref-view", token.slice(-16), 30, 60 * 60, { ipMaximum: 60 })) {
    return errorResponse("Terlalu banyak permintaan. Coba lagi nanti.", 429);
  }

  const subscriber = await getSubscriptionByToken(env, token);
  if (!subscriber) return errorResponse("Tautan tidak valid atau sudah kedaluwarsa.", 404);

  return json({
    ok: true,
    subscribed: subscriber.status === "subscribed",
    email_masked: maskEmail(subscriber.email),
    suppressed: await isSuppressed(env, subscriber.email)
  });
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan akun belum dikonfigurasi.", 503);
  if (!newsletterEnabled(env)) return errorResponse("Newsletter belum tersedia.", 404);

  const token = tokenFrom(request);
  if (!token) return errorResponse("Tautan tidak lengkap.", 400);
  if (await isRateLimited(env, request, "newsletter-pref-update", token.slice(-16), 10, 60 * 60, { ipMaximum: 40 })) {
    return errorResponse("Terlalu banyak perubahan. Coba lagi nanti.", 429);
  }

  const subscriber = await getSubscriptionByToken(env, token);
  if (!subscriber) return errorResponse("Tautan tidak valid atau sudah kedaluwarsa.", 404);

  const body = await readJson(request);
  if (body?.subscribed === false) {
    await unsubscribe(env, subscriber, { source: "email_link", request, deliveryId: subscriber.delivery_id });
    return json({ ok: true, subscribed: false });
  }
  if (body?.subscribed === true) {
    if (await isSuppressed(env, subscriber.email)) {
      return errorResponse("Alamat email ini dibatasi oleh sistem email dan tidak dapat diaktifkan kembali dari tautan ini.", 409);
    }
    await subscribeUser(env, { userId: subscriber.user_id, email: subscriber.email, source: "email_link", request });
    return json({ ok: true, subscribed: true });
  }
  return errorResponse("Pilihan langganan tidak valid.");
}
