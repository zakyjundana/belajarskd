import { errorResponse, json } from "../../_lib/http.js";
import { isRateLimited } from "../../_lib/rate-limit.js";
import { getSubscriptionByToken, newsletterEnabled, unsubscribe } from "../../_lib/newsletter.js";

function tokenFrom(request) {
  return new URL(request.url).searchParams.get("token") || "";
}

// RFC 8058 one-click unsubscribe: mail clients POST here without cookies or an
// Origin header. The signed token in the query string is the entire authority.
export async function onRequestPost({ request, env }) {
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan akun belum dikonfigurasi.", 503);
  if (!newsletterEnabled(env)) return errorResponse("Newsletter belum tersedia.", 404);

  const token = tokenFrom(request);
  if (!token) return errorResponse("Tautan tidak lengkap.", 400);
  if (await isRateLimited(env, request, "newsletter-one-click", token.slice(-16), 20, 60 * 60, { ipMaximum: 60 })) {
    return errorResponse("Terlalu banyak permintaan. Coba lagi nanti.", 429);
  }

  const subscriber = await getSubscriptionByToken(env, token);
  if (!subscriber) return errorResponse("Tautan tidak valid atau sudah kedaluwarsa.", 404);

  if (subscriber.status === "subscribed") {
    await unsubscribe(env, subscriber, { source: "one_click", request, deliveryId: subscriber.delivery_id });
  }
  return json({ ok: true, subscribed: false });
}

export async function onRequestGet({ request, env }) {
  if (!newsletterEnabled(env)) return errorResponse("Newsletter belum tersedia.", 404);
  const token = tokenFrom(request);
  if (!token) return errorResponse("Tautan tidak lengkap.", 400);
  return Response.redirect(new URL("/newsletter.html?token=" + encodeURIComponent(token), new URL(request.url).origin).toString(), 303);
}
