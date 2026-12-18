import { getCurrentUser, createSessionCookie } from "../../_lib/auth.js";
import { json, isSameOrigin } from "../../_lib/http.js";
import { isRateLimited } from "../../_lib/rate-limit.js";

const cookie = "__Host-skd-google";
const flags = "; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=";
const ready = (env) =>
  Boolean(
    env.DB &&
    env.SESSION_SECRET &&
    env.GOOGLE_CLIENT_ID &&
    env.GOOGLE_CLIENT_SECRET &&
    env.GOOGLE_REDIRECT_URI,
  );
const fail = () => redirect("/account.html?google=failed");
function redirect(location, session) {
  const headers = new Headers({
    location,
    "cache-control": "no-store",
    "referrer-policy": "no-referrer",
  });
  headers.append("set-cookie", cookie + "=" + flags + "0");
  if (session) headers.append("set-cookie", session);
  return new Response(null, { status: 303, headers });
}
async function digest(s) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(s),
  );
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}
function enabled(env, url) {
  return (
    ready(env) &&
    url.protocol === "https:" &&
    env.GOOGLE_REDIRECT_URI === url.origin + "/api/auth/google"
  );
}
export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request) || !enabled(env, new URL(request.url)))
    return fail();
  if (await isRateLimited(env, request, "google-start", "", 30, 600))
    return fail();
  const current = await getCurrentUser(request, env);
  const verifier = crypto.randomUUID() + crypto.randomUUID();
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: env.GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: "openid email",
    prompt: "select_account",
    state: await digest(verifier + ":" + (current?.id || "")),
    code_challenge: await digest(verifier),
    code_challenge_method: "S256",
  });
  return json(
    { url: "https://accounts.google.com/o/oauth2/v2/auth?" + params },
    200,
    { "set-cookie": cookie + "=" + verifier + flags + "600" },
  );
}
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if (url.search === "?status") return json({ enabled: enabled(env, url) });
  const verifier = (request.headers.get("cookie") || "")
    .split(/;\s*/)
    .find((v) => v.startsWith(cookie + "="))
    ?.slice(cookie.length + 1);
  const code = url.searchParams.get("code");
  if (!enabled(env, url) || !code || !/^[a-f0-9-]{72}$/.test(verifier || ""))
    return fail();
  try {
    const current = await getCurrentUser(request, env);
    if (
      url.searchParams.get("state") !==
      (await digest(verifier + ":" + (current?.id || "")))
    )
      return fail();
    const token = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      redirect: "error",
      body: new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: env.GOOGLE_REDIRECT_URI,
        code,
        code_verifier: verifier,
        grant_type: "authorization_code",
      }),
    });
    if (!token.ok) return fail();
    const { access_token } = await token.json();
    if (!access_token) return fail();
    const profile = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        redirect: "error",
        headers: { authorization: "Bearer " + access_token },
      },
    );
    if (!profile.ok) return fail();
    const { sub, email, email_verified } = await profile.json();
    if (
      email_verified !== true ||
      typeof sub !== "string" ||
      !sub ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+$/.test(email) ||
      email.length > 254
    )
      return fail();
    const address = email.toLowerCase();
    const sql = (s) => env.DB.prepare(s);
    if (current) {
      if (current.email.toLowerCase() !== address) return fail();
      const r = await sql(
        "UPDATE users SET google_sub=? WHERE id=? AND email=? AND (google_sub IS NULL OR google_sub=?)",
      )
        .bind(sub, current.id, address, sub)
        .run();
      return r.meta.changes ? redirect("/account.html?google=linked") : fail();
    }
    // Never link accounts by email alone, including unverified password accounts.
    let user = await sql(
      "SELECT id,session_version FROM users WHERE google_sub=? AND email_verified_at IS NOT NULL",
    )
      .bind(sub)
      .first();
    if (!user) {
      if (await sql("SELECT id FROM users WHERE email=?").bind(address).first())
        return redirect("/account.html?google=link");
      user = { id: crypto.randomUUID(), session_version: 0 };
      await sql(
        "INSERT INTO users(id,email,google_sub,email_verified_at) VALUES(?,?,?,?)",
      )
        .bind(user.id, address, sub, new Date().toISOString())
        .run();
    }
    return redirect(
      "/",
      await createSessionCookie(user.id, env, user.session_version),
    );
  } catch {
    return fail();
  }
}
