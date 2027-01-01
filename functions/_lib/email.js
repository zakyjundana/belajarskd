function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function baseUrl(request, env) {
  const configured = env.PUBLIC_APP_URL || new URL(request.url).origin;
  return configured.replace(/\/+$/, "");
}

async function sendEmail(env, to, subject, html, text) {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    throw new Error("Email delivery is not configured");
  }

  const payload = {
    from: env.EMAIL_FROM,
    to: [to],
    subject,
    html,
    text
  };

  // Replies go to the owner's existing inbox (for example, a personal Gmail).
  // The sender subdomain does not need a separate mailbox for outbound mail.
  if (env.EMAIL_REPLY_TO) {
    payload.reply_to = env.EMAIL_REPLY_TO;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + env.RESEND_API_KEY,
      "Content-Type": "application/json",
      "User-Agent": "Belajar-SKD-2026/1.0"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error("Email provider returned " + response.status + ": " + detail.slice(0, 300));
  }

  await recordTransactionalSend(env);
}

// Transactional email shares the Resend daily quota with the newsletter. The
// counter is best-effort accounting only: a D1 error must never delay or block
// verification or password reset email.
async function recordTransactionalSend(env) {
  if (!env?.DB) return;
  try {
    const day = new Date().toISOString().slice(0, 10);
    await env.DB.prepare(
      "INSERT INTO newsletter_quota_usage (day, transactional_sent) VALUES (?, 1) " +
      "ON CONFLICT(day) DO UPDATE SET transactional_sent = transactional_sent + 1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"
    ).bind(day).run();
  } catch {
    // Ignored on purpose: see comment above.
  }
}

export async function sendVerificationEmail(env, request, email, displayName, token) {
  const url = baseUrl(request, env) + "/account.html#verify=" + encodeURIComponent(token);
  const name = escapeHtml(displayName || "teman");
  const html = "<div style=\"font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#17212b\">" +
    "<h2>Verifikasi email Belajar SKD 2026</h2><p>Halo " + name + ",</p>" +
    "<p>Konfirmasi alamat email untuk mengaktifkan akun Belajar SKD 2026.</p>" +
    "<p><a href=\"" + url + "\" style=\"display:inline-block;background:#182f4b;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none\">Verifikasi email</a></p>" +
    "<p>Link berlaku selama 24 jam dan hanya bisa digunakan sekali.</p><p>Kalau kamu tidak membuat akun ini, abaikan email ini.</p></div>";
  const text = "Verifikasi email Belajar SKD 2026: " + url + "\nLink berlaku 24 jam dan hanya bisa digunakan sekali.";
  await sendEmail(env, email, "Verifikasi email Belajar SKD 2026", html, text);
}

export async function sendPasswordResetEmail(env, request, email, displayName, token) {
  const url = baseUrl(request, env) + "/account.html#reset=" + encodeURIComponent(token);
  const name = escapeHtml(displayName || "teman");
  const html = "<div style=\"font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#17212b\">" +
    "<h2>Reset password Belajar SKD 2026</h2><p>Halo " + name + ",</p>" +
    "<p>Kami menerima permintaan untuk mengganti password akunmu.</p>" +
    "<p><a href=\"" + url + "\" style=\"display:inline-block;background:#182f4b;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none\">Buat password baru</a></p>" +
    "<p>Link berlaku selama 30 menit dan hanya bisa digunakan sekali. Kalau kamu tidak meminta reset password, abaikan email ini.</p></div>";
  const text = "Reset password Belajar SKD 2026: " + url + "\nLink berlaku 30 menit dan hanya bisa digunakan sekali.";
  await sendEmail(env, email, "Reset password Belajar SKD 2026", html, text);
}

export function emailDeliveryConfigured(env) {
  return Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);
}
