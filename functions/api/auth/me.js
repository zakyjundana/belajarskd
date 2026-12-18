import { redeemEnabled } from "../../_lib/redeem.js";
import { getCurrentUser } from "../../_lib/auth.js";
import { json } from "../../_lib/http.js";

export async function onRequestGet({ request, env }) {
  const user = await getCurrentUser(request, env);
  if (!user) return json({ ok: false, user: null }, 401);
  return json({
    ok: true,
    redeemEnabled: redeemEnabled(env),
    user: {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      emailVerified: Boolean(user.email_verified_at)
    }
  });
}
