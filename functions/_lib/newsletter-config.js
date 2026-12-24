// Configuration preflight for the newsletter. Pure function of `env` so it can
// be unit tested and reused by an operator check script. It never returns or
// logs secret values, only booleans and the lock flags.
export function evaluateNewsletterConfig(env = {}) {
  const flag = (name) => env[name] === "true";
  const nonEmpty = (name) => typeof env[name] === "string" && env[name].trim().length > 0;
  const errors = [];
  const warnings = [];

  const enabled = flag("NEWSLETTER_ENABLED");
  const sendEnabled = flag("NEWSLETTER_SEND_ENABLED");
  const dryRun = env.NEWSLETTER_DRY_RUN !== "false";
  const schedulerEnabled = flag("NEWSLETTER_SCHEDULER_ENABLED");
  const adminAllowlist = nonEmpty("NEWSLETTER_ADMIN_USER_IDS") || nonEmpty("REDEEM_ADMIN_USER_IDS");
  const tokenSecret = nonEmpty("NEWSLETTER_TOKEN_SECRET") || nonEmpty("SESSION_SECRET");
  const providerConfigured = nonEmpty("RESEND_API_KEY") && nonEmpty("EMAIL_FROM");
  const webhookSecretLooksValid = typeof env.RESEND_WEBHOOK_SECRET === "string" &&
    env.RESEND_WEBHOOK_SECRET.startsWith("whsec_") &&
    !/placeholder/i.test(env.RESEND_WEBHOOK_SECRET);
  const schedulerSecretReady = typeof env.NEWSLETTER_SCHEDULER_SECRET === "string" && env.NEWSLETTER_SCHEDULER_SECRET.length >= 16;
  const quota = Number(env.NEWSLETTER_DAILY_QUOTA || 100);

  if (!Number.isFinite(quota) || quota < 1 || quota > 100000) {
    warnings.push("NEWSLETTER_DAILY_QUOTA tidak valid; nilai default 100 dipakai.");
  }

  if (sendEnabled && !enabled) errors.push("NEWSLETTER_SEND_ENABLED=true tanpa NEWSLETTER_ENABLED=true tidak berefek; aktifkan keduanya.");
  if (sendEnabled && !dryRun && !providerConfigured) errors.push("Pengiriman nyata butuh RESEND_API_KEY dan EMAIL_FROM.");
  if (sendEnabled && dryRun) warnings.push("NEWSLETTER_SEND_ENABLED=true tetapi NEWSLETTER_DRY_RUN masih true: pengiriman tetap simulasi.");
  if (enabled && !tokenSecret) errors.push("Token unsubscribe butuh NEWSLETTER_TOKEN_SECRET atau SESSION_SECRET.");
  if (enabled && !adminAllowlist) warnings.push("Belum ada allowlist admin newsletter/redeem; dashboard tidak bisa dipakai.");
  if (enabled && providerConfigured && !webhookSecretLooksValid) warnings.push("RESEND_WEBHOOK_SECRET belum diset atau bukan format whsec_.");
  if (schedulerEnabled && !schedulerSecretReady) errors.push("NEWSLETTER_SCHEDULER_ENABLED=true butuh NEWSLETTER_SCHEDULER_SECRET minimal 16 karakter.");
  if (schedulerEnabled && (dryRun || !sendEnabled)) warnings.push("Scheduler aktif tetapi pengiriman masih terkunci: tick hanya melakukan rehearsal.");

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    summary: {
      enabled,
      sendEnabled,
      dryRun,
      schedulerEnabled,
      providerConfigured,
      webhookSecretConfigured: webhookSecretLooksValid,
      adminAllowlistConfigured: adminAllowlist,
      tokenSecretConfigured: tokenSecret,
      schedulerSecretReady,
      dailyQuota: Number.isFinite(quota) ? quota : 100,
      realSendingEffective: enabled && sendEnabled && !dryRun && providerConfigured
    }
  };
}

export function parseEnvText(text) {
  const env = {};
  for (const rawLine of String(text || "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!match) continue;
    env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
  return env;
}
