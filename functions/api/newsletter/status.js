import { getCurrentUser } from "../../_lib/auth.js";
import { errorResponse, json } from "../../_lib/http.js";
import { getSubscriptionForUser, newsletterEnabled, maskEmail } from "../../_lib/newsletter.js";

export async function onRequestGet({ request, env }) {
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan akun belum dikonfigurasi.", 503);
  const user = await getCurrentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);

  if (!newsletterEnabled(env)) {
    return json({ ok: true, available: false, subscribed: false });
  }

  const subscription = await getSubscriptionForUser(env, user.id);
  return json({
    ok: true,
    available: true,
    subscribed: subscription?.status === "subscribed",
    email_masked: maskEmail(user.email),
    consent_source: subscription?.consent_source || null,
    consented_at: subscription?.consented_at || null
  });
}
