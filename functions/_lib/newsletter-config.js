// Configuration preflight for the newsletter. Pure function of `env` so it can
// be unit tested and reused by an operator check script. It never returns or
// logs secret values, only booleans and the lock flags.
export const DEFAULT_DAILY_QUOTA = 100;
export const DEFAULT_TRANSACTIONAL_RESERVE = 20;
export const MAX_DAILY_QUOTA = 100000;

function isBlank(value) {
  return value === undefined || value === null || (typeof value === "string" && value.trim() === "");
}

// Only plain non-negative integers are accepted: Number() would otherwise turn
// "abc", "1e2" or "12abc" into NaN/Infinity/12 and silently disable the cap.
function strictInteger(value) {
  if (typeof value === "number") return Number.isSafeInteger(value) ? value : null;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^[0-9]+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function parseDailyQuota(value) {
  if (isBlank(value)) return { ok: true, value: DEFAULT_DAILY_QUOTA };
  const parsed = strictInteger(value);
  if (parsed === null || parsed < 1 || parsed > MAX_DAILY_QUOTA) {
    return { ok: false, value: null, error: "NEWSLETTER_DAILY_QUOTA harus bilangan bulat 1.." + MAX_DAILY_QUOTA + "." };
  }
  return { ok: true, value: parsed };
}

export function parseTransactionalReserve(value) {
  if (isBlank(value)) return { ok: true, value: DEFAULT_TRANSACTIONAL_RESERVE };
  const parsed = strictInteger(value);
  if (parsed === null || parsed < 0 || parsed > MAX_DAILY_QUOTA) {
    return { ok: false, value: null, error: "NEWSLETTER_TRANSACTIONAL_RESERVE harus bilangan bulat 0.." + MAX_DAILY_QUOTA + "." };
  }
  return { ok: true, value: parsed };
}

// Single source of truth for the daily shared Resend budget:
//   newsletter allowance = min(env quota, override) - transactional reserve
//                          - transactional email already sent today (if known)
// The override used by callers can only lower the shared cap, never raise it,
// so it cannot be used to bypass the reserve. Any invalid number fails closed:
// ok=false and the caller must stop before claiming or calling the provider.
export function resolveNewsletterSendBudget(env = {}, options = {}) {
  const quota = parseDailyQuota(env.NEWSLETTER_DAILY_QUOTA);
  if (!quota.ok) {
    return { ok: false, error: quota.error, dailyQuota: null, sharedCap: null, transactionalReserve: null, transactionalUsedToday: 0, newsletterAllowance: 0 };
  }
  const reserve = parseTransactionalReserve(env.NEWSLETTER_TRANSACTIONAL_RESERVE);
  if (!reserve.ok) {
    return { ok: false, error: reserve.error, dailyQuota: quota.value, sharedCap: null, transactionalReserve: null, transactionalUsedToday: 0, newsletterAllowance: 0 };
  }
  if (reserve.value >= quota.value) {
    return {
      ok: false,
      error: "NEWSLETTER_TRANSACTIONAL_RESERVE harus lebih kecil dari NEWSLETTER_DAILY_QUOTA agar newsletter masih punya kuota.",
      dailyQuota: quota.value,
      sharedCap: quota.value,
      transactionalReserve: reserve.value,
      transactionalUsedToday: 0,
      newsletterAllowance: 0
    };
  }

  let sharedCap = quota.value;
  if (!isBlank(options.dailyQuotaOverride)) {
    const override = strictInteger(options.dailyQuotaOverride);
    if (override === null || override < 1 || override > MAX_DAILY_QUOTA) {
      return {
        ok: false,
        error: "Override kuota harian harus bilangan bulat 1.." + MAX_DAILY_QUOTA + ".",
        dailyQuota: quota.value,
        sharedCap: null,
        transactionalReserve: reserve.value,
        transactionalUsedToday: 0,
        newsletterAllowance: 0
      };
    }
    sharedCap = Math.min(sharedCap, override);
  }

  const observed = strictInteger(options.transactionalUsedToday);
  const transactionalUsedToday = observed !== null && observed >= 0 ? observed : 0;
  return {
    ok: true,
    error: null,
    dailyQuota: quota.value,
    sharedCap,
    transactionalReserve: reserve.value,
    transactionalUsedToday,
    newsletterAllowance: Math.max(0, sharedCap - reserve.value - transactionalUsedToday)
  };
}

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
  const budget = resolveNewsletterSendBudget(env);

  if (!budget.ok) errors.push(budget.error);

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
      quotaValid: budget.ok,
      dailyQuota: budget.dailyQuota,
      transactionalReserve: budget.transactionalReserve,
      newsletterAllowance: budget.newsletterAllowance,
      realSendingEffective: enabled && sendEnabled && !dryRun && providerConfigured && budget.ok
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
