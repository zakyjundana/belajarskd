import { emailDeliveryConfigured, sendVerificationEmail } from "../../_lib/email.js";
import { createAuthToken } from "../../_lib/auth-tokens.js";
import { hashPassword, isValidNewPassword } from "../../_lib/password.js";
import { isRateLimited } from "../../_lib/rate-limit.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";
import { newsletterEnabled, subscribeUser } from "../../_lib/newsletter.js";
import { recordAcquisition } from "../../_lib/newsletter-attribution.js";

const genericMessage = "Kalau alamat email bisa didaftarkan, link verifikasi akan dikirim ke inbox.";

function validEmail(value) {
  return typeof value === "string" && value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function logDispatchFailure(error) {
  // Never log email addresses, tokens, provider response bodies, or secrets.
  console.warn(
    "Registration verification dispatch failed",
    error instanceof Error ? error.name : "unknown"
  );
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan akun belum dikonfigurasi.", 503);
  if (!env.PASSWORD_PEPPER) return errorResponse("Layanan keamanan password belum dikonfigurasi.", 503);
  if (!emailDeliveryConfigured(env)) return errorResponse("Email verifikasi belum dikonfigurasi oleh admin.", 503);

  const body = await readJson(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const displayName = typeof body?.display_name === "string" ? body.display_name.trim().slice(0, 120) : null;
  // Newsletter consent is opt-in only: anything other than an explicit true is a no.
  const newsletterConsent = body?.newsletter_consent === true;

  if (!validEmail(email)) return errorResponse("Format email belum benar.");
  if (!isValidNewPassword(password)) {
    return errorResponse("Password harus minimal 15 dan maksimal 128 karakter.");
  }
  if (await isRateLimited(env, request, "register", email, 5, 3600, {
    identityMaximum: 5,
    ipMaximum: 30
  })) {
    return errorResponse("Terlalu banyak percobaan. Coba lagi satu jam lagi.", 429);
  }

  let user = await env.DB.prepare(
    "SELECT id, display_name, email_verified_at FROM users WHERE email = ? COLLATE NOCASE LIMIT 1"
  ).bind(email).first();

  if (user?.email_verified_at) {
    return json({ ok: true, message: genericMessage }, 202);
  }

  // Consent is captured as pending for brand new accounts only. Re-registering
  // an existing (still unverified) address must never change its consent.
  let createdAccount = false;

  if (!user) {
    createdAccount = true;
    try {
      const passwordData = await hashPassword(password, env.PASSWORD_PEPPER);
      user = { id: crypto.randomUUID(), display_name: displayName };
      await env.DB.prepare(
        "INSERT INTO users (id, email, display_name, password_hash, password_salt, password_iterations, password_version) VALUES (?, ?, ?, ?, ?, ?, ?)"
      ).bind(
        user.id, email, displayName, passwordData.hash, passwordData.salt, passwordData.iterations, passwordData.version
      ).run();
    } catch (error) {
      logDispatchFailure(error);
      return json({ ok: true, message: genericMessage }, 202);
    }
  }

  if (createdAccount && newsletterConsent && newsletterEnabled(env)) {
    try {
      await subscribeUser(env, { userId: user.id, email, source: "registration", request, pending: true });
    } catch (error) {
      console.warn("Newsletter consent could not be stored", error instanceof Error ? error.name : "unknown");
    }
  }

  if (createdAccount) {
    try {
      await recordAcquisition(env, user.id, body?.acquisition, request);
    } catch (error) {
      console.warn("Acquisition could not be stored", error instanceof Error ? error.name : "unknown");
    }
  }

  try {
    const token = await createAuthToken(env, user.id, "email_verification", 24 * 60 * 60);
    await sendVerificationEmail(env, request, email, displayName || user.display_name, token);
  } catch (error) {
    logDispatchFailure(error);
  }

  return json({ ok: true, message: genericMessage }, 202);
}
