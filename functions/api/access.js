import { redeemEnabled } from "../_lib/redeem.js";
import { getCurrentUser } from "../_lib/auth.js";
import { errorResponse, json } from "../_lib/http.js";

function donationGateEnabled(env) {
  return env.PAYMENTS_ENABLED === "true" && env.DONATION_ACCESS_GATE === "true";
}

export async function onRequestGet({ request, env }) {
  const requiresDonation = donationGateEnabled(env);
  const user = await getCurrentUser(request, env);
  if (!user) {
    return json({
      ok: false,
      authenticated: false,
      requiresDonation,
      donated: false,
      fullAccess: !requiresDonation,
      paymentEnabled: env.PAYMENTS_ENABLED === "true",
      paymentMode: env.KLIKQRIS_MODE === "live" ? "live" : "sandbox"
    }, 401);
  }

  const enabled = redeemEnabled(env);
  const entitlement = await env.DB.prepare(
    "SELECT " +
    "EXISTS(SELECT 1 FROM payments WHERE user_id = ? AND plan_code = 'donation_once' AND status = 'PAID') AS donated, " +
    "(SELECT MAX(ends_at) FROM subscriptions WHERE user_id = ? AND ends_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) AS premium_until" + (enabled ? ", " +
    "EXISTS(SELECT 1 FROM user_entitlements WHERE user_id = ? AND starts_at <= strftime('%Y-%m-%dT%H:%M:%fZ', 'now') AND ends_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) AS redeemed_premium, " +
    "(SELECT MAX(ends_at) FROM user_entitlements WHERE user_id = ? AND starts_at <= strftime('%Y-%m-%dT%H:%M:%fZ', 'now') AND ends_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) AS redeemed_premium_until" : "")
  ).bind(user.id, user.id, ...(enabled ? [user.id, user.id] : [])).first();

  const donated = Boolean(entitlement && entitlement.donated);
  const premiumUntil = entitlement && entitlement.premium_until ? entitlement.premium_until : null;
  const legacyPremium = Boolean(premiumUntil);
  const redeemedPremium = Boolean(entitlement && entitlement.redeemed_premium);
  const redeemedPremiumUntil = entitlement && entitlement.redeemed_premium_until ? entitlement.redeemed_premium_until : null;

  return json({
    ok: true,
    authenticated: true,
    userId: user.id,
    requiresDonation,
    donated,
    legacyPremium,
    premiumUntil,
    redeemEnabled: enabled,
    redeemedPremium,
    redeemedPremiumUntil,
    fullAccess: !requiresDonation || donated || legacyPremium || redeemedPremium,
    paymentEnabled: env.PAYMENTS_ENABLED === "true",
    paymentMode: env.KLIKQRIS_MODE === "live" ? "live" : "sandbox"
  });
}
