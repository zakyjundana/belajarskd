import { renderCampaignEmail } from "./newsletter-templates.js";
import { resolveNewsletterSendBudget } from "./newsletter-config.js";

export const CONSENT_POLICY_VERSION = "2026-12-24";
export const SITE_ORIGIN = "https://belajarskd.pages.dev";
export const MAX_SEND_ATTEMPTS = 4;
export const CLAIM_LEASE_SECONDS = 300;
const BASE_BACKOFF_SECONDS = 60;

export const CAMPAIGN_TEMPLATES = [
  { id: "welcome", label: "Welcome Newsletter", description: "Sapaan setelah pengguna memilih berlangganan." },
  { id: "reactivation", label: "Reaktivasi pengguna tidak aktif", description: "Ajakan kembali untuk pengguna yang lama tidak berlatih." },
  { id: "weekly", label: "Newsletter latihan mingguan", description: "Rutinitas latihan dan pengingat mingguan." },
  { id: "feature", label: "Pengumuman fitur baru", description: "Memperkenalkan fitur baru tanpa janji berlebihan." },
  { id: "referral", label: "Ajak teman belajar bersama", description: "Ajakan berbagi ke teman sesama pendaftar CPNS." },
  { id: "campaign_one", label: "Campaign 1 — Sudah Sejauh Mana?", description: "Kampanye retensi pertama dengan tiga CTA." }
];

export const CAMPAIGN_STATUSES = ["draft", "scheduled", "sending", "paused", "sent", "partial", "failed", "empty", "skipped", "cancelled"];

// Once a campaign reaches one of these states it can never be sent again.
export const TERMINAL_CAMPAIGN_STATUSES = ["sent", "partial", "failed", "empty", "skipped", "cancelled"];

export function isTerminalCampaignStatus(status) {
  return TERMINAL_CAMPAIGN_STATUSES.includes(status);
}

const DAY_MS = 24 * 60 * 60 * 1000;

// Segments are evaluated against the newsletter_audience view, which already
// excludes pending, unverified and email-mismatched subscribers.
export const SEGMENTS = [
  { key: "all_subscribed", label: "Seluruh subscriber aktif", description: "Terverifikasi, status subscribed, dan tidak ada di suppression list.", where: "subscriber_status = 'subscribed'" },
  { key: "new_users", label: "Pengguna baru", description: "Bergabung dalam 7 hari terakhir.", where: "subscriber_status = 'subscribed' AND joined_at >= ?", days: 7 },
  { key: "active_7d", label: "Aktif 7 hari terakhir", description: "Ada aktivitas tercatat dalam 7 hari terakhir.", where: "subscriber_status = 'subscribed' AND last_seen IS NOT NULL AND last_seen >= ?", days: 7 },
  { key: "inactive_7d", label: "Tidak aktif 7 hari", description: "Aktivitas terakhir lebih dari 7 hari lalu.", where: "subscriber_status = 'subscribed' AND last_seen IS NOT NULL AND last_seen < ?", days: 7 },
  { key: "inactive_14d", label: "Tidak aktif 14 hari", description: "Aktivitas terakhir lebih dari 14 hari lalu.", where: "subscriber_status = 'subscribed' AND last_seen IS NOT NULL AND last_seen < ?", days: 14 },
  { key: "inactive_30d", label: "Tidak aktif 30 hari", description: "Aktivitas terakhir lebih dari 30 hari lalu.", where: "subscriber_status = 'subscribed' AND last_seen IS NOT NULL AND last_seen < ?", days: 30 },
  { key: "never_completed_tryout", label: "Belum pernah menyelesaikan tryout", description: "Tidak ada tryout selesai di riwayat.", where: "subscriber_status = 'subscribed' AND has_tryout = 0" },
  { key: "completed_tryout", label: "Sudah menyelesaikan tryout", description: "Pernah menyelesaikan minimal satu tryout.", where: "subscriber_status = 'subscribed' AND has_tryout = 1" },
  { key: "unknown_activity", label: "Aktivitas tidak diketahui", description: "Tidak ada data aktivitas; dipisahkan agar tidak dibombardir.", where: "subscriber_status = 'subscribed' AND last_seen IS NULL" }
];

export function getSegment(key) {
  return SEGMENTS.find((segment) => segment.key === key) || null;
}

function cutoffIso(now, days) {
  return new Date(now.getTime() - days * DAY_MS).toISOString();
}

export function segmentParams(segment, now = new Date()) {
  return segment.days ? [cutoffIso(now, segment.days)] : [];
}

export function newsletterEnabled(env) {
  return env?.NEWSLETTER_ENABLED === "true";
}

// Sending requires three independent switch positions plus a dry-run that is
// fail-safe: anything other than the literal string "false" keeps dry-run on.
export function newsletterSendEnabled(env) {
  return newsletterEnabled(env) && env?.NEWSLETTER_SEND_ENABLED === "true";
}

export function newsletterDryRun(env) {
  return env?.NEWSLETTER_DRY_RUN !== "false";
}

export function newsletterSchedulerEnabled(env) {
  return newsletterEnabled(env) && env?.NEWSLETTER_SCHEDULER_ENABLED === "true";
}

export function canDeliverEmail(env) {
  return Boolean(newsletterSendEnabled(env) && !newsletterDryRun(env) && env?.RESEND_API_KEY && env?.EMAIL_FROM);
}

export function isNewsletterAdmin(userId, env) {
  if (typeof userId !== "string" || !userId) return false;
  const source = typeof env?.NEWSLETTER_ADMIN_USER_IDS === "string" && env.NEWSLETTER_ADMIN_USER_IDS.trim()
    ? env.NEWSLETTER_ADMIN_USER_IDS
    : env?.REDEEM_ADMIN_USER_IDS;
  if (typeof source !== "string") return false;
  return source.split(",").map((value) => value.trim()).filter(Boolean).includes(userId);
}

export function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function validEmail(value) {
  return typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function maskEmail(email) {
  const [local, domain] = normalizeEmail(email).split("@");
  if (!domain) return "•••";
  const visible = local.slice(0, 1);
  return visible + "•••@" + domain;
}

function base64UrlEncode(value) {
  let binary = "";
  for (const byte of new TextEncoder().encode(value)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function base64UrlDecode(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

function bytesToBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function hmac(secret, value) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
  return bytesToBase64Url(signature);
}

function tokenSecret(env) {
  return env?.NEWSLETTER_TOKEN_SECRET || env?.SESSION_SECRET || "";
}

export function newsletterTokenSecret(env) {
  return tokenSecret(env);
}

async function safeEqual(expected, actual) {
  if (typeof expected !== "string" || typeof actual !== "string" || expected.length !== actual.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  return diff === 0;
}

// The unsubscribe token is derived, never stored, and contains no email
// address. Two shapes are accepted:
//   new:      base64url({s: subscriberId, d: deliveryId}) . hmac("newsletter:s|d")
//   legacy:   base64url(subscriberId) . hmac("newsletter:s")
// The delivery id lets an unsubscribe be attributed to the exact campaign the
// recipient clicked, instead of guessing from the most recent send.
export async function createUnsubscribeToken(subscriberId, env, deliveryId = null) {
  const secret = tokenSecret(env);
  if (!secret) throw new Error("Newsletter token secret is not configured.");
  if (deliveryId) {
    const payload = base64UrlEncode(JSON.stringify({ s: subscriberId, d: deliveryId }));
    return payload + "." + await hmac(secret, "newsletter:" + subscriberId + "|" + deliveryId);
  }
  return base64UrlEncode(subscriberId) + "." + await hmac(secret, "newsletter:" + subscriberId);
}

export async function verifyUnsubscribeToken(token, env) {
  if (typeof token !== "string" || token.length > 512) return null;
  const secret = tokenSecret(env);
  if (!secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !/^[A-Za-z0-9_-]+$/.test(parts[0]) || !/^[A-Za-z0-9_-]{43}$/.test(parts[1])) return null;
  try {
    const decoded = base64UrlDecode(parts[0]);
    if (!decoded || decoded.length > 512) return null;

    let payload = null;
    try { payload = JSON.parse(decoded); } catch { payload = null; }

    if (payload && typeof payload === "object" && typeof payload.s === "string" && typeof payload.d === "string") {
      if (!payload.s || payload.s.length > 128 || !payload.d || payload.d.length > 128) return null;
      const expected = await hmac(secret, "newsletter:" + payload.s + "|" + payload.d);
      return (await safeEqual(expected, parts[1])) ? { subscriberId: payload.s, deliveryId: payload.d } : null;
    }

    if (decoded.length > 128) return null;
    const expected = await hmac(secret, "newsletter:" + decoded);
    return (await safeEqual(expected, parts[1])) ? { subscriberId: decoded, deliveryId: null } : null;
  } catch {
    return null;
  }
}

export async function createClickToken(deliveryId, env) {
  const secret = tokenSecret(env);
  if (!secret || !deliveryId) return null;
  return hmac(secret, "click:" + deliveryId);
}

export async function verifyClickToken(token, deliveryId, env) {
  if (typeof token !== "string" || typeof deliveryId !== "string" || !deliveryId) return false;
  const secret = tokenSecret(env);
  if (!secret) return false;
  const expected = await hmac(secret, "click:" + deliveryId);
  if (expected.length !== token.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ token.charCodeAt(i);
  return diff === 0;
}

export async function hashIp(request, env) {
  const ip = request?.headers?.get("CF-Connecting-IP");
  if (!ip || !tokenSecret(env)) return null;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(tokenSecret(env) + "|" + ip));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

export function siteUrl(env) {
  return String(env?.PUBLIC_APP_URL || SITE_ORIGIN).replace(/\/+$/, "");
}

// Footer link: opens the preferences page with the signed token.
export async function preferencesUrl(env, subscriberId, deliveryId = null) {
  const token = await createUnsubscribeToken(subscriberId, env, deliveryId);
  return siteUrl(env) + "/newsletter.html?token=" + encodeURIComponent(token);
}

// RFC 8058 target: a POST-only endpoint that mail clients call directly.
export async function oneClickUnsubscribeUrl(env, subscriberId, deliveryId = null) {
  const token = await createUnsubscribeToken(subscriberId, env, deliveryId);
  return siteUrl(env) + "/api/newsletter/unsubscribe?token=" + encodeURIComponent(token);
}

export const unsubscribeUrl = preferencesUrl;

export async function isSuppressed(env, email) {
  const row = await env.DB.prepare(
    "SELECT email FROM newsletter_suppressions WHERE email = ? COLLATE NOCASE LIMIT 1"
  ).bind(normalizeEmail(email)).first();
  return Boolean(row);
}

async function logConsent(env, { userId, email, action, source, ipHash }) {
  await env.DB.prepare(
    "INSERT INTO newsletter_consent_logs (id, user_id, email, action, source, policy_version, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(crypto.randomUUID(), userId || null, email, action, source, CONSENT_POLICY_VERSION, ipHash || null).run();
}

export async function getSubscriptionForUser(env, userId) {
  return env.DB.prepare(
    "SELECT id, user_id, email, status, consent_source, consented_at, unsubscribed_at FROM newsletter_subscribers WHERE user_id = ? LIMIT 1"
  ).bind(userId).first();
}

export async function getSubscriptionByToken(env, token) {
  const verified = await verifyUnsubscribeToken(token, env);
  if (!verified) return null;
  const row = await env.DB.prepare(
    "SELECT id, user_id, email, status, consented_at, unsubscribed_at FROM newsletter_subscribers WHERE id = ? LIMIT 1"
  ).bind(verified.subscriberId).first();
  return row ? { ...row, delivery_id: verified.deliveryId || null } : null;
}

// Opt-in is always explicit. `pending: true` records consent at registration
// without activating it: activation happens only after the email is verified.
export async function subscribeUser(env, { userId, email, source, request, pending = false }) {
  const normalized = normalizeEmail(email);
  const existing = await env.DB.prepare(
    "SELECT id, status FROM newsletter_subscribers WHERE email = ? COLLATE NOCASE LIMIT 1"
  ).bind(normalized).first();

  if (await isSuppressed(env, normalized)) {
    return { ok: false, code: "SUPPRESSED" };
  }

  const now = new Date().toISOString();
  const ipHash = request ? await hashIp(request, env) : null;
  const targetStatus = pending ? "pending" : "subscribed";

  if (existing) {
    if (existing.status !== targetStatus) {
      await env.DB.prepare(
        "UPDATE newsletter_subscribers SET status = ?, user_id = ?, consent_source = ?, consent_policy_version = ?, consented_at = ?, unsubscribed_at = NULL, updated_at = ? WHERE id = ?"
      ).bind(targetStatus, userId || null, source, CONSENT_POLICY_VERSION, now, now, existing.id).run();
      await logConsent(env, { userId, email: normalized, action: pending ? "pending" : (existing.status === "unsubscribed" ? "resubscribed" : "subscribed"), source, ipHash });
    }
    return { ok: true, subscriberId: existing.id, status: targetStatus };
  }

  const subscriberId = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO newsletter_subscribers (id, user_id, email, status, consent_source, consent_policy_version, consented_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(subscriberId, userId || null, normalized, targetStatus, source, CONSENT_POLICY_VERSION, now, now, now).run();
  await logConsent(env, { userId, email: normalized, action: pending ? "pending" : "subscribed", source, ipHash });
  return { ok: true, subscriberId, status: targetStatus };
}

// Called after a successful email verification. Only a pending consent that
// belongs to the verified account is activated, and the stored email must
// still match the account email.
export async function activatePendingSubscription(env, userId) {
  if (!env?.DB || !userId) return false;
  const user = await env.DB.prepare(
    "SELECT id, email, email_verified_at FROM users WHERE id = ? LIMIT 1"
  ).bind(userId).first();
  if (!user?.email_verified_at) return false;

  const pending = await env.DB.prepare(
    "SELECT id, email FROM newsletter_subscribers WHERE user_id = ? AND status = 'pending' LIMIT 1"
  ).bind(userId).first();
  if (!pending) return false;

  const userEmail = normalizeEmail(user.email);
  if (normalizeEmail(pending.email) !== userEmail) {
    await unsubscribe(env, { id: pending.id, user_id: userId, email: pending.email }, { source: "email_mismatch" });
    return false;
  }
  if (await isSuppressed(env, userEmail)) return false;

  const now = new Date().toISOString();
  await env.DB.prepare(
    "UPDATE newsletter_subscribers SET status = 'subscribed', email = ?, updated_at = ? WHERE id = ? AND status = 'pending'"
  ).bind(userEmail, now, pending.id).run();
  await logConsent(env, { userId, email: userEmail, action: "subscribed", source: "registration_verified", ipHash: null });
  return true;
}

export async function unsubscribe(env, subscriber, { source, request, deliveryId = null }) {
  if (!subscriber) return false;
  const now = new Date().toISOString();
  await env.DB.prepare(
    "UPDATE newsletter_subscribers SET status = 'unsubscribed', unsubscribed_at = ?, updated_at = ? WHERE id = ?"
  ).bind(now, now, subscriber.id).run();
  await logConsent(env, {
    userId: subscriber.user_id || null,
    email: subscriber.email,
    action: "unsubscribed",
    source,
    ipHash: request ? await hashIp(request, env) : null
  });

  // Attribution uses the signed delivery id carried by the email link. Only a
  // delivery that actually belongs to this subscriber counts, and only for the
  // email-originated sources: an opt-out from account settings is global and is
  // never pinned to a campaign.
  let attribution = null;
  if (deliveryId && (source === "one_click" || source === "email_link")) {
    attribution = await env.DB.prepare(
      "SELECT id, campaign_id FROM newsletter_deliveries WHERE id = ? AND subscriber_id = ? LIMIT 1"
    ).bind(deliveryId, subscriber.id).first();
  }
  if (!attribution && (source === "one_click" || source === "email_link")) {
    // Legacy links carry no delivery id. Fall back only to a delivery that the
    // provider accepted and that did not bounce, so a failed send is never
    // credited with the unsubscribe.
    attribution = await env.DB.prepare(
      "SELECT id, campaign_id FROM newsletter_deliveries WHERE subscriber_id = ? AND status IN ('sent', 'complained') ORDER BY sent_at DESC LIMIT 1"
    ).bind(subscriber.id).first();
  }
  if (attribution) {
    const existing = await env.DB.prepare(
      "SELECT id FROM newsletter_events WHERE delivery_id = ? AND event_type = 'unsubscribe' LIMIT 1"
    ).bind(attribution.id).first();
    if (!existing) {
      await recordEvent(env, { campaignId: attribution.campaign_id, deliveryId: attribution.id, subscriberId: subscriber.id, type: "unsubscribe", detail: { source } });
    }
  }
  return true;
}

export async function addSuppression(env, email, reason, note) {
  const normalized = normalizeEmail(email);
  if (!validEmail(normalized)) return;
  const now = new Date().toISOString();
  await env.DB.prepare(
    "INSERT INTO newsletter_suppressions (email, reason, note) VALUES (?, ?, ?) ON CONFLICT(email) DO UPDATE SET reason = excluded.reason, note = COALESCE(excluded.note, newsletter_suppressions.note)"
  ).bind(normalized, reason, note || null).run();
  await env.DB.prepare(
    "UPDATE newsletter_subscribers SET status = 'unsubscribed', unsubscribed_at = COALESCE(unsubscribed_at, ?), updated_at = ? WHERE email = ? COLLATE NOCASE AND status IN ('subscribed', 'pending')"
  ).bind(now, now, normalized).run();
  await logConsent(env, { userId: null, email: normalized, action: "suppressed", source: "system:" + reason, ipHash: null });
}

// Live check before every send: account must be verified, subscriber email
// must still match the account email, status subscribed and not suppressed.
export async function subscriberDeliverable(env, subscriberId) {
  const row = await env.DB.prepare(
    "SELECT s.id, s.email, s.status, u.email AS user_email, u.email_verified_at FROM newsletter_subscribers s LEFT JOIN users u ON u.id = s.user_id WHERE s.id = ? LIMIT 1"
  ).bind(subscriberId).first();
  if (!row || row.status !== "subscribed") return { ok: false, reason: row?.status === "pending" ? "pending_verification" : "not_subscribed" };
  if (!row.user_email || !row.email_verified_at) return { ok: false, reason: "unverified" };
  if (normalizeEmail(row.user_email) !== normalizeEmail(row.email)) return { ok: false, reason: "email_mismatch" };
  if (await isSuppressed(env, row.email)) return { ok: false, reason: "suppressed" };
  return { ok: true, email: row.email };
}

export async function isSegmentMember(env, subscriberId, segmentKey, now = new Date()) {
  const segment = getSegment(segmentKey);
  if (!segment) return false;
  const params = segmentParams(segment, now);
  const row = await env.DB.prepare(
    "SELECT subscriber_id FROM newsletter_audience WHERE subscriber_id = ? AND (" + segment.where + ") LIMIT 1"
  ).bind(subscriberId, ...params).first();
  return Boolean(row);
}

export async function countSegment(env, segmentKey, now = new Date()) {
  const segment = getSegment(segmentKey);
  if (!segment) return 0;
  const params = segmentParams(segment, now);
  const row = await env.DB.prepare(
    "SELECT COUNT(*) AS total FROM newsletter_audience WHERE " + segment.where
  ).bind(...params).first();
  return Number(row?.total || 0);
}

export async function segmentCounts(env, now = new Date()) {
  const counts = {};
  for (const segment of SEGMENTS) counts[segment.key] = await countSegment(env, segment.key, now);
  return counts;
}

export async function audienceStats(env) {
  const subscribers = await env.DB.prepare(
    "SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'subscribed' THEN 1 ELSE 0 END) AS subscribed, SUM(CASE WHEN status = 'unsubscribed' THEN 1 ELSE 0 END) AS unsubscribed, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending FROM newsletter_subscribers"
  ).first();
  const users = await env.DB.prepare("SELECT COUNT(*) AS total FROM users").first();
  const suppressed = await env.DB.prepare("SELECT COUNT(*) AS total FROM newsletter_suppressions").first();
  return {
    registeredUsers: Number(users?.total || 0),
    subscribersTotal: Number(subscribers?.total || 0),
    activeSubscribers: Number(subscribers?.subscribed || 0),
    pendingVerification: Number(subscribers?.pending || 0),
    unsubscribed: Number(subscribers?.unsubscribed || 0),
    suppressed: Number(suppressed?.total || 0)
  };
}

export async function campaignStats(env, campaignId) {
  const rows = await env.DB.prepare(
    "SELECT status, COUNT(*) AS total FROM newsletter_deliveries WHERE campaign_id = ? GROUP BY status"
  ).bind(campaignId).all();
  const delivery = { queued: 0, processing: 0, dry_run: 0, sent: 0, failed: 0, bounced: 0, complained: 0, skipped: 0 };
  for (const row of rows.results || []) delivery[row.status] = Number(row.total || 0);

  const retryable = await env.DB.prepare(
    "SELECT COUNT(*) AS total FROM newsletter_deliveries WHERE campaign_id = ? AND status = 'failed' AND permanent_failure = 0 AND attempts < ?"
  ).bind(campaignId, MAX_SEND_ATTEMPTS).first();

  const events = await env.DB.prepare(
    "SELECT event_type, COUNT(*) AS total FROM newsletter_events WHERE campaign_id = ? GROUP BY event_type"
  ).bind(campaignId).all();
  const byEvent = {};
  for (const row of events.results || []) byEvent[row.event_type] = Number(row.total || 0);

  const uniqueClicks = await env.DB.prepare(
    "SELECT COUNT(DISTINCT delivery_id) AS total FROM newsletter_events WHERE campaign_id = ? AND event_type = 'click'"
  ).bind(campaignId).first();

  const referralClicks = await env.DB.prepare(
    "SELECT COUNT(*) AS total FROM newsletter_events WHERE campaign_id = ? AND event_type = 'click' AND detail_json LIKE '%\"host\":\"wa.me\"%'"
  ).bind(campaignId).first();

  const returned = await env.DB.prepare(
    "SELECT COUNT(DISTINCT d.subscriber_id) AS total FROM newsletter_deliveries d " +
    "JOIN newsletter_audience a ON a.subscriber_id = d.subscriber_id " +
    "WHERE d.campaign_id = ? AND d.sent_at IS NOT NULL AND a.last_seen IS NOT NULL AND a.last_seen > d.sent_at"
  ).bind(campaignId).first();

  // "accepted" is what the provider acknowledged at send time; "delivered"
  // only counts email.delivered webhooks, so provider acceptance is never
  // presented as inbox delivery. Rehearsal rows are excluded from both.
  const deliveredRow = await env.DB.prepare(
    "SELECT COUNT(DISTINCT delivery_id) AS total FROM newsletter_events WHERE campaign_id = ? AND event_type = 'delivered'"
  ).bind(campaignId).first();
  const delivered = Number(deliveredRow?.total || 0);
  const clicks = Number(uniqueClicks?.total || 0);
  return {
    deliveries: delivery,
    accepted: delivery.sent,
    delivered,
    bounced: delivery.bounced,
    complaints: delivery.complained,
    pending: delivery.queued + delivery.processing + Number(retryable?.total || 0),
    retryScheduled: Number(retryable?.total || 0),
    opensTracked: false,
    uniqueClicks: clicks,
    clickThroughRate: delivered > 0 ? Math.round((clicks / delivered) * 10000) / 100 : 0,
    referralClicks: Number(referralClicks?.total || 0),
    returnedToPractice: Number(returned?.total || 0),
    unsubscribes: byEvent.unsubscribe || 0,
    unsubscribeRate: delivered > 0 ? Math.round(((byEvent.unsubscribe || 0) / delivered) * 10000) / 100 : 0,
    dryRunDeliveries: delivery.dry_run
  };
}

export async function enqueueDeliveries(env, campaign, now = new Date()) {
  const segment = getSegment(campaign.segment);
  if (!segment) throw new Error("Unknown segment");
  const params = segmentParams(segment, now);
  // newsletter_audience already excludes pending, unverified, mismatched and
  // unsubscribed rows; suppression is checked here once more.
  const recipients = await env.DB.prepare(
    "SELECT a.subscriber_id, a.email FROM newsletter_audience a " +
    "LEFT JOIN newsletter_suppressions s ON s.email = a.email COLLATE NOCASE " +
    "WHERE " + segment.where.replace(/\b(subscriber_status|joined_at|last_seen|has_tryout)\b/g, "a.$1") +
    " AND s.email IS NULL AND a.subscriber_id NOT IN (SELECT subscriber_id FROM newsletter_deliveries WHERE campaign_id = ? AND status <> 'dry_run')"
  ).bind(...params, campaign.id).all();

  const statements = [];
  for (const row of recipients.results || []) {
    statements.push(env.DB.prepare(
      "INSERT OR IGNORE INTO newsletter_deliveries (id, campaign_id, subscriber_id, email, status, created_at, updated_at) VALUES (?, ?, ?, ?, 'queued', ?, ?)"
    ).bind(crypto.randomUUID(), campaign.id, row.subscriber_id, row.email, now.toISOString(), now.toISOString()));
  }
  if (statements.length) await env.DB.batch(statements);
  return statements.length;
}

export function backoffSeconds(attempts, { random = Math.random } = {}) {
  const base = Math.min(BASE_BACKOFF_SECONDS * 2 ** Math.max(0, attempts - 1), 6 * 60 * 60);
  const jitter = 0.25 * base * random();
  return Math.round(base + jitter);
}

export async function sentTodayCount(env, now = new Date()) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
  const row = await env.DB.prepare(
    "SELECT COUNT(*) AS total FROM newsletter_deliveries WHERE status = 'sent' AND sent_at >= ?"
  ).bind(start).first();
  return Number(row?.total || 0);
}

// One SQL snapshot of today's shared Resend usage: newsletter slots already
// consumed (sent today even after a bounce/complaint webhook, plus live
// claims; each row is counted once) and transactional email recorded today.
// When the 0011 counter table is missing the combined query fails and we fall
// back to the delivery count alone, so the static reserve still applies.
async function sharedQuotaSnapshot(env, now = new Date()) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
  try {
    const row = await env.DB.prepare(
      "SELECT " +
      "(SELECT COUNT(*) FROM newsletter_deliveries WHERE (sent_at >= ? AND status IN ('sent', 'bounced', 'complained')) OR (status = 'processing' AND claimed_at >= ?)) AS reserved, " +
      "(SELECT transactional_sent FROM newsletter_quota_usage WHERE day = ?) AS transactional"
    ).bind(start, start, utcDay(now)).first();
    const transactional = Number(row?.transactional);
    return {
      reserved: Number(row?.reserved || 0),
      transactionalUsed: Number.isSafeInteger(transactional) && transactional > 0 ? transactional : 0
    };
  } catch {
    const row = await env.DB.prepare(
      "SELECT COUNT(*) AS total FROM newsletter_deliveries WHERE (sent_at >= ? AND status IN ('sent', 'bounced', 'complained')) OR (status = 'processing' AND claimed_at >= ?)"
    ).bind(start, start).first();
    return { reserved: Number(row?.total || 0), transactionalUsed: 0 };
  }
}

function utcDay(now) {
  return now.toISOString().slice(0, 10);
}

// Transactional emails (verification, password reset) share the Resend daily
// quota. The counter is best-effort: a missing table or a D1 error reports
// `available: false` and the static reserve alone is applied.
export async function readTransactionalUsage(env, now = new Date()) {
  try {
    const row = await env.DB.prepare(
      "SELECT transactional_sent FROM newsletter_quota_usage WHERE day = ? LIMIT 1"
    ).bind(utcDay(now)).first();
    const count = Number(row?.transactional_sent);
    return { available: true, count: Number.isSafeInteger(count) && count > 0 ? count : 0 };
  } catch {
    return { available: false, count: 0 };
  }
}

// Runtime budget resolver shared by the batch worker, the admin send endpoint,
// the scheduler and the overview endpoint. `dailyQuota` is an optional lower
// override; an invalid value fails closed.
export async function resolveSendBudget(env, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const usage = await readTransactionalUsage(env, now);
  const budget = resolveNewsletterSendBudget(env, {
    dailyQuotaOverride: options.dailyQuota,
    transactionalUsedToday: usage.count
  });
  return { ...budget, transactionalUsageAvailable: usage.available };
}

export async function remainingQueued(env, campaignId) {
  const row = await env.DB.prepare(
    "SELECT COUNT(*) AS total FROM newsletter_deliveries WHERE campaign_id = ? AND (status IN ('queued', 'processing') OR (status = 'failed' AND permanent_failure = 0 AND attempts < ?))"
  ).bind(campaignId, MAX_SEND_ATTEMPTS).first();
  return Number(row?.total || 0);
}

function campaignIdOf(campaign) {
  return campaign.id;
}

async function releaseClaim(env, deliveryId, claimId, now) {
  await env.DB.prepare(
    "UPDATE newsletter_deliveries SET status = 'queued', claim_id = NULL, claimed_at = NULL, lease_expires_at = NULL, updated_at = ? WHERE id = ? AND claim_id = ?"
  ).bind(now.toISOString(), deliveryId, claimId).run();
}

export async function recoverExpiredLeases(env, campaignId, now = new Date()) {
  const result = await env.DB.prepare(
    "UPDATE newsletter_deliveries SET status = 'queued', claim_id = NULL, claimed_at = NULL, lease_expires_at = NULL, updated_at = ? WHERE campaign_id = ? AND status = 'processing' AND lease_expires_at <= ?"
  ).bind(now.toISOString(), campaignId, now.toISOString()).run();
  return Number(result?.meta?.changes || 0);
}

export class ProviderError extends Error {
  constructor(message, { retryable = false, status = 0, retryAfterSeconds = 0 } = {}) {
    super(message);
    this.name = "ProviderError";
    this.retryable = retryable;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function classifyProviderStatus(status, retryAfter) {
  if (status === 429) {
    const seconds = Number(retryAfter);
    return new ProviderError("provider_429", { retryable: true, status, retryAfterSeconds: Number.isFinite(seconds) ? Math.max(0, seconds) : 0 });
  }
  if (status >= 500) return new ProviderError("provider_" + status, { retryable: true, status });
  if (status >= 400) return new ProviderError("provider_" + status, { retryable: false, status });
  return new ProviderError("provider_" + status, { retryable: true, status });
}

async function deliverViaProvider(env, to, email, deliveryId, signal) {
  if (!canDeliverEmail(env)) throw new ProviderError("sending_locked", { retryable: false });
  let response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal,
      headers: {
        Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json",
        "User-Agent": "Belajar-SKD-Newsletter/1.0",
        // Stable per delivery so a retry after an uncertain outcome is deduped
        // by the provider instead of producing a second email.
        "Idempotency-Key": "bskd-newsletter-" + deliveryId
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [to],
        reply_to: env.EMAIL_REPLY_TO || undefined,
        subject: email.subject,
        html: email.html,
        text: email.text,
        headers: {
          "List-Unsubscribe": "<" + email.oneClickUrl + ">",
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click"
        }
      })
    });
  } catch (error) {
    // Network failures are ambiguous: the provider may have accepted the
    // request. The stable idempotency key makes a retry safe.
    throw new ProviderError("network_uncertain:" + (error instanceof Error ? error.name : "unknown"), { retryable: true });
  }
  if (!response.ok) {
    await response.text().catch(() => "");
    throw classifyProviderStatus(response.status, response.headers?.get?.("Retry-After"));
  }
  const payload = await response.json().catch(() => ({}));
  return payload.id || null;
}

async function displayNameFor(env, subscriberId) {
  const row = await env.DB.prepare(
    "SELECT u.display_name FROM newsletter_subscribers s LEFT JOIN users u ON u.id = s.user_id WHERE s.id = ? LIMIT 1"
  ).bind(subscriberId).first();
  return row?.display_name || "";
}

// Atomic claim: only one worker can flip a row from queued/failed/retryable
// into 'processing' because the UPDATE itself carries the status predicate.
// The campaign status is part of the same statement, so a pause or cancel that
// lands between the previous loop iteration and this claim wins immediately.
async function claimDelivery(env, row, campaignId, claimId, now, leaseMs) {
  const result = await env.DB.prepare(
    "UPDATE newsletter_deliveries SET status = 'processing', claim_id = ?, claimed_at = ?, lease_expires_at = ?, updated_at = ? " +
    "WHERE id = ? AND (status = 'queued' OR (status = 'failed' AND permanent_failure = 0 AND attempts < ?)) " +
    "AND (next_attempt_at IS NULL OR next_attempt_at <= ?) " +
    "AND EXISTS (SELECT 1 FROM newsletter_campaigns c WHERE c.id = ? AND c.status = 'sending')"
  ).bind(claimId, now.toISOString(), new Date(now.getTime() + leaseMs).toISOString(), now.toISOString(), row.id, MAX_SEND_ATTEMPTS, now.toISOString(), campaignId).run();
  return Number(result?.meta?.changes || 0) === 1;
}

// Prepares the queue for a real send. Rows from an earlier rehearsal are
// discarded and re-enqueued against the current segment so a dry-run can
// never be mistaken for, or block, a real delivery.
export async function prepareRealSend(env, campaign, now = new Date()) {
  if (newsletterDryRun(env) || !newsletterSendEnabled(env)) return enqueueDeliveries(env, campaign, now);
  await env.DB.prepare("DELETE FROM newsletter_deliveries WHERE campaign_id = ? AND status = 'dry_run'").bind(campaign.id).run();
  return enqueueDeliveries(env, campaign, now);
}

// Decides the final campaign status from the delivery rows:
//   pending retry/queue            -> sending
//   rehearsal rows only            -> draft  (a dry-run never marks a send)
//   no recipients at all           -> empty
//   accepted by provider, no fails -> sent
//   accepted + failures/skips      -> partial
//   accepted none, some failed     -> failed
//   every recipient skipped        -> skipped
// paused/cancelled are never overwritten.
export function classifyCampaignOutcome({ accepted, failed, skipped, pending, dry, real }) {
  if (pending > 0) return "sending";
  if (real === 0 && dry > 0) return "draft";
  if (real === 0) return "empty";
  if (accepted > 0) return (failed > 0 || skipped > 0) ? "partial" : "sent";
  if (failed > 0) return "failed";
  return "skipped";
}

export async function settleCampaignStatus(env, campaignId, now = new Date()) {
  const current = await env.DB.prepare("SELECT status FROM newsletter_campaigns WHERE id = ? LIMIT 1").bind(campaignId).first();
  if (!current) return null;
  if (!["sending", "scheduled"].includes(current.status)) return current.status;

  const pending = await remainingQueued(env, campaignId);
  const counts = await env.DB.prepare(
    "SELECT " +
    "SUM(CASE WHEN status = 'dry_run' THEN 1 ELSE 0 END) AS dry, " +
    "SUM(CASE WHEN status IN ('sent', 'bounced', 'complained') THEN 1 ELSE 0 END) AS accepted, " +
    "SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed, " +
    "SUM(CASE WHEN status = 'skipped' THEN 1 ELSE 0 END) AS skipped, " +
    "SUM(CASE WHEN status IN ('sent', 'bounced', 'complained', 'failed', 'skipped') THEN 1 ELSE 0 END) AS real " +
    "FROM newsletter_deliveries WHERE campaign_id = ?"
  ).bind(campaignId).first();

  const outcome = classifyCampaignOutcome({
    pending,
    dry: Number(counts?.dry || 0),
    accepted: Number(counts?.accepted || 0),
    failed: Number(counts?.failed || 0),
    skipped: Number(counts?.skipped || 0),
    real: Number(counts?.real || 0)
  });

  const stamp = now.toISOString();
  if (outcome === "draft") {
    await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'draft', updated_at = ? WHERE id = ? AND status = 'sending'").bind(stamp, campaignId).run();
    return "draft";
  }
  if (outcome === "sending") {
    await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'sending', updated_at = ? WHERE id = ? AND status IN ('sending', 'scheduled')").bind(stamp, campaignId).run();
    return "sending";
  }
  await env.DB.prepare(
    "UPDATE newsletter_campaigns SET status = ?, sent_at = CASE WHEN ? IN ('sent', 'partial') THEN COALESCE(sent_at, ?) ELSE sent_at END, updated_at = ? WHERE id = ? AND status IN ('sending', 'scheduled')"
  ).bind(outcome, outcome, stamp, stamp, campaignId).run();
  return outcome;
}

// Sends at most `limit` deliveries for a campaign. In dry-run, or while sending
// is locked, nothing leaves the server: queued rows become dry_run so the
// operator can inspect the audience and the provider is never called.
export async function processCampaignBatch(env, campaign, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const limit = Math.max(1, Math.min(Number(options.limit) || 20, 50));
  const dryRun = newsletterDryRun(env) || !newsletterSendEnabled(env);
  const budget = await resolveSendBudget(env, { now, dailyQuota: options.dailyQuota });
  const claimId = options.claimId || crypto.randomUUID();
  const leaseMs = Math.max(1000, Number(options.leaseSeconds || CLAIM_LEASE_SECONDS) * 1000);
  const random = options.random || Math.random;

  // Fail closed before any row is claimed or any provider request is made.
  if (!budget.ok) {
    return {
      processed: 0,
      sent: 0,
      failed: 0,
      skipped: 0,
      paused: false,
      dryRun,
      remaining: await remainingQueued(env, campaign.id),
      quotaReached: false,
      blocked: "invalid_quota",
      error: budget.error
    };
  }

  await recoverExpiredLeases(env, campaign.id, now);

  const candidates = await env.DB.prepare(
    "SELECT id, subscriber_id, email, attempts FROM newsletter_deliveries WHERE campaign_id = ? " +
    "AND (status = 'queued' OR (status = 'failed' AND permanent_failure = 0 AND attempts < ?)) " +
    "AND (next_attempt_at IS NULL OR next_attempt_at <= ?) ORDER BY created_at LIMIT ?"
  ).bind(campaign.id, MAX_SEND_ATTEMPTS, now.toISOString(), limit).all();
  const rows = candidates.results || [];

  if (dryRun) {
    let marked = 0;
    for (const row of rows) {
      const result = await env.DB.prepare(
        "UPDATE newsletter_deliveries SET status = 'dry_run', updated_at = ? WHERE id = ? AND status IN ('queued', 'failed')"
      ).bind(now.toISOString(), row.id).run();
      if (Number(result?.meta?.changes || 0) === 1) marked += 1;
    }
    return { processed: marked, sent: 0, failed: 0, skipped: 0, dryRun: true, remaining: await remainingQueued(env, campaign.id), locked: !newsletterSendEnabled(env), blocked: null };
  }

  // Recomputed from a fresh snapshot before every delivery so transactional
  // email sent while the batch is running immediately reduces the allowance.
  const allowedWith = (snapshot) => Math.max(0, budget.sharedCap - budget.transactionalReserve - snapshot.transactionalUsed);
  let sent = 0;
  let failed = 0;
  let skipped = 0;
  let paused = false;
  let quotaReached = false;

  for (const row of rows) {
    // Re-read the campaign before every send so pause/cancel always wins.
    const current = await env.DB.prepare("SELECT status FROM newsletter_campaigns WHERE id = ? LIMIT 1").bind(campaign.id).first();
    if (!current || current.status !== "sending") { paused = true; break; }

    const beforeClaim = await sharedQuotaSnapshot(env, now);
    if (beforeClaim.reserved >= allowedWith(beforeClaim)) { quotaReached = true; break; }

    if (!(await claimDelivery(env, row, campaignIdOf(campaign), claimId, now, leaseMs))) {
      // Either another worker owns the row, or the campaign stopped being
      // "sending" at the exact moment of the claim. Only the latter ends the
      // batch; in the former case the loop simply moves on.
      const state = await env.DB.prepare("SELECT status FROM newsletter_campaigns WHERE id = ? LIMIT 1").bind(campaign.id).first();
      if (!state || state.status !== "sending") { paused = true; break; }
      continue;
    }

    const afterClaim = await sharedQuotaSnapshot(env, now);
    if (afterClaim.reserved > allowedWith(afterClaim)) {
      await releaseClaim(env, row.id, claimId, now);
      quotaReached = true;
      break;
    }

    const deliverable = await subscriberDeliverable(env, row.subscriber_id);
    if (!deliverable.ok) {
      await env.DB.prepare(
        "UPDATE newsletter_deliveries SET status = 'skipped', last_error = ?, claim_id = NULL, claimed_at = NULL, lease_expires_at = NULL, updated_at = ? WHERE id = ? AND claim_id = ?"
      ).bind(deliverable.reason, now.toISOString(), row.id, claimId).run();
      await recordEvent(env, { campaignId: campaign.id, deliveryId: row.id, subscriberId: row.subscriber_id, type: "skipped", detail: { reason: deliverable.reason } });
      skipped += 1;
      continue;
    }

    // A segment change after enqueue (for example after a dry-run) must not
    // send to someone who no longer matches the audience definition.
    if (!(await isSegmentMember(env, row.subscriber_id, campaign.segment, now))) {
      await env.DB.prepare(
        "UPDATE newsletter_deliveries SET status = 'skipped', last_error = 'segment_changed', claim_id = NULL, claimed_at = NULL, lease_expires_at = NULL, updated_at = ? WHERE id = ? AND claim_id = ?"
      ).bind(now.toISOString(), row.id, claimId).run();
      await recordEvent(env, { campaignId: campaign.id, deliveryId: row.id, subscriberId: row.subscriber_id, type: "skipped", detail: { reason: "segment_changed" } });
      skipped += 1;
      continue;
    }

    const message = renderCampaignEmail(env, campaign, {
      name: await displayNameFor(env, row.subscriber_id),
      unsubscribeUrl: await preferencesUrl(env, row.subscriber_id, row.id),
      deliveryId: row.id,
      clickToken: await createClickToken(row.id, env),
      oneClickUrl: await oneClickUnsubscribeUrl(env, row.subscriber_id, row.id)
    });

    try {
      const timeout = options.timeoutMs ? AbortSignal.timeout(options.timeoutMs) : AbortSignal.timeout(10000);
      const providerMessageId = await deliverViaProvider(env, deliverable.email, message, row.id, timeout);
      await env.DB.prepare(
        "UPDATE newsletter_deliveries SET status = 'sent', provider_message_id = ?, attempts = attempts + 1, sent_at = ?, claim_id = NULL, claimed_at = NULL, lease_expires_at = NULL, permanent_failure = 0, last_error = NULL, updated_at = ? WHERE id = ? AND claim_id = ?"
      ).bind(providerMessageId, now.toISOString(), now.toISOString(), row.id, claimId).run();
      sent += 1;
    } catch (error) {
      const attempts = Number(row.attempts || 0) + 1;
      const retryable = error instanceof ProviderError ? error.retryable : false;
      const willRetry = retryable && attempts < MAX_SEND_ATTEMPTS;
      const delay = error instanceof ProviderError && error.retryAfterSeconds > 0
        ? error.retryAfterSeconds
        : backoffSeconds(attempts, { random });
      const nextAttemptAt = willRetry ? new Date(now.getTime() + delay * 1000).toISOString() : null;
      await env.DB.prepare(
        "UPDATE newsletter_deliveries SET status = 'failed', attempts = ?, permanent_failure = ?, last_error = ?, next_attempt_at = ?, claim_id = NULL, claimed_at = NULL, lease_expires_at = NULL, updated_at = ? WHERE id = ? AND claim_id = ?"
      ).bind(attempts, willRetry || retryable ? 0 : 1, (error instanceof Error ? error.message : "send_failed").slice(0, 200), nextAttemptAt, now.toISOString(), row.id, claimId).run();
      failed += 1;
    }
  }

  return {
    processed: sent + failed + skipped,
    sent,
    failed,
    skipped,
    paused,
    dryRun: false,
    remaining: await remainingQueued(env, campaign.id),
    quotaReached,
    blocked: null
  };
}

export async function recordEvent(env, { campaignId, deliveryId, subscriberId, type, detail, providerEventId }) {
  const id = crypto.randomUUID();
  const result = await env.DB.prepare(
    "INSERT OR IGNORE INTO newsletter_events (id, campaign_id, delivery_id, subscriber_id, event_type, provider_event_id, detail_json) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(id, campaignId || null, deliveryId || null, subscriberId || null, type, providerEventId || null, JSON.stringify(detail || {})).run();
  return Number(result?.meta?.changes || 0) > 0;
}

export function campaignPublicRow(row, extra = {}) {
  return {
    id: row.id,
    name: row.name,
    template: row.template,
    subject: row.subject,
    preheader: row.preheader,
    segment: row.segment,
    status: row.status,
    scheduled_at: row.scheduled_at,
    sent_at: row.sent_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
    ...extra
  };
}
