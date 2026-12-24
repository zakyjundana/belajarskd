import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";

globalThis.crypto ??= webcrypto;

import { createLocalD1, insertUser } from "./d1-shim.mjs";
import { createSessionCookie } from "../functions/_lib/auth.js";
import {
  addSuppression,
  activatePendingSubscription,
  audienceStats,
  CAMPAIGN_TEMPLATES,
  canDeliverEmail,
  createUnsubscribeToken,
  enqueueDeliveries,
  newsletterDryRun,
  newsletterSendEnabled,
  segmentCounts,
  subscribeUser,
  unsubscribe,
  verifyUnsubscribeToken
} from "../functions/_lib/newsletter.js";
import { renderTemplate, SHARE_MESSAGE, whatsappShareUrl } from "../functions/_lib/newsletter-templates.js";
import { onRequestPost as register } from "../functions/api/auth/register.js";
import { onRequestGet as statusGet } from "../functions/api/newsletter/status.js";
import { onRequestPost as consentPost } from "../functions/api/newsletter/consent.js";
import { onRequestGet as preferencesGet, onRequestPost as preferencesPost } from "../functions/api/newsletter/preferences.js";
import { onRequestPost as oneClickUnsubscribe } from "../functions/api/newsletter/unsubscribe.js";
import { onRequestGet as clickRedirect } from "../functions/api/newsletter/click.js";
import { onRequestPost as resendWebhook } from "../functions/api/webhooks/resend.js";
import { onRequestGet as adminOverview } from "../functions/api/admin/newsletter/overview.js";
import {
  onRequestGet as campaignList,
  onRequestPost as campaignCreate
} from "../functions/api/admin/newsletter/campaigns/index.js";
import {
  onRequestDelete as campaignDelete,
  onRequestGet as campaignGet,
  onRequestPatch as campaignPatch
} from "../functions/api/admin/newsletter/campaigns/[id].js";
import { onRequestPost as campaignPreview } from "../functions/api/admin/newsletter/preview.js";
import { onRequestPost as campaignSend } from "../functions/api/admin/newsletter/send.js";
import { onRequestPost as schedulerTick } from "../functions/api/newsletter/scheduler/tick.js";

const ORIGIN = "https://belajarskd.pages.dev";
const SESSION_SECRET = "newsletter-test-session-secret-".repeat(2);

function baseEnv(db, overrides = {}) {
  return {
    DB: db,
    SESSION_SECRET,
    NEWSLETTER_TOKEN_SECRET: "newsletter-token-secret-for-tests",
    NEWSLETTER_ENABLED: "true",
    NEWSLETTER_SEND_ENABLED: "false",
    NEWSLETTER_DRY_RUN: "true",
    NEWSLETTER_ADMIN_USER_IDS: "admin-1",
    PUBLIC_APP_URL: ORIGIN,
    RESEND_WEBHOOK_SECRET: "whsec_" + Buffer.from("resend-webhook-secret-for-tests").toString("base64"),
    ...overrides
  };
}

function jsonRequest(path, { method = "POST", body, cookie, origin = ORIGIN } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (origin) headers.Origin = origin;
  if (cookie) headers.Cookie = cookie;
  return new Request(ORIGIN + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
}

async function adminEnv(db, overrides = {}) {
  const env = baseEnv(db, overrides);
  const cookie = await createSessionCookie("admin-1", env);
  return { env, cookie };
}

let fixtureCounter = 0;

async function makeSubscriber(db, env, { email, userId = null, source = "account_settings", request } = {}) {
  let ownerId = userId;
  if (!ownerId) {
    fixtureCounter += 1;
    ownerId = "fixture-user-" + fixtureCounter;
    insertUser(db.db, { id: ownerId, email, verified: true });
  }
  const result = await subscribeUser(env, { userId: ownerId, email, source, request });
  assert.equal(result.ok, true);
  return { subscriberId: result.subscriberId, userId: ownerId };
}

function withBlockedFetch(t) {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (...args) => {
    calls.push(args);
    throw new Error("network disabled in tests");
  };
  t.after(() => { globalThis.fetch = original; });
  return calls;
}

test("0010 newsletter migration creates all tables, the audience view and leaves every account unsubscribed", () => {
  const db = createLocalD1();
  const names = db.db.prepare("SELECT name, type FROM sqlite_master").all().map((row) => row.name);
  for (const table of [
    "newsletter_subscribers", "newsletter_campaigns", "newsletter_deliveries",
    "newsletter_events", "newsletter_suppressions", "newsletter_consent_logs", "newsletter_audience"
  ]) {
    assert.ok(names.includes(table), table + " should exist");
  }
  insertUser(db.db, { id: "u1", email: "existing@example.invalid" });
  const subscribers = db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_subscribers").get();
  assert.equal(Number(subscribers.total), 0, "existing users must not be auto-subscribed");
});

test("registration consent is pending until the email is verified", async (t) => {
  const calls = withBlockedFetch(t);
  const db = createLocalD1();
  const env = baseEnv(db, {
    PASSWORD_PEPPER: "pepper-for-newsletter-tests-0123456789",
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>"
  });

  await register({ request: jsonRequest("/api/auth/register", { body: {
    email: "tanpa@example.invalid", password: "correct horse battery staple", display_name: "Tanpa"
  } }), env });

  const withoutConsent = db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_subscribers").get();
  assert.equal(Number(withoutConsent.total), 0, "no checkbox means no subscription");

  await register({ request: jsonRequest("/api/auth/register", { body: {
    email: "dengan@example.invalid", password: "correct horse battery staple", display_name: "Dengan",
    newsletter_consent: true
  } }), env });

  const pending = db.db.prepare("SELECT email, status, consent_source, user_id FROM newsletter_subscribers").all();
  assert.equal(pending.length, 1);
  assert.equal(pending[0].email, "dengan@example.invalid");
  assert.equal(pending[0].consent_source, "registration");
  assert.equal(pending[0].status, "pending", "consent starts pending until verification");

  const logs = db.db.prepare("SELECT action, source FROM newsletter_consent_logs").all();
  assert.deepEqual(logs.map((row) => row.action), ["pending"]);
  assert.equal(logs[0].source, "registration");

  // Still pending: nothing enters the audience view or a campaign queue.
  const counts = await segmentCounts(env);
  assert.equal(counts.all_subscribed, 0);
  assert.ok(!calls.some(([url]) => String(url) !== "https://api.resend.com/emails"), "only the transactional verification call was attempted, and it was blocked by the stub");

  // Verifying the email activates the pending consent.
  db.db.prepare("UPDATE users SET email_verified_at = ? WHERE email = ?").run(new Date().toISOString(), "dengan@example.invalid");
  const activated = await activatePendingSubscription(env, pending[0].user_id);
  assert.equal(activated, true);
  const row = db.db.prepare("SELECT status FROM newsletter_subscribers WHERE email = 'dengan@example.invalid'").get();
  assert.equal(row.status, "subscribed");
  assert.equal((await segmentCounts(env)).all_subscribed, 1);
  const verifiedLog = db.db.prepare("SELECT action, source FROM newsletter_consent_logs ORDER BY created_at").all();
  assert.equal(verifiedLog.at(-1).source, "registration_verified");
});

test("re-registering an existing unverified account cannot change its consent", async (t) => {
  withBlockedFetch(t);
  const db = createLocalD1();
  const env = baseEnv(db, {
    PASSWORD_PEPPER: "pepper-for-newsletter-tests-0123456789",
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>"
  });

  insertUser(db.db, { id: "lama", email: "lama@example.invalid", verified: false });
  await makeSubscriber(db, env, { email: "lama@example.invalid", userId: "lama" });
  db.db.prepare("UPDATE newsletter_subscribers SET status = 'unsubscribed' WHERE email = 'lama@example.invalid'").run();

  await register({ request: jsonRequest("/api/auth/register", { body: {
    email: "lama@example.invalid", password: "correct horse battery staple",
    newsletter_consent: true
  } }), env });

  const row = db.db.prepare("SELECT status FROM newsletter_subscribers WHERE email = 'lama@example.invalid'").get();
  assert.equal(row.status, "unsubscribed", "an existing account's opt-out must survive a re-registration attempt");
});

test("account settings can opt in and opt out, and status reflects the choice", async (t) => {
  withBlockedFetch(t);
  const db = createLocalD1();
  insertUser(db.db, { id: "user-1", email: "peserta@example.invalid", displayName: "Peserta Satu" });
  const env = baseEnv(db);
  const cookie = await createSessionCookie("user-1", env);

  const initial = await (await statusGet({ request: jsonRequest("/api/newsletter/status", { method: "GET", cookie }), env })).json();
  assert.equal(initial.available, true);
  assert.equal(initial.subscribed, false);

  const optIn = await (await consentPost({ request: jsonRequest("/api/newsletter/consent", { body: { subscribed: true }, cookie }), env })).json();
  assert.equal(optIn.ok, true);
  assert.equal(optIn.subscribed, true);

  const afterIn = await (await statusGet({ request: jsonRequest("/api/newsletter/status", { method: "GET", cookie }), env })).json();
  assert.equal(afterIn.subscribed, true);
  assert.ok(afterIn.email_masked.includes("•••"), "email is masked in the response");

  await consentPost({ request: jsonRequest("/api/newsletter/consent", { body: { subscribed: false }, cookie }), env });
  const afterOut = await (await statusGet({ request: jsonRequest("/api/newsletter/status", { method: "GET", cookie }), env })).json();
  assert.equal(afterOut.subscribed, false);

  const log = db.db.prepare("SELECT action, source FROM newsletter_consent_logs ORDER BY created_at").all();
  assert.deepEqual(log.map((row) => row.action), ["subscribed", "unsubscribed"]);
  assert.ok(log.every((row) => row.source === "account_settings"));
});

test("consent endpoint requires same origin and a session", async () => {
  const db = createLocalD1();
  const env = baseEnv(db);
  const badOrigin = await consentPost({ request: jsonRequest("/api/newsletter/consent", { body: { subscribed: true }, origin: "https://evil.example" }), env });
  assert.equal(badOrigin.status, 403);
  const anonymous = await consentPost({ request: jsonRequest("/api/newsletter/consent", { body: { subscribed: true } }), env });
  assert.equal(anonymous.status, 401);
});

test("unsubscribe token is signed, unguessable and survives round trips", async () => {
  const db = createLocalD1();
  const env = baseEnv(db);
  const token = await createUnsubscribeToken("subscriber-1", env);
  assert.deepEqual(await verifyUnsubscribeToken(token, env), { subscriberId: "subscriber-1", deliveryId: null });
  assert.equal(await verifyUnsubscribeToken(token.slice(0, -2) + "aa", env), null);
  assert.equal(await verifyUnsubscribeToken("not-a-token", env), null);
  assert.ok(!token.includes("@"));

  // New tokens carry the delivery id and are tamper evident.
  const scoped = await createUnsubscribeToken("subscriber-1", env, "delivery-9");
  assert.deepEqual(await verifyUnsubscribeToken(scoped, env), { subscriberId: "subscriber-1", deliveryId: "delivery-9" });
  const swapped = scoped.split(".");
  swapped[1] = (await createUnsubscribeToken("subscriber-1", env, "delivery-10")).split(".")[1];
  assert.equal(await verifyUnsubscribeToken(swapped.join("."), env), null, "signature binds delivery id");

  // A token signed with a different secret must be rejected.
  const other = baseEnv(db, { NEWSLETTER_TOKEN_SECRET: "another-secret" });
  assert.equal(await verifyUnsubscribeToken(token, other), null);
});

test("preferences link and RFC 8058 one-click unsubscribe work without login", async (t) => {
  withBlockedFetch(t);
  const db = createLocalD1();
  const env = baseEnv(db);
  insertUser(db.db, { id: "user-2", email: "tautan@example.invalid" });
  const { subscriberId } = await makeSubscriber(db, env, { email: "tautan@example.invalid", userId: "user-2" });
  const token = await createUnsubscribeToken(subscriberId, env);

  const view = await preferencesGet({ request: jsonRequest("/api/newsletter/preferences?token=" + encodeURIComponent(token), { method: "GET" }), env });
  assert.equal(view.status, 200);
  assert.equal((await view.json()).subscribed, true);

  const invalid = await preferencesGet({ request: jsonRequest("/api/newsletter/preferences?token=bogus.token", { method: "GET" }), env });
  assert.equal(invalid.status, 404);

  const oneClick = await oneClickUnsubscribe({
    request: new Request(ORIGIN + "/api/newsletter/unsubscribe?token=" + encodeURIComponent(token), {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "List-Unsubscribe=One-Click"
    }),
    env
  });
  assert.equal(oneClick.status, 200);

  const row = db.db.prepare("SELECT status, unsubscribed_at FROM newsletter_subscribers WHERE id = ?").get(subscriberId);
  assert.equal(row.status, "unsubscribed");
  assert.ok(row.unsubscribed_at);

  // Clicking one-click twice is harmless and stays unsubscribed.
  const again = await oneClickUnsubscribe({
    request: new Request(ORIGIN + "/api/newsletter/unsubscribe?token=" + encodeURIComponent(token), { method: "POST" }),
    env
  });
  assert.equal(again.status, 200);

  const log = db.db.prepare("SELECT action, source FROM newsletter_consent_logs WHERE action = 'unsubscribed'").all();
  assert.ok(log.length >= 1);
  assert.ok(log.every((entry) => entry.source === "one_click"));
});

test("suppressed addresses cannot be subscribed again and are skipped on enqueue", async (t) => {
  withBlockedFetch(t);
  const db = createLocalD1();
  const env = baseEnv(db);
  insertUser(db.db, { id: "user-3", email: "bounce@example.invalid" });
  await makeSubscriber(db, env, { email: "bounce@example.invalid", userId: "user-3" });
  await addSuppression(env, "bounce@example.invalid", "bounce", "hard bounce");

  const attempt = await subscribeUser(env, { userId: "user-3", email: "bounce@example.invalid", source: "account_settings" });
  assert.equal(attempt.ok, false);
  assert.equal(attempt.code, "SUPPRESSED");

  const campaign = { id: "camp-suppress", segment: "all_subscribed" };
  db.db.prepare("INSERT INTO newsletter_campaigns (id, name, template, subject, segment, status) VALUES (?, ?, 'welcome', 'Subjek', 'all_subscribed', 'draft')")
    .run(campaign.id, "Suppression test");
  await makeSubscriber(db, env, { email: "normal@example.invalid", userId: null });
  const enqueued = await enqueueDeliveries(env, campaign, new Date());
  assert.equal(enqueued, 1, "only the non-suppressed subscriber is queued");
});

test("segments separate known activity from unknown activity", async () => {
  const db = createLocalD1();
  const env = baseEnv(db);
  insertUser(db.db, { id: "u-active", email: "active@example.invalid" });
  insertUser(db.db, { id: "u-stale", email: "stale@example.invalid" });
  insertUser(db.db, { id: "u-new", email: "new@example.invalid" });

  const now = new Date();
  const recent = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString();
  const old = new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000).toISOString();

  db.db.prepare("INSERT INTO user_learning_progress (user_id, revision, progress_json, updated_at) VALUES (?, 1, '{}', ?)").run("u-active", recent);
  db.db.prepare("INSERT INTO user_learning_progress (user_id, revision, progress_json, updated_at) VALUES (?, 1, '{}', ?)").run("u-stale", old);
  db.db.prepare("UPDATE users SET created_at = ? WHERE id = 'u-new'").run(now.toISOString());
  db.db.prepare("UPDATE users SET created_at = ? WHERE id IN ('u-active', 'u-stale')").run(old);

  db.db.prepare("INSERT INTO skd_attempts (id, user_id, packet, started, finished) VALUES (?, ?, 1, ?, ?)").run("a1", "u-active", 1, recent);
  db.db.prepare("INSERT INTO skd_attempts (id, user_id, packet, started, finished) VALUES (?, ?, 1, ?, ?)").run("a2", "u-stale", 1, old);

  for (const [id, email] of [["u-active", "active@example.invalid"], ["u-stale", "stale@example.invalid"], ["u-new", "new@example.invalid"]]) {
    await makeSubscriber(db, env, { email, userId: id });
  }

  const counts = await segmentCounts(env, now);
  assert.equal(counts.all_subscribed, 3);
  assert.equal(counts.active_7d, 1);
  assert.equal(counts.inactive_7d, 1);
  assert.equal(counts.inactive_30d, 1);
  assert.equal(counts.new_users, 1);
  assert.equal(counts.completed_tryout, 2);
  assert.equal(counts.never_completed_tryout, 1);

  // u-new has no recorded activity yet, so it lands in the unknown bucket.
  assert.equal(counts.unknown_activity, 1);

  // A subscriber row without a verified account never reaches the audience.
  db.db.prepare("INSERT INTO newsletter_subscribers (id, email, consent_source, consent_policy_version) VALUES ('orphan', 'orphan@example.invalid', 'test', 'v1')").run();
  const withOrphan = await segmentCounts(env, now);
  assert.equal(withOrphan.unknown_activity, 1);
  assert.equal(withOrphan.all_subscribed, 3, "orphan rows without a verified account are excluded");
  assert.equal(withOrphan.active_7d, 1, "unknown activity is excluded from active");
});

test("admin endpoints reject anonymous and non-admin sessions and allow the allowlisted admin", async () => {
  const db = createLocalD1();
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  insertUser(db.db, { id: "user-9", email: "biasa@example.invalid" });
  const env = baseEnv(db);

  const anonymous = await adminOverview({ request: jsonRequest("/api/admin/newsletter/overview", { method: "GET" }), env });
  assert.equal(anonymous.status, 401);

  const userCookie = await createSessionCookie("user-9", env);
  const forbidden = await adminOverview({ request: jsonRequest("/api/admin/newsletter/overview", { method: "GET", cookie: userCookie }), env });
  assert.equal(forbidden.status, 403);

  const adminCookie = await createSessionCookie("admin-1", env);
  const allowed = await adminOverview({ request: jsonRequest("/api/admin/newsletter/overview", { method: "GET", cookie: adminCookie }), env });
  assert.equal(allowed.status, 200);
  const body = await allowed.json();
  assert.equal(body.config.sendEnabled, false);
  assert.equal(body.config.dryRun, true);

  const writeWithoutOrigin = await campaignCreate({
    request: new Request(ORIGIN + "/api/admin/newsletter/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ name: "T", template: "welcome", subject: "S", segment: "all_subscribed" })
    }),
    env
  });
  assert.equal(writeWithoutOrigin.status, 403, "admin writes require the site origin");
});

test("campaign validation, lifecycle, duplicate and delete", async () => {
  const db = createLocalD1();
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const { env, cookie } = await adminEnv(db);

  const invalid = await campaignCreate({ request: jsonRequest("/api/admin/newsletter/campaigns", { cookie, body: { name: "X", template: "nope", subject: "S", segment: "all_subscribed" } }), env });
  assert.equal(invalid.status, 400);

  const created = await campaignCreate({ request: jsonRequest("/api/admin/newsletter/campaigns", {
    cookie, body: { name: "Kampanye Uji", template: "campaign_one", subject: "Sudah Sejauh Mana Persiapan CPNS Kamu? 🎯", preheader: "Yuk lanjut", segment: "all_subscribed" }
  }), env });
  assert.equal(created.status, 201);
  const { campaign } = await created.json();
  assert.equal(campaign.status, "draft");

  const patched = await campaignPatch({ request: jsonRequest("/api/admin/newsletter/campaigns/" + campaign.id, { method: "PATCH", cookie, body: { subject: "Subjek baru" } }), env, params: { id: campaign.id } });
  assert.equal(patched.status, 200);
  assert.equal((await patched.json()).campaign.subject, "Subjek baru");

  const past = await campaignPatch({ request: jsonRequest("/api/admin/newsletter/campaigns/" + campaign.id, { method: "PATCH", cookie, body: { action: "schedule", scheduled_at: "2020-01-01T00:00:00.000Z" } }), env, params: { id: campaign.id } });
  assert.equal(past.status, 400);

  const future = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const scheduled = await campaignPatch({ request: jsonRequest("/api/admin/newsletter/campaigns/" + campaign.id, { method: "PATCH", cookie, body: { action: "schedule", scheduled_at: future } }), env, params: { id: campaign.id } });
  assert.equal((await scheduled.json()).status, "scheduled");

  const duplicate = await campaignPatch({ request: jsonRequest("/api/admin/newsletter/campaigns/" + campaign.id, { method: "PATCH", cookie, body: { action: "duplicate" } }), env, params: { id: campaign.id } });
  assert.equal(duplicate.status, 201);
  const duplicateId = (await duplicate.json()).id;
  assert.notEqual(duplicateId, campaign.id);

  const list = await campaignList({ request: jsonRequest("/api/admin/newsletter/campaigns", { method: "GET", cookie }), env });
  assert.equal((await list.json()).campaigns.length, 2);

  const fetched = await campaignGet({ request: jsonRequest("/api/admin/newsletter/campaigns/" + duplicateId, { method: "GET", cookie }), env, params: { id: duplicateId } });
  assert.equal((await fetched.json()).campaign.status, "draft");

  const removed = await campaignDelete({ request: jsonRequest("/api/admin/newsletter/campaigns/" + duplicateId, { method: "DELETE", cookie }), env, params: { id: duplicateId } });
  assert.equal(removed.status, 200);
  const sentCannotDelete = await campaignDelete({ request: jsonRequest("/api/admin/newsletter/campaigns/" + campaign.id, { method: "DELETE", cookie }), env, params: { id: campaign.id } });
  assert.equal(sentCannotDelete.status, 409);
});

test("enqueue is idempotent: running it twice never duplicates deliveries", async () => {
  const db = createLocalD1();
  const env = baseEnv(db);
  for (let index = 0; index < 3; index += 1) {
    await makeSubscriber(db, env, { email: "p" + index + "@example.invalid" });
  }
  const campaign = { id: "camp-idem", segment: "all_subscribed" };
  db.db.prepare("INSERT INTO newsletter_campaigns (id, name, template, subject, segment, status) VALUES (?, 'Idem', 'welcome', 'S', 'all_subscribed', 'draft')").run(campaign.id);

  assert.equal(await enqueueDeliveries(env, campaign, new Date()), 3);
  assert.equal(await enqueueDeliveries(env, campaign, new Date()), 0);

  const rows = db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_deliveries WHERE campaign_id = ?").get(campaign.id);
  assert.equal(Number(rows.total), 3);
  assert.throws(() => {
    db.db.prepare("INSERT INTO newsletter_deliveries (id, campaign_id, subscriber_id, email) VALUES ('dup', ?, (SELECT id FROM newsletter_subscribers LIMIT 1), 'x@example.invalid')").run(campaign.id);
  }, /UNIQUE/);
});

test("dry-run and locked sending never call the provider", async (t) => {
  const calls = withBlockedFetch(t);
  const db = createLocalD1();
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const { env, cookie } = await adminEnv(db, { RESEND_API_KEY: "re_test_key", EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>" });

  assert.equal(newsletterSendEnabled(env), false);
  assert.equal(newsletterDryRun(env), true);
  assert.equal(canDeliverEmail(env), false);

  for (let index = 0; index < 2; index += 1) await makeSubscriber(db, env, { email: "dry" + index + "@example.invalid" });
  db.db.prepare("INSERT INTO newsletter_campaigns (id, name, template, subject, segment, status) VALUES ('c-dry', 'Dry', 'welcome', 'Subjek', 'all_subscribed', 'draft')").run();

  const response = await campaignSend({ request: jsonRequest("/api/admin/newsletter/send", { cookie, body: { campaign_id: "c-dry", limit: 10 } }), env });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.dryRun, true);
  assert.equal(body.locked, true);
  assert.equal(body.simulated, 2);
  assert.equal(body.status, "draft", "dry-run returns the campaign to draft");
  assert.equal(calls.length, 0, "provider was never contacted");

  const deliveries = db.db.prepare("SELECT status FROM newsletter_deliveries WHERE campaign_id = 'c-dry'").all();
  assert.deepEqual(deliveries.map((row) => row.status), ["dry_run", "dry_run"]);
});

test("send lock also holds when only one flag is missing", async (t) => {
  const calls = withBlockedFetch(t);
  const db = createLocalD1();
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });

  for (const overrides of [
    { NEWSLETTER_ENABLED: "false", NEWSLETTER_SEND_ENABLED: "true", NEWSLETTER_DRY_RUN: "false" },
    { NEWSLETTER_SEND_ENABLED: "false", NEWSLETTER_DRY_RUN: "false" },
    { NEWSLETTER_SEND_ENABLED: "true" /* dry run still true by default */ }
  ]) {
    const env = baseEnv(db, { RESEND_API_KEY: "re_test_key", EMAIL_FROM: "x <x@example.invalid>", ...overrides });
    assert.equal(canDeliverEmail(env), false, JSON.stringify(overrides));
  }

  const { env, cookie } = await adminEnv(db, {
    NEWSLETTER_SEND_ENABLED: "false",
    NEWSLETTER_DRY_RUN: "false",
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>"
  });
  await makeSubscriber(db, env, { email: "locked@example.invalid" });
  db.db.prepare("INSERT INTO newsletter_campaigns (id, name, template, subject, segment, status) VALUES ('c-locked', 'Locked', 'welcome', 'Subjek', 'all_subscribed', 'draft')").run();

  const response = await campaignSend({ request: jsonRequest("/api/admin/newsletter/send", { cookie, body: { campaign_id: "c-locked" } }), env });
  const body = await response.json();
  assert.equal(body.dryRun, true);
  assert.equal(calls.length, 0);
});

test("explicit real send uses the provider stub, re-checks consent and adds one-click headers", async (t) => {
  const sent = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    sent.push({ url, options, body: JSON.parse(options.body) });
    return new Response(JSON.stringify({ id: "provider-msg-" + sent.length }), { status: 200, headers: { "content-type": "application/json" } });
  };
  t.after(() => { globalThis.fetch = original; });

  const db = createLocalD1();
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  insertUser(db.db, { id: "reader", email: "pembaca@example.invalid", displayName: "Aulia Peserta" });
  const { env, cookie } = await adminEnv(db, {
    NEWSLETTER_ENABLED: "true",
    NEWSLETTER_SEND_ENABLED: "true",
    NEWSLETTER_DRY_RUN: "false",
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>"
  });
  assert.equal(canDeliverEmail(env), true);

  await makeSubscriber(db, env, { email: "pembaca@example.invalid", userId: "reader" });
  await makeSubscriber(db, env, { email: "berhenti@example.invalid" });
  db.db.prepare("UPDATE newsletter_subscribers SET status = 'unsubscribed' WHERE email = 'berhenti@example.invalid'").run();
  db.db.prepare("INSERT INTO newsletter_campaigns (id, name, template, subject, segment, status) VALUES ('c-real', 'Real', 'campaign_one', 'Subjek nyata', 'all_subscribed', 'draft')").run();

  // Rehearse first with the environment still locked, then enable real sending.
  const { env: lockedEnv } = await adminEnv(db, { NEWSLETTER_SEND_ENABLED: "false", NEWSLETTER_DRY_RUN: "true", RESEND_API_KEY: "re_test_key", EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>" });
  const dry = await campaignSend({ request: jsonRequest("/api/admin/newsletter/send", { cookie, body: { campaign_id: "c-real" } }), env: lockedEnv });
  assert.equal(dry.status, 200);
  assert.equal((await dry.json()).dryRun, true);
  assert.equal(sent.length, 0);

  const response = await campaignSend({ request: jsonRequest("/api/admin/newsletter/send", { cookie, body: { campaign_id: "c-real", limit: 10 } }), env });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.dryRun, false);
  assert.equal(body.sent, 1);
  assert.equal(body.status, "sent");
  assert.equal(sent.length, 1);

  const email = sent[0].body;
  assert.deepEqual(email.to, ["pembaca@example.invalid"]);
  assert.match(email.headers["List-Unsubscribe"], /^<https:\/\/belajarskd\.pages\.dev\/api\/newsletter\/unsubscribe\?token=/);
  assert.match(email.html, /href="https:\/\/belajarskd\.pages\.dev\/newsletter\.html\?token=/, "footer link opens the preferences page");
  assert.equal(email.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
  assert.ok(email.html.includes("Halo Aulia,"), "greets by first name");
  assert.ok(!email.html.includes("pembaca@example.invalid"), "email address is not embedded in the body");
  assert.ok(![email.html, email.text].join(" ").includes("pembaca%40"), "no email in tracked URLs");

  const delivery = db.db.prepare("SELECT status, provider_message_id, sent_at FROM newsletter_deliveries WHERE campaign_id = 'c-real'").get();
  assert.equal(delivery.status, "sent");
  assert.equal(delivery.provider_message_id, "provider-msg-1");
  assert.ok(delivery.sent_at);
});

test("Resend webhook rejects bad signatures and processes bounce and complaint events idempotently", async () => {
  const db = createLocalD1();
  const env = baseEnv(db);
  await makeSubscriber(db, env, { email: "webhook@example.invalid" });
  db.db.prepare("INSERT INTO newsletter_campaigns (id, name, template, subject, segment, status) VALUES ('c-hook', 'Hook', 'welcome', 'S', 'all_subscribed', 'sent')").run();
  const deliveryId = "delivery-1";
  db.db.prepare("INSERT INTO newsletter_deliveries (id, campaign_id, subscriber_id, email, status, provider_message_id) VALUES (?, 'c-hook', (SELECT id FROM newsletter_subscribers WHERE email = 'webhook@example.invalid'), 'webhook@example.invalid', 'sent', 'msg-hook-1')").run(deliveryId);

  const secretBytes = Buffer.from("resend-webhook-secret-for-tests");
  const secret = "whsec_" + secretBytes.toString("base64");

  async function signed(payload, id = "evt-1", timestamp = Math.floor(Date.now() / 1000)) {
    const raw = JSON.stringify(payload);
    const key = await crypto.subtle.importKey("raw", secretBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(id + "." + timestamp + "." + raw));
    return new Request(ORIGIN + "/api/webhooks/resend", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "svix-id": id,
        "svix-timestamp": String(timestamp),
        "svix-signature": "v1," + Buffer.from(new Uint8Array(signature)).toString("base64")
      },
      body: raw
    });
  }

  const payload = { type: "email.bounced", data: { email_id: "msg-hook-1", to: ["webhook@example.invalid"] } };

  const unsigned = await resendWebhook({ request: new Request(ORIGIN + "/api/webhooks/resend", { method: "POST", body: JSON.stringify(payload) }), env });
  assert.equal(unsigned.status, 401);

  const otherSecret = "whsec_" + Buffer.from("completely-different-secret").toString("base64");
  const forged = await resendWebhook({ request: await signed(payload, "evt-forged"), env: { ...env, RESEND_WEBHOOK_SECRET: otherSecret } });
  assert.equal(forged.status, 401, "signature bound to the configured secret");

  const stale = await signed(payload, "evt-stale", Math.floor(Date.now() / 1000) - 600);
  assert.equal((await resendWebhook({ request: stale, env: { ...env, RESEND_WEBHOOK_SECRET: secret } })).status, 401);

  const ok = await resendWebhook({ request: await signed(payload), env: { ...env, RESEND_WEBHOOK_SECRET: secret } });
  assert.equal(ok.status, 200);

  const delivery = db.db.prepare("SELECT status FROM newsletter_deliveries WHERE id = ?").get(deliveryId);
  assert.equal(delivery.status, "bounced");
  const suppression = db.db.prepare("SELECT reason FROM newsletter_suppressions WHERE email = 'webhook@example.invalid'").get();
  assert.equal(suppression.reason, "bounce");
  const subscriber = db.db.prepare("SELECT status FROM newsletter_subscribers WHERE email = 'webhook@example.invalid'").get();
  assert.equal(subscriber.status, "unsubscribed", "bounced addresses stop receiving mail");

  // Duplicate delivery of the same event id is a no-op.
  const duplicate = await resendWebhook({ request: await signed(payload), env: { ...env, RESEND_WEBHOOK_SECRET: secret } });
  assert.equal(duplicate.status, 200);
  const events = db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_events WHERE provider_event_id = 'evt-1'").get();
  assert.equal(Number(events.total), 1, "duplicate provider event stored once");

  const complaint = await resendWebhook({
    request: await signed({ type: "email.complained", data: { email_id: "msg-hook-1", to: ["webhook@example.invalid"] } }, "evt-2"),
    env: { ...env, RESEND_WEBHOOK_SECRET: secret }
  });
  assert.equal(complaint.status, 200);
  const complaintSuppression = db.db.prepare("SELECT reason FROM newsletter_suppressions WHERE email = 'webhook@example.invalid'").get();
  assert.equal(complaintSuppression.reason, "complaint");
});

test("click tracking redirects only to allowlisted origins and stores no personal data in URLs", async (t) => {
  const db = createLocalD1();
  const env = baseEnv(db);
  await makeSubscriber(db, env, { email: "klik@example.invalid" });
  db.db.prepare("INSERT INTO newsletter_campaigns (id, name, template, subject, segment, status) VALUES ('c-click', 'Click', 'welcome', 'S', 'all_subscribed', 'sent')").run();
  db.db.prepare("INSERT INTO newsletter_deliveries (id, campaign_id, subscriber_id, email, status) VALUES ('d-click', 'c-click', (SELECT id FROM newsletter_subscribers WHERE email = 'klik@example.invalid'), 'klik@example.invalid', 'sent')").run();

  const { createClickToken } = await import("../functions/_lib/newsletter.js");
  const token = await createClickToken("d-click", env);
  const encode = (url) => Buffer.from(url).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const target = "https://belajarskd.pages.dev/?utm_source=newsletter&utm_medium=email";

  const response = await clickRedirect({
    request: new Request(ORIGIN + "/api/newsletter/click?d=d-click&t=" + token + "&u=" + encode(target)),
    env
  });
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), target);
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");

  const event = db.db.prepare("SELECT event_type, detail_json FROM newsletter_events WHERE delivery_id = 'd-click'").get();
  assert.equal(event.event_type, "click");
  assert.ok(!event.detail_json.includes("klik@example.invalid"));

  const hostile = await clickRedirect({
    request: new Request(ORIGIN + "/api/newsletter/click?d=d-click&t=" + token + "&u=" + encode("https://evil.example/phish")),
    env
  });
  assert.equal(hostile.status, 302);
  assert.ok(!hostile.headers.get("location").includes("evil.example"));
  assert.equal(hostile.headers.get("location"), "https://belajarskd.pages.dev/");

  await addSuppression(env, "klik@example.invalid", "manual", "test cleanup");
});

test("consent endpoint is rate limited", async () => {
  const db = createLocalD1();
  insertUser(db.db, { id: "user-rl", email: "rl@example.invalid" });
  const env = baseEnv(db);
  const cookie = await createSessionCookie("user-rl", env);

  let limited = false;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const response = await consentPost({ request: jsonRequest("/api/newsletter/consent", { body: { subscribed: true }, cookie }), env });
    if (response.status === 429) { limited = true; break; }
  }
  assert.equal(limited, true, "hammering the endpoint eventually returns 429");
});

test("preview renders with dummy data without touching the database or provider", async (t) => {
  withBlockedFetch(t);
  const db = createLocalD1();
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const { env, cookie } = await adminEnv(db);

  const response = await campaignPreview({
    request: jsonRequest("/api/admin/newsletter/preview", { cookie, body: { template: "weekly", subject: "Subjek", preheader: "Intro", content: { headline: "Halo minggu ini", checklist: ["Satu", "Dua"] }, recipient_name: "Rina" } }),
    env
  });
  assert.equal(response.status, 200);
  const { preview } = await response.json();
  assert.ok(preview.html.includes("Halo Rina,"));
  assert.ok(preview.html.includes("Satu"));
  assert.ok(preview.text.includes("Satu"));
  assert.ok(!preview.html.includes("rincian pribadi"));
});

test("scheduler endpoint is inert unless explicitly enabled and given the secret", async () => {
  const db = createLocalD1();
  const env = baseEnv(db);
  const off = await schedulerTick({ request: new Request(ORIGIN + "/api/newsletter/scheduler/tick", { method: "POST" }), env });
  assert.equal(off.status, 404);

  const on = baseEnv(db, { NEWSLETTER_SCHEDULER_ENABLED: "true", NEWSLETTER_SCHEDULER_SECRET: "scheduler-secret" });
  const noAuth = await schedulerTick({ request: new Request(ORIGIN + "/api/newsletter/scheduler/tick", { method: "POST" }), env: on });
  assert.equal(noAuth.status, 401);

  const authed = await schedulerTick({
    request: new Request(ORIGIN + "/api/newsletter/scheduler/tick", { method: "POST", headers: { Authorization: "Bearer scheduler-secret" } }),
    env: on
  });
  assert.equal(authed.status, 200);
  const body = await authed.json();
  assert.equal(body.due, 0);
});

test("email templates are compatible with Gmail and Outlook constraints", () => {
  const site = "https://belajarskd.pages.dev";
  for (const template of CAMPAIGN_TEMPLATES) {
    const rendered = renderTemplate(template.id, { name: "Aulia", site, unsubscribeUrl: site + "/newsletter.html?token=abc" }, {});
    const html = rendered.html;

    assert.ok(html.startsWith("<!doctype html>"), template.id + " doctype");
    assert.ok(html.includes('width="600"'), template.id + " 600px container");
    assert.ok(html.includes("max-width:100%"), template.id + " responsive container");
    assert.ok(html.includes('name="color-scheme"') && html.includes("prefers-color-scheme: dark"), template.id + " dark mode");
    assert.ok(html.includes("display:none") && html.includes("&#847;"), template.id + " preheader trick");
    assert.ok(html.includes('role="presentation"'), template.id + " table layout");
    assert.ok(html.includes('class="btn"') || html.includes("border-radius:10px"), template.id + " CTA button");
    assert.ok(html.includes(site + "/newsletter.html?token=abc"), template.id + " unsubscribe link");
    assert.ok(html.includes('img src="' + site + '/assets/daon.png"'), template.id + " mascot image");
    assert.ok(html.includes('alt="Maskot Daon'), template.id + " image alt text");
    assert.ok(!/<link[^>]+rel="stylesheet"/i.test(html), template.id + " no external stylesheet");
    assert.ok(!/<script/i.test(html), template.id + " no scripts");
    assert.ok(html.length < 60000, template.id + " stays under Gmail clipping threshold");
    assert.ok(rendered.text.length > 80 && !rendered.text.includes("<"), template.id + " plain-text alternative");
    assert.ok(rendered.text.includes("Berhenti berlangganan"), template.id + " text unsubscribe");
    assert.ok(rendered.subject.length <= 150, template.id + " subject length");
  }
});

test("campaign one uses the required subject, preheader, three CTAs and production URLs", () => {
  const site = "https://belajarskd.pages.dev";
  const rendered = renderTemplate("campaign_one", { name: "Aulia", site, unsubscribeUrl: site + "/newsletter.html?token=abc" }, {});
  assert.equal(rendered.subject, "Sudah Sejauh Mana Persiapan CPNS Kamu? 🎯");
  assert.equal(rendered.preheader, "Yuk, lanjutkan latihan dan ukur kemampuanmu bersama BelajarSKD.");

  assert.ok(rendered.html.includes("Halo Aulia,"));
  assert.ok(rendered.html.includes("Lanjutkan Latihan"));
  assert.ok(rendered.html.includes("Coba Tryout Sekarang"));
  assert.ok(rendered.html.includes("Ajak Teman via WhatsApp"));
  assert.ok(rendered.html.includes("utm_campaign=campaign_one"));
  assert.ok(rendered.html.includes("https://wa.me/?text="));
  assert.ok(rendered.html.includes(encodeURIComponent(SHARE_MESSAGE.slice(0, 40))));
  assert.equal(whatsappShareUrl("campaign_one").startsWith("https://wa.me/?text="), true);

  for (const phrase of ["TWK", "TIU", "TKP", "Simulasi CAT", "tryout", "Ranking", "Target nilai pribadi", "Referensi nilai historis"]) {
    assert.ok(rendered.html.includes(phrase), "mentions " + phrase);
  }
  // No fabricated statistics or pass guarantees.
  assert.ok(!/\b\d{1,3}%/.test(rendered.text), "no invented percentages");
  assert.ok(!/dijamin|pasti lulus/i.test(rendered.text), "no pass guarantees");

  // Every link points at production (site, wa.me) and uses UTMs for the site.
  const hrefs = [...rendered.html.matchAll(/href="([^"]+)"/g)].map((match) => match[1].replaceAll("&amp;", "&"));
  assert.ok(hrefs.length > 3);
  for (const href of hrefs) {
    const url = new URL(href);
    assert.ok(["belajarskd.pages.dev", "wa.me"].includes(url.host), "unexpected host " + url.host);
  }
});

test("audience stats count registered users against active subscribers", async () => {
  const db = createLocalD1();
  const env = baseEnv(db);
  insertUser(db.db, { id: "u-a", email: "a@example.invalid" });
  insertUser(db.db, { id: "u-b", email: "b@example.invalid" });
  await makeSubscriber(db, env, { email: "a@example.invalid", userId: "u-a" });
  const stats = await audienceStats(env);
  assert.equal(stats.registeredUsers, 2);
  assert.equal(stats.activeSubscribers, 1);
  assert.equal(stats.unsubscribed, 0);
});

test("middleware exposes only the newsletter routes that need no session", () => {
  const source = readFileSync(new URL("../functions/_middleware.js", import.meta.url), "utf8");
  for (const route of ["/api/newsletter/preferences", "/api/newsletter/unsubscribe", "/api/newsletter/click", "/api/webhooks/resend"]) {
    assert.ok(source.includes('"' + route + '"'), route + " is public");
  }
  assert.ok(source.includes('"/newsletter.html"'));
  assert.ok(!source.includes('"/api/admin/newsletter'), "admin newsletter APIs stay behind the session gate");
});
