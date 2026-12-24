import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";

globalThis.crypto ??= webcrypto;

import { applyMigrations, createLocalD1, insertUser, migrationFiles } from "./d1-shim.mjs";
import { createSessionCookie } from "../functions/_lib/auth.js";
import { createAuthToken } from "../functions/_lib/auth-tokens.js";
import {
  MAX_SEND_ATTEMPTS,
  audienceStats,
  backoffSeconds,
  campaignStats,
  createUnsubscribeToken,
  enqueueDeliveries,
  prepareRealSend,
  processCampaignBatch,
  remainingQueued,
  segmentCounts,
  settleCampaignStatus,
  subscribeUser
} from "../functions/_lib/newsletter.js";
import { normalizeAcquisition, recordAcquisition } from "../functions/_lib/newsletter-attribution.js";
import { SHARE_MESSAGE, renderTemplate, whatsappShareUrl } from "../functions/_lib/newsletter-templates.js";
import { onRequestPost as resendWebhook } from "../functions/api/webhooks/resend.js";
import { onRequestPost as verifyEmail } from "../functions/api/auth/verify-email.js";
import { onRequestPost as register } from "../functions/api/auth/register.js";
import { onRequestGet as unsubscribeGet, onRequestPost as oneClickUnsubscribe } from "../functions/api/newsletter/unsubscribe.js";
import { onRequestPost as campaignSend } from "../functions/api/admin/newsletter/send.js";
import {
  onRequestPatch as campaignPatch
} from "../functions/api/admin/newsletter/campaigns/[id].js";
import { onRequestPost as schedulerTick } from "../functions/api/newsletter/scheduler/tick.js";
import { onRequest as middleware } from "../functions/_middleware.js";

const ORIGIN = "https://belajarskd.pages.dev";
const SESSION_SECRET = "newsletter-delivery-session-secret-".repeat(2);

function realSendEnv(db, overrides = {}) {
  return {
    DB: db,
    SESSION_SECRET,
    NEWSLETTER_TOKEN_SECRET: "newsletter-delivery-token-secret",
    NEWSLETTER_ENABLED: "true",
    NEWSLETTER_SEND_ENABLED: "true",
    NEWSLETTER_DRY_RUN: "false",
    NEWSLETTER_ADMIN_USER_IDS: "admin-1",
    PUBLIC_APP_URL: ORIGIN,
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>",
    NEWSLETTER_DAILY_QUOTA: "100",
    NEWSLETTER_TRANSACTIONAL_RESERVE: "0",
    ...overrides
  };
}

function lockEnv(db, overrides = {}) {
  return {
    DB: db,
    SESSION_SECRET,
    NEWSLETTER_TOKEN_SECRET: "newsletter-delivery-token-secret",
    NEWSLETTER_ENABLED: "true",
    NEWSLETTER_SEND_ENABLED: "false",
    NEWSLETTER_DRY_RUN: "true",
    NEWSLETTER_ADMIN_USER_IDS: "admin-1",
    PUBLIC_APP_URL: ORIGIN,
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>",
    ...overrides
  };
}

let fixture = 0;
async function subscriber(db, env, email, extra = {}) {
  fixture += 1;
  const userId = extra.userId || "u-" + fixture;
  if (!extra.existingUser) insertUser(db.db, { id: userId, email, displayName: extra.displayName || "Peserta " + fixture, verified: extra.verified !== false });
  const result = await subscribeUser(env, { userId, email, source: "account_settings" });
  assert.equal(result.ok, true);
  return { subscriberId: result.subscriberId, userId };
}

function createCampaign(db, id, extra = {}) {
  db.db.prepare(
    "INSERT INTO newsletter_campaigns (id, name, template, subject, preheader, segment, status) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, extra.name || "Campaign " + id, extra.template || "welcome", extra.subject || "Subjek " + id, "", extra.segment || "all_subscribed", extra.status || "sending");
}

function stubProvider(t, handlers = []) {
  const original = globalThis.fetch;
  const calls = [];
  let index = 0;
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), headers: options.headers || {}, body: options.body ? JSON.parse(options.body) : null });
    const handler = handlers.length ? handlers[Math.min(index, handlers.length - 1)] : null;
    index += 1;
    if (typeof handler === "function") return handler(calls.at(-1), calls.length);
    return new Response(JSON.stringify({ id: "msg-" + calls.length }), { status: 200, headers: { "content-type": "application/json" } });
  };
  t.after(() => { globalThis.fetch = original; });
  return calls;
}

test("parallel workers never deliver the same message twice", async (t) => {
  const calls = stubProvider(t, [async () => {
    await new Promise((resolve) => setTimeout(resolve, 15));
    return new Response(JSON.stringify({ id: "msg-concurrent" }), { status: 200, headers: { "content-type": "application/json" } });
  }]);

  const db = createLocalD1();
  const env = realSendEnv(db);
  for (let i = 0; i < 3; i += 1) await subscriber(db, env, "race" + i + "@example.invalid");
  createCampaign(db, "c-race");
  await enqueueDeliveries(env, { id: "c-race", segment: "all_subscribed" });

  const [first, second] = await Promise.all([
    processCampaignBatch(env, { id: "c-race", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" }, { limit: 10 }),
    processCampaignBatch(env, { id: "c-race", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" }, { limit: 10 })
  ]);

  assert.equal(calls.length, 3, "each recipient is sent exactly once across both workers");
  assert.equal(first.sent + second.sent, 3);
  const recipients = calls.map((call) => call.body.to[0]).sort();
  assert.deepEqual(recipients, ["race0@example.invalid", "race1@example.invalid", "race2@example.invalid"]);

  const rows = db.db.prepare("SELECT status FROM newsletter_deliveries WHERE campaign_id = 'c-race'").all();
  assert.ok(rows.every((row) => row.status === "sent"));
});

test("a live lease is respected and an expired lease is recovered", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db);
  const { subscriberId } = await subscriber(db, env, "lease@example.invalid");
  createCampaign(db, "c-lease");
  const now = new Date();
  db.db.prepare(
    "INSERT INTO newsletter_deliveries (id, campaign_id, subscriber_id, email, status, claim_id, claimed_at, lease_expires_at) VALUES (?, 'c-lease', ?, 'lease@example.invalid', 'processing', 'other-worker', ?, ?)"
  ).run("del-lease", subscriberId, now.toISOString(), new Date(now.getTime() + 60_000).toISOString());

  const live = await processCampaignBatch(env, { id: "c-lease", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" }, { limit: 5 });
  assert.equal(live.processed, 0, "another worker's live lease is not stolen");
  assert.equal(calls.length, 0);

  // Simulate a crashed worker: the lease has expired.
  db.db.prepare("UPDATE newsletter_deliveries SET lease_expires_at = ? WHERE id = 'del-lease'").run(new Date(now.getTime() - 60_000).toISOString());
  const recovered = await processCampaignBatch(env, { id: "c-lease", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" }, { limit: 5 });
  assert.equal(recovered.sent, 1);
  assert.equal(calls.length, 1);
  const row = db.db.prepare("SELECT status, claim_id FROM newsletter_deliveries WHERE id = 'del-lease'").get();
  assert.equal(row.status, "sent");
  assert.equal(row.claim_id, null);
});

test("transient provider failures are retried with backoff and the same idempotency key", async (t) => {
  const calls = stubProvider(t, [
    () => new Response("upstream error", { status: 503 }),
    () => new Response(JSON.stringify({ id: "msg-retry-ok" }), { status: 200, headers: { "content-type": "application/json" } })
  ]);
  const db = createLocalD1();
  const env = realSendEnv(db);
  await subscriber(db, env, "retry@example.invalid");
  createCampaign(db, "c-retry");
  const campaign = { id: "c-retry", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" };
  await enqueueDeliveries(env, campaign);

  const firstAt = new Date("2026-12-24T10:00:00.000Z");
  const first = await processCampaignBatch(env, campaign, { limit: 5, now: firstAt, random: () => 0.5 });
  assert.equal(first.sent, 0);
  assert.equal(first.failed, 1);
  assert.equal(first.remaining, 1, "failed deliveries that can be retried still count as pending");

  const failedRow = db.db.prepare("SELECT status, attempts, permanent_failure, next_attempt_at, last_error FROM newsletter_deliveries WHERE campaign_id = 'c-retry'").get();
  assert.equal(failedRow.status, "failed");
  assert.equal(failedRow.attempts, 1);
  assert.equal(failedRow.permanent_failure, 0);
  assert.equal(failedRow.last_error, "provider_503");
  const expectedDelay = backoffSeconds(1, { random: () => 0.5 });
  assert.equal(new Date(failedRow.next_attempt_at).getTime(), firstAt.getTime() + expectedDelay * 1000);

  // Before the backoff elapses nothing is claimed.
  const early = await processCampaignBatch(env, campaign, { limit: 5, now: new Date(firstAt.getTime() + 1000) });
  assert.equal(early.processed, 0);
  assert.equal(calls.length, 1);

  const later = new Date(firstAt.getTime() + expectedDelay * 1000 + 1000);
  const second = await processCampaignBatch(env, campaign, { limit: 5, now: later });
  assert.equal(second.sent, 1);
  assert.equal(second.failed, 0);
  assert.equal(second.remaining, 0);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].headers["Idempotency-Key"], calls[1].headers["Idempotency-Key"], "retries reuse the stable key");
  assert.match(calls[0].headers["Idempotency-Key"], /^bskd-newsletter-/);

  const row = db.db.prepare("SELECT status, attempts FROM newsletter_deliveries WHERE campaign_id = 'c-retry'").get();
  assert.equal(row.status, "sent");
  assert.equal(row.attempts, 2);
});

test("429 honours Retry-After and 4xx failures are permanent", async (t) => {
  const calls = stubProvider(t, [
    () => new Response("slow down", { status: 429, headers: { "Retry-After": "120" } }),
    () => new Response(JSON.stringify({ id: "msg-after-429" }), { status: 200, headers: { "content-type": "application/json" } })
  ]);
  const db = createLocalD1();
  const env = realSendEnv(db);
  await subscriber(db, env, "limited@example.invalid");
  await subscriber(db, env, "bad@example.invalid");
  createCampaign(db, "c-429");
  const campaign = { id: "c-429", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" };
  await enqueueDeliveries(env, campaign);

  const now = new Date("2026-12-24T10:00:00.000Z");
  await processCampaignBatch(env, campaign, { limit: 1, now });
  const row = db.db.prepare("SELECT next_attempt_at FROM newsletter_deliveries WHERE campaign_id = 'c-429' LIMIT 1").get();
  assert.equal(new Date(row.next_attempt_at).getTime(), now.getTime() + 120_000, "Retry-After seconds are respected");

  // A hard 400 is terminal and does not keep the campaign pending.
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response("invalid recipient", { status: 400 });
  t.after(() => { globalThis.fetch = original; });
  db.db.prepare("UPDATE newsletter_deliveries SET next_attempt_at = NULL WHERE campaign_id = 'c-429' AND next_attempt_at IS NOT NULL").run();
  await processCampaignBatch(env, campaign, { limit: 10, now: new Date(now.getTime() + 600_000) });

  const terminal = db.db.prepare("SELECT permanent_failure, next_attempt_at, attempts FROM newsletter_deliveries WHERE campaign_id = 'c-429'").all();
  assert.ok(terminal.every((item) => item.permanent_failure === 1));
  assert.ok(terminal.every((item) => item.next_attempt_at === null));
  assert.equal(await remainingQueued(env, "c-429"), 0, "permanent failures leave nothing pending");
  assert.ok(calls.length >= 1);
});

test("attempts stop at the retry limit and the campaign is only marked sent when nothing is pending", async (t) => {
  stubProvider(t, [() => new Response("still down", { status: 502 })]);
  const db = createLocalD1();
  const env = realSendEnv(db);
  await subscriber(db, env, "max@example.invalid");
  createCampaign(db, "c-max");
  const campaign = { id: "c-max", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" };
  await enqueueDeliveries(env, campaign);

  let now = new Date("2026-12-24T10:00:00.000Z");
  for (let attempt = 1; attempt <= MAX_SEND_ATTEMPTS; attempt += 1) {
    await processCampaignBatch(env, campaign, { limit: 5, now, random: () => 0 });
    const row = db.db.prepare("SELECT attempts, next_attempt_at FROM newsletter_deliveries WHERE campaign_id = 'c-max'").get();
    assert.equal(row.attempts, attempt);
    if (attempt < MAX_SEND_ATTEMPTS) {
      assert.ok(row.next_attempt_at, "retry scheduled while attempts remain");
      now = new Date(new Date(row.next_attempt_at).getTime() + 1000);
    } else {
      assert.equal(row.next_attempt_at, null, "no retry after the limit");
    }
  }
  assert.equal(await remainingQueued(env, "c-max"), 0);
  const stats = await campaignStats(env, "c-max");
  assert.equal(stats.delivered, 0);
  assert.equal(stats.retryScheduled, 0);
  assert.equal(stats.pending, 0);
});

test("daily quota is shared across parallel workers and stops further sends", async (t) => {
  const calls = stubProvider(t, [async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    return new Response(JSON.stringify({ id: "msg-quota-" + Math.random() }), { status: 200, headers: { "content-type": "application/json" } });
  }]);
  const db = createLocalD1();
  const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "2" });
  for (let i = 0; i < 4; i += 1) await subscriber(db, env, "quota" + i + "@example.invalid");
  createCampaign(db, "c-quota");
  const campaign = { id: "c-quota", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" };
  await enqueueDeliveries(env, campaign);

  const now = new Date();
  await Promise.all([
    processCampaignBatch(env, campaign, { limit: 10, now }),
    processCampaignBatch(env, campaign, { limit: 10, now })
  ]);

  assert.ok(calls.length <= 2, "quota was never exceeded by parallel workers (actual " + calls.length + ")");
  const sent = db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_deliveries WHERE campaign_id = 'c-quota' AND status = 'sent'").get();
  assert.equal(Number(sent.total), calls.length);
  assert.ok(await remainingQueued(env, "c-quota") > 0, "the rest stay queued for later");
});

test("pause and cancel stop sending before the next delivery", async (t) => {
  const calls = stubProvider(t, [async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    return new Response(JSON.stringify({ id: "msg-pause" }), { status: 200, headers: { "content-type": "application/json" } });
  }]);
  const db = createLocalD1();
  const env = realSendEnv(db);
  for (let i = 0; i < 3; i += 1) await subscriber(db, env, "pause" + i + "@example.invalid");
  createCampaign(db, "c-pause");
  const campaign = { id: "c-pause", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" };
  await enqueueDeliveries(env, campaign);

  // Flip to paused right after the first send completes.
  let pausedOnce = false;
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options = {}) => {
    const response = await original(url, options);
    if (!pausedOnce) {
      pausedOnce = true;
      db.db.prepare("UPDATE newsletter_campaigns SET status = 'paused' WHERE id = 'c-pause'").run();
    }
    return response;
  };
  t.after(() => { globalThis.fetch = original; });

  const result = await processCampaignBatch(env, campaign, { limit: 10 });
  assert.equal(result.paused, true);
  assert.equal(result.sent, 1, "only the in-flight delivery completed before the pause was seen");
  assert.equal(calls.length, 1);
  assert.equal(await remainingQueued(env, "c-pause"), 2);

  db.db.prepare("UPDATE newsletter_campaigns SET status = 'cancelled' WHERE id = 'c-pause'").run();
  const cancelled = await processCampaignBatch(env, campaign, { limit: 10 });
  assert.equal(cancelled.paused, true);
  assert.equal(cancelled.sent, 0);
});

test("send endpoint keeps status sending while retries are pending and sent only when clean", async (t) => {
  stubProvider(t, [() => new Response("boom", { status: 500 })]);
  const db = createLocalD1();
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const env = realSendEnv(db);
  const cookie = await createSessionCookie("admin-1", env);
  await subscriber(db, env, "pending-retry@example.invalid");
  createCampaign(db, "c-status", { status: "draft" });

  const request = () => new Request(ORIGIN + "/api/admin/newsletter/send", {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie, Origin: ORIGIN },
    body: JSON.stringify({ campaign_id: "c-status", limit: 10 })
  });
  const first = await (await campaignSend({ request: request(), env })).json();
  assert.equal(first.status, "sending", "not sent while a retry is scheduled");
  assert.equal(first.pending, 1);
  const campaign = db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-status'").get();
  assert.equal(campaign.status, "sending");
});

test("scheduler processes multiple batches and respects auth, quota, and disabled default", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const secret = "scheduler-secret-0123456789";
  const base = realSendEnv(db, { NEWSLETTER_SCHEDULER_ENABLED: "true", NEWSLETTER_SCHEDULER_SECRET: secret, NEWSLETTER_DAILY_QUOTA: "500" });

  // 60 recipients so the 25-per-batch loop has to run more than once.
  for (let i = 0; i < 60; i += 1) await subscriber(db, base, "bulk" + i + "@example.invalid");
  createCampaign(db, "c-sched", { status: "scheduled" });
  db.db.prepare("UPDATE newsletter_campaigns SET scheduled_at = ? WHERE id = 'c-sched'").run(new Date(Date.now() - 60_000).toISOString());

  const authed = (body = undefined) => new Request(ORIGIN + "/api/newsletter/scheduler/tick", { method: "POST", headers: { Authorization: "Bearer " + secret } });

  const disabled = await schedulerTick({ request: authed(), env: realSendEnv(db, { NEWSLETTER_SCHEDULER_ENABLED: "false", NEWSLETTER_SCHEDULER_SECRET: secret }) });
  assert.equal(disabled.status, 404);

  const wrong = await schedulerTick({ request: new Request(ORIGIN + "/api/newsletter/scheduler/tick", { method: "POST", headers: { Authorization: "Bearer wrong-secret-value-123" } }), env: base });
  assert.equal(wrong.status, 401);

  const short = await schedulerTick({ request: authed(), env: { ...base, NEWSLETTER_SCHEDULER_SECRET: "short" } });
  assert.equal(short.status, 401, "short secrets are refused");

  const missing = await schedulerTick({ request: authed(), env: { ...base, NEWSLETTER_SCHEDULER_SECRET: "" } });
  assert.equal(missing.status, 503);

  const ok = await schedulerTick({ request: authed(), env: base });
  assert.equal(ok.status, 200);
  const body = await ok.json();
  assert.equal(body.due, 1);
  assert.equal(body.results[0].sent, 60);
  assert.ok(body.results[0].batches > 1, "multiple batches were needed");
  assert.equal(body.results[0].status, "sent");
  assert.equal(calls.length, 60);

  // Nothing left to do on a second tick.
  const again = await (await schedulerTick({ request: authed(), env: base })).json();
  assert.equal(again.due, 0);
});

test("scheduler keeps a campaign sending when the quota cuts a tick short", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const secret = "scheduler-secret-0123456789";
  const env = realSendEnv(db, { NEWSLETTER_SCHEDULER_ENABLED: "true", NEWSLETTER_SCHEDULER_SECRET: secret, NEWSLETTER_DAILY_QUOTA: "2" });
  for (let i = 0; i < 5; i += 1) await subscriber(db, env, "cap" + i + "@example.invalid");
  createCampaign(db, "c-cap", { status: "scheduled" });
  db.db.prepare("UPDATE newsletter_campaigns SET scheduled_at = ? WHERE id = 'c-cap'").run(new Date(Date.now() - 60_000).toISOString());

  const response = await schedulerTick({
    request: new Request(ORIGIN + "/api/newsletter/scheduler/tick", { method: "POST", headers: { Authorization: "Bearer " + secret } }),
    env
  });
  const body = await response.json();
  assert.equal(body.results[0].sent, 2);
  assert.equal(body.results[0].stopped, "quota");
  assert.equal(body.results[0].status, "sending");
  assert.equal(calls.length, 2);
  const campaign = db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-cap'").get();
  assert.equal(campaign.status, "sending");
});

test("middleware lets public newsletter routes through and keeps admin APIs behind the session", async () => {
  const next = async () => new Response("ok", { status: 200 });
  const pass = async (path) => middleware({ request: new Request(ORIGIN + path), env: {}, next });
  for (const path of ["/newsletter", "/newsletter.html", "/api/newsletter/unsubscribe?token=x", "/api/newsletter/preferences?token=x", "/api/newsletter/click?d=1", "/api/newsletter/scheduler/tick", "/api/webhooks/resend", "/assets/daon.png", "/assets/newsletter.js"]) {
    const response = await pass(path);
    assert.equal(response.status, 200, path + " should be public");
  }
  const gated = await middleware({ request: new Request(ORIGIN + "/api/admin/newsletter/overview"), env: {}, next });
  assert.equal(gated.status, 401);
  const article = await pass("/api/admin/newsletter/send");
  assert.equal(article.status, 401);
});

test("one-click GET never changes the subscription; POST without a session does", async () => {
  const db = createLocalD1();
  const env = lockEnv(db);
  const { subscriberId } = await subscriber(db, env, "clicky@example.invalid");
  const token = await createUnsubscribeToken(subscriberId, env);

  const get = await unsubscribeGet({ request: new Request(ORIGIN + "/api/newsletter/unsubscribe?token=" + encodeURIComponent(token)), env });
  assert.equal(get.status, 303);
  assert.match(get.headers.get("location"), /\/newsletter\.html\?token=/);
  assert.equal(db.db.prepare("SELECT status FROM newsletter_subscribers WHERE id = ?").get(subscriberId).status, "subscribed");

  const oneClick = await oneClickUnsubscribe({
    request: new Request(ORIGIN + "/api/newsletter/unsubscribe?token=" + encodeURIComponent(token), {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "List-Unsubscribe=One-Click"
    }),
    env
  });
  assert.equal(oneClick.status, 200);
  assert.equal(db.db.prepare("SELECT status FROM newsletter_subscribers WHERE id = ?").get(subscriberId).status, "unsubscribed");

  const bad = await oneClickUnsubscribe({ request: new Request(ORIGIN + "/api/newsletter/unsubscribe?token=broken.token", { method: "POST" }), env });
  assert.equal(bad.status, 404);
});

test("verification link activates pending consent end to end", async (t) => {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options = {}) => { calls.push([String(url), options]); throw new Error("network disabled"); };
  t.after(() => { globalThis.fetch = original; });

  const db = createLocalD1();
  const env = lockEnv(db, {
    NEWSLETTER_ENABLED: "true",
    PASSWORD_PEPPER: "pepper-for-newsletter-tests-0123456789",
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>"
  });
  const reg = await register({ request: new Request(ORIGIN + "/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ email: "verify@example.invalid", password: "correct horse battery staple", newsletter_consent: true })
  }), env });
  assert.equal(reg.status, 202);

  const user = db.db.prepare("SELECT id, email_verified_at FROM users WHERE email = 'verify@example.invalid'").get();
  assert.equal(user.email_verified_at, null);
  assert.equal(db.db.prepare("SELECT status FROM newsletter_subscribers WHERE user_id = ?").get(user.id).status, "pending");

  const token = await createAuthToken(env, user.id, "email_verification", 3600);
  const verified = await verifyEmail({
    request: new Request(ORIGIN + "/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN },
      body: JSON.stringify({ token })
    }),
    env
  });
  assert.equal(verified.status, 200);
  assert.equal(db.db.prepare("SELECT status FROM newsletter_subscribers WHERE user_id = ?").get(user.id).status, "subscribed");
  assert.ok(calls.every(([url]) => url === "https://api.resend.com/emails"), "only blocked transactional email was attempted");
});

test("unverified accounts, mismatched emails and suppress-list members never enter a queue", async () => {
  const db = createLocalD1();
  const env = lockEnv(db);
  insertUser(db.db, { id: "unverified", email: "unverified@example.invalid", verified: false });
  await subscribeUser(env, { userId: "unverified", email: "unverified@example.invalid", source: "account_settings" });
  insertUser(db.db, { id: "mismatch", email: "akun@example.invalid" });
  await subscribeUser(env, { userId: "mismatch", email: "lain@example.invalid", source: "account_settings" });

  createCampaign(db, "c-aud", { status: "draft" });
  const enqueued = await enqueueDeliveries(env, { id: "c-aud", segment: "all_subscribed" });
  assert.equal(enqueued, 0, "neither unverified nor mismatched subscribers are queued");
  assert.equal((await audienceStats(env)).activeSubscribers, 2, "rows exist but are not part of the verified audience");
  assert.equal((await campaignStats(env, "c-aud")).pending, 0);
});

test("dry-run leaves delivery stats clean and a later real send re-checks the segment", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const lock = lockEnv(db);
  const cookie = await createSessionCookie("admin-1", lock);

  // Two verified subscribers; only one has a tryout, the other never tried.
  insertUser(db.db, { id: "a1", email: "tried@example.invalid", displayName: "Tried" });
  insertUser(db.db, { id: "a2", email: "never@example.invalid", displayName: "Never" });
  db.db.prepare("INSERT INTO skd_attempts (id, user_id, packet, started, finished) VALUES ('att-1', 'a1', 1, 1, ?)").run(new Date().toISOString());
  await subscribeUser(lock, { userId: "a1", email: "tried@example.invalid", source: "account_settings" });
  await subscribeUser(lock, { userId: "a2", email: "never@example.invalid", source: "account_settings" });
  createCampaign(db, "c-seg", { status: "draft", segment: "all_subscribed" });

  const send = (env) => campaignSend({
    request: new Request(ORIGIN + "/api/admin/newsletter/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie, Origin: ORIGIN },
      body: JSON.stringify({ campaign_id: "c-seg", limit: 10 })
    }),
    env
  });

  const rehearsal = await (await send(lock)).json();
  assert.equal(rehearsal.dryRun, true);
  assert.equal(rehearsal.simulated, 2);
  const rehearsalStats = await campaignStats(lock, "c-seg");
  assert.equal(rehearsalStats.delivered, 0, "dry-run rows are not delivery statistics");
  assert.equal(rehearsalStats.dryRunDeliveries, 2);
  assert.equal(calls.length, 0);

  // Operator changes the segment to "completed tryout" and enables real send.
  db.db.prepare("UPDATE newsletter_campaigns SET segment = 'completed_tryout' WHERE id = 'c-seg'").run();
  const real = realSendEnv(db);
  const result = await (await send(real)).json();
  assert.equal(result.dryRun, false);
  assert.equal(result.sent, 1, "only the subscriber who still matches the new segment receives mail");
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].body.to, ["tried@example.invalid"]);
  assert.equal(result.status, "sent");
});

test("0010 applies to production-like schemas with and without redeem, and preserves existing data", () => {
  const all = migrationFiles();
  assert.ok(all.includes("0010_newsletter.sql"));

  // Fresh database with every migration.
  const fresh = createLocalD1();
  for (const table of ["newsletter_subscribers", "newsletter_deliveries", "newsletter_acquisition", "newsletter_audience"]) {
    assert.ok(fresh.db.prepare("SELECT name FROM sqlite_master WHERE name = ?").get(table), "fresh: " + table);
  }

  // Production-like: 0001–0007 and 0009 applied, redeem 0008 still pending.
  const withoutRedeem = createLocalD1({ migrations: ["0001", "0002", "0003", "0004", "0005", "0006", "0007", "0009", "0010"] });
  const redeemTables = withoutRedeem.db.prepare("SELECT name FROM sqlite_master WHERE name LIKE 'redeem_%'").all();
  assert.equal(redeemTables.length, 0, "0010 must not create redeem objects");
  assert.ok(withoutRedeem.db.prepare("SELECT name FROM sqlite_master WHERE name = 'newsletter_subscribers'").get());

  // Preview-like: 0008 already applied as well.
  const withRedeem = createLocalD1({ migrations: all.map((name) => name.slice(0, 4)) });
  assert.ok(withRedeem.db.prepare("SELECT name FROM sqlite_master WHERE name = 'redeem_codes'").get());
  assert.ok(withRedeem.db.prepare("SELECT name FROM sqlite_master WHERE name = 'newsletter_audience'").get());

  // Existing users and progress survive and nobody is subscribed automatically.
  const staged = createLocalD1({ migrate: false });
  applyMigrations(staged.db, all.filter((name) => !name.startsWith("0010")));
  insertUser(staged.db, { id: "old-1", email: "old@example.invalid" });
  staged.db.prepare("INSERT INTO user_learning_progress (user_id, revision, progress_json, updated_at) VALUES ('old-1', 2, '{\"seed\":1}', ?)").run(new Date().toISOString());
  applyMigrations(staged.db, ["0010_newsletter.sql"]);
  assert.equal(staged.db.prepare("SELECT COUNT(*) AS total FROM users WHERE id = 'old-1'").get().total, 1);
  assert.equal(staged.db.prepare("SELECT revision FROM user_learning_progress WHERE user_id = 'old-1'").get().revision, 2);
  assert.equal(staged.db.prepare("SELECT COUNT(*) AS total FROM newsletter_subscribers").get().total, 0);
  applyMigrations(staged.db, ["0010_newsletter.sql"]); // re-running the script is safe (IF NOT EXISTS)
});

test("signup attribution stores campaign identifiers only", async (t) => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("network disabled"); };
  t.after(() => { globalThis.fetch = original; });

  const db = createLocalD1();
  const env = lockEnv(db, {
    PASSWORD_PEPPER: "pepper-for-newsletter-tests-0123456789",
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>"
  });

  await register({ request: new Request(ORIGIN + "/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({
      email: "attr@example.invalid",
      password: "correct horse battery staple",
      acquisition: { utm_source: "newsletter", utm_medium: "email", utm_campaign: "campaign_one", utm_content: "cta_primary", referrer_host: "belajarskd.pages.dev", email: "should-not-be-stored", utm_term: "ignored" }
    })
  }), env });

  const user = db.db.prepare("SELECT id FROM users WHERE email = 'attr@example.invalid'").get();
  const row = db.db.prepare("SELECT * FROM newsletter_acquisition WHERE user_id = ?").get(user.id);
  assert.equal(row.utm_source, "newsletter");
  assert.equal(row.utm_campaign, "campaign_one");
  assert.equal(row.utm_content, "cta_primary");
  assert.equal(row.referrer_host, "belajarskd.pages.dev");
  assert.ok(!JSON.stringify(row).includes("@"), "no email is stored in attribution");
  assert.equal(Object.keys(row).includes("utm_term"), false);

  assert.equal(normalizeAcquisition({ utm_source: "bad value with spaces" }), null);
  assert.equal(normalizeAcquisition("not-an-object"), null);
  assert.equal(await recordAcquisition(env, user.id, { utm_campaign: "second" }), false, "first touch wins");
});

test("template output keeps the preferences link for people and a one-click endpoint for mail clients", () => {
  const source = readFileSync(new URL("../functions/_lib/newsletter-templates.js", import.meta.url), "utf8");
  assert.ok(source.includes("/assets/daon.png"));
  const delivery = readFileSync(new URL("../functions/_lib/newsletter.js", import.meta.url), "utf8");
  assert.ok(delivery.includes('"List-Unsubscribe": "<" + email.oneClickUrl + ">"'));
  assert.ok(delivery.includes('"List-Unsubscribe-Post": "List-Unsubscribe=One-Click"'));
  assert.ok(delivery.includes('"Idempotency-Key"'));
});

// --- Round 2 review fixes -------------------------------------------------

test("scheduler never marks a dry-run campaign as sent, and a real tick still sends it", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const secret = "scheduler-secret-0123456789";
  for (let i = 0; i < 2; i += 1) await subscriber(db, lockEnv(db), "rehearsed" + i + "@example.invalid");
  createCampaign(db, "c-rehearse", { status: "scheduled" });
  db.db.prepare("UPDATE newsletter_campaigns SET scheduled_at = ? WHERE id = 'c-rehearse'").run(new Date(Date.now() - 60_000).toISOString());

  const tick = (env) => schedulerTick({
    request: new Request(ORIGIN + "/api/newsletter/scheduler/tick", { method: "POST", headers: { Authorization: "Bearer " + secret } }),
    env
  });

  // Locked environment: the tick only rehearses and must leave status alone.
  const locked = lockEnv(db, { NEWSLETTER_SCHEDULER_ENABLED: "true", NEWSLETTER_SCHEDULER_SECRET: secret });
  const rehearsal = await (await tick(locked)).json();
  assert.equal(rehearsal.results[0].stopped, "dry_run");
  let campaign = db.db.prepare("SELECT status, sent_at FROM newsletter_campaigns WHERE id = 'c-rehearse'").get();
  assert.equal(campaign.status, "scheduled", "dry-run tick never marks the campaign sent");
  assert.equal(campaign.sent_at, null);
  assert.equal(calls.length, 0);
  const rows = db.db.prepare("SELECT status FROM newsletter_deliveries WHERE campaign_id = 'c-rehearse'").all();
  assert.deepEqual(rows.map((row) => row.status), ["dry_run", "dry_run"]);

  // Even if a real tick sees only rehearsal rows, nothing is sent and the
  // campaign is not marked sent. The queue is rebuilt from the current segment
  // and the two recipients are actually delivered to once.
  const real = realSendEnv(db, { NEWSLETTER_SCHEDULER_ENABLED: "true", NEWSLETTER_SCHEDULER_SECRET: secret });
  const second = await (await tick(real)).json();
  assert.equal(second.results[0].sent, 2);
  campaign = db.db.prepare("SELECT status, sent_at FROM newsletter_campaigns WHERE id = 'c-rehearse'").get();
  assert.equal(campaign.status, "sent");
  assert.ok(campaign.sent_at);
  assert.equal(calls.length, 2, "the dry-run rows did not block real delivery");

  // settleCampaignStatus refuses to call a dry-run-only campaign sent.
  createCampaign(db, "c-dryonly", { status: "sending" });
  const { subscriberId } = await subscriber(db, lockEnv(db), "dryonly@example.invalid");
  db.db.prepare("INSERT INTO newsletter_deliveries (id, campaign_id, subscriber_id, email, status) VALUES ('dry-only', 'c-dryonly', ?, 'dryonly@example.invalid', 'dry_run')").run(subscriberId);
  const settled = await settleCampaignStatus(real, "c-dryonly", new Date());
  assert.equal(settled, "draft");
  assert.equal(db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-dryonly'").get().status, "draft");
});

test("tryout completion stored as epoch milliseconds counts as recent activity", async () => {
  const db = createLocalD1();
  const env = lockEnv(db);
  insertUser(db.db, { id: "recent-tryout", email: "recent@example.invalid" });
  insertUser(db.db, { id: "old-tryout", email: "old@example.invalid" });
  const now = Date.now();
  // Only an attempt row: no progress row, no session row.
  db.db.prepare("INSERT INTO skd_attempts (id, user_id, packet, started, finished) VALUES ('t1', 'recent-tryout', 1, ?, ?)").run(now - 3_600_000, now - 60_000);
  db.db.prepare("INSERT INTO skd_attempts (id, user_id, packet, started, finished) VALUES ('t2', 'old-tryout', 1, ?, ?)").run(now - 40 * 86_400_000, now - 35 * 86_400_000);
  await subscribeUser(env, { userId: "recent-tryout", email: "recent@example.invalid", source: "account_settings" });
  await subscribeUser(env, { userId: "old-tryout", email: "old@example.invalid", source: "account_settings" });

  const counts = await segmentCounts(env);
  assert.equal(counts.active_7d, 1, "a fresh tryout is active, not inactive");
  assert.equal(counts.inactive_30d, 1, "only the 35-day-old tryout is inactive");
  assert.equal(counts.completed_tryout, 2);

  const view = db.db.prepare("SELECT subscriber_id, last_seen FROM newsletter_audience ORDER BY last_seen DESC").all();
  assert.match(view[0].last_seen, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/, "last_seen is normalised to ISO text");
});

test("WhatsApp share link keeps UTM inside the URL, not on a new line", () => {
  const link = whatsappShareUrl("campaign_one");
  const decoded = decodeURIComponent(link.replace("https://wa.me/?text=", ""));
  assert.ok(decoded.startsWith(SHARE_MESSAGE.split("\n\n")[0]), "message text is preserved");
  assert.ok(!decoded.includes("\n?utm_"), "no stray UTM line after the link");
  assert.match(decoded, /https:\/\/belajarskd\.pages\.dev\/\?utm_source=newsletter&utm_medium=email&utm_campaign=campaign_one&utm_content=whatsapp_share/);
  assert.ok(decoded.includes("Yuk belajar bareng!"));

  const rendered = renderTemplate("referral", { name: "Aulia", site: ORIGIN, unsubscribeUrl: ORIGIN + "/newsletter.html?token=t" }, {});
  const waHref = rendered.html.match(/href="(https:\/\/wa\.me\/\?text=[^"]+)"/);
  assert.ok(waHref, "referral email contains a WhatsApp link");
  const waText = decodeURIComponent(waHref[1].replace("https://wa.me/?text=", ""));
  assert.ok(waText.includes("utm_campaign=referral"));
  assert.ok(waText.includes("utm_content=whatsapp_share"));
});

test("attribution script recovers UTM parameters carried through the login redirect", async () => {
  const { runInNewContext } = await import("node:vm");
  const source = readFileSync(new URL("../assets/attribution.js", import.meta.url), "utf8");
  const storage = new Map();
  const sandbox = {
    URL,
    URLSearchParams,
    location: { origin: ORIGIN, search: "?next=" + encodeURIComponent("/?utm_source=newsletter&utm_medium=email&utm_campaign=campaign_one&utm_content=cta_primary") },
    document: { referrer: "https://belajarskd.pages.dev/blog/" },
    localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) }
  };
  runInNewContext(source, sandbox);
  const saved = JSON.parse(storage.get("bskd.attribution"));
  assert.equal(saved.utm_source, "newsletter");
  assert.equal(saved.utm_campaign, "campaign_one");
  assert.equal(saved.utm_content, "cta_primary");
  assert.equal(saved.referrer_host, "belajarskd.pages.dev");

  // Direct landing still works, and first touch is never overwritten.
  const direct = new Map();
  const sandbox2 = {
    URL, URLSearchParams,
    location: { origin: ORIGIN, search: "?utm_source=newsletter&utm_campaign=weekly" },
    document: { referrer: "" },
    localStorage: { getItem: (key) => direct.get(key) ?? null, setItem: (key, value) => direct.set(key, value) }
  };
  runInNewContext(source, sandbox2);
  assert.equal(JSON.parse(direct.get("bskd.attribution")).utm_campaign, "weekly");
  runInNewContext(source, { ...sandbox2, location: { origin: ORIGIN, search: "?utm_campaign=other" } });
  assert.equal(JSON.parse(direct.get("bskd.attribution")).utm_campaign, "weekly");
});

test("delivered comes from the provider webhook, and unsubscribe is reported per campaign", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db);
  const { subscriberId } = await subscriber(db, env, "receipt@example.invalid");
  createCampaign(db, "c-campaign-stats");
  const campaign = { id: "c-campaign-stats", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" };
  await prepareRealSend(env, campaign, new Date());
  const batch = await processCampaignBatch(env, campaign, { limit: 5 });
  assert.equal(batch.sent, 1);
  assert.equal(calls.length, 1);

  let stats = await campaignStats(env, "c-campaign-stats");
  assert.equal(stats.accepted, 1, "provider accepted the message");
  assert.equal(stats.delivered, 0, "acceptance alone is not delivery");

  // Webhook: email.delivered for that provider message.
  const secretBytes = Buffer.from("resend-webhook-secret-for-tests");
  const secret = "whsec_" + secretBytes.toString("base64");
  const raw = JSON.stringify({ type: "email.delivered", data: { email_id: "msg-1", to: ["receipt@example.invalid"] } });
  const id = "evt-delivered-1";
  const timestamp = Math.floor(Date.now() / 1000);
  const key = await crypto.subtle.importKey("raw", secretBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(id + "." + timestamp + "." + raw));
  const delivered = await resendWebhook({
    request: new Request(ORIGIN + "/api/webhooks/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json", "svix-id": id, "svix-timestamp": String(timestamp), "svix-signature": "v1," + Buffer.from(new Uint8Array(signature)).toString("base64") },
      body: raw
    }),
    env: { ...env, RESEND_WEBHOOK_SECRET: secret }
  });
  assert.equal(delivered.status, 200);

  stats = await campaignStats(env, "c-campaign-stats");
  assert.equal(stats.delivered, 1);
  assert.equal(stats.accepted, 1);

  const subscriberRow = db.db.prepare("SELECT email FROM newsletter_subscribers WHERE id = ?").get(subscriberId);
  const token = await createUnsubscribeToken(subscriberId, env);
  const unsubscribed = await oneClickUnsubscribe({
    request: new Request(ORIGIN + "/api/newsletter/unsubscribe?token=" + encodeURIComponent(token), { method: "POST" }),
    env
  });
  assert.equal(unsubscribed.status, 200);
  assert.equal(db.db.prepare("SELECT status FROM newsletter_subscribers WHERE email = ?").get(subscriberRow.email).status, "unsubscribed");

  stats = await campaignStats(env, "c-campaign-stats");
  assert.equal(stats.unsubscribes, 1, "unsubscribe is attributed to the campaign that reached the subscriber");
  assert.equal(stats.unsubscribeRate, 100);
  const event = db.db.prepare("SELECT campaign_id, delivery_id FROM newsletter_events WHERE event_type = 'unsubscribe'").get();
  assert.equal(event.campaign_id, "c-campaign-stats");
  assert.ok(event.delivery_id);
});

// --- Round 3 review fixes -------------------------------------------------

test("attribution.js is the only new public asset; the rest of assets/ stays gated", async () => {
  const next = async () => new Response("ok", { status: 200 });
  for (const path of ["/assets/attribution.js", "/assets/daon.png", "/assets/newsletter.js"]) {
    const response = await middleware({ request: new Request(ORIGIN + path), env: {}, next });
    assert.equal(response.status, 200, path + " must load for anonymous visitors");
  }
  for (const path of ["/assets/app.js", "/assets/account.js".replace("account.js", "competition.js"), "/assets/admin-newsletter.js"]) {
    const response = await middleware({ request: new Request(ORIGIN + path), env: {}, next });
    assert.equal(response.status, 302, path + " must still require authentication");
  }

  // The login redirect keeps the UTM query so the public script can recover it.
  const redirect = await middleware({
    request: new Request(ORIGIN + "/?utm_source=newsletter&utm_campaign=campaign_one&utm_content=cta_primary"),
    env: {},
    next
  });
  assert.equal(redirect.status, 302);
  const location = new URL(redirect.headers.get("location"));
  assert.equal(location.searchParams.get("next"), "/?utm_source=newsletter&utm_campaign=campaign_one&utm_content=cta_primary");

  const { runInNewContext } = await import("node:vm");
  const source = readFileSync(new URL("../assets/attribution.js", import.meta.url), "utf8");
  const storage = new Map();
  runInNewContext(source, {
    URL, URLSearchParams,
    location: { origin: ORIGIN, search: location.search },
    document: { referrer: "" },
    localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) }
  });
  assert.equal(JSON.parse(storage.get("bskd.attribution")).utm_campaign, "campaign_one");
  assert.equal(JSON.parse(storage.get("bskd.attribution")).utm_content, "cta_primary");
});

test("a bounce from a later campaign never steals the unsubscribe from the email that was clicked", async (t) => {
  const db = createLocalD1();
  const env = realSendEnv(db);
  const { subscriberId, userId } = await subscriber(db, env, "two-campaigns@example.invalid", { displayName: "Dua" });

  // Campaign A: accepted by the provider and delivered.
  createCampaign(db, "c-a", { subject: "Campaign A" });
  const campaignA = { id: "c-a", segment: "all_subscribed", template: "campaign_one", subject: "Campaign A", content_json: "{}" };
  await prepareRealSend(env, campaignA, new Date());
  globalThis.fetch = async () => new Response(JSON.stringify({ id: "msg-a" }), { status: 200, headers: { "content-type": "application/json" } });
  const firstBatch = await processCampaignBatch(env, campaignA, { limit: 5 });
  assert.equal(firstBatch.sent, 1);
  const deliveryA = db.db.prepare("SELECT id, provider_message_id FROM newsletter_deliveries WHERE campaign_id = 'c-a'").get();
  assert.equal(deliveryA.provider_message_id, "msg-a");

  // Capture the links from the delivered HTML: both must carry the delivery id.
  const { preferencesUrl, oneClickUnsubscribeUrl } = await import("../functions/_lib/newsletter.js");
  const prefsA = await preferencesUrl(env, subscriberId, deliveryA.id);
  const oneClickA = await oneClickUnsubscribeUrl(env, subscriberId, deliveryA.id);
  assert.match(prefsA, /newsletter\.html\?token=/);
  assert.match(oneClickA, /\/api\/newsletter\/unsubscribe\?token=/);

  // Campaign B: the provider accepts, then the webhook marks it bounced.
  createCampaign(db, "c-b", { subject: "Campaign B" });
  const campaignB = { id: "c-b", segment: "all_subscribed", template: "welcome", subject: "Campaign B", content_json: "{}" };
  await prepareRealSend(env, campaignB, new Date());
  globalThis.fetch = async () => new Response(JSON.stringify({ id: "msg-b" }), { status: 200, headers: { "content-type": "application/json" } });
  const secondBatch = await processCampaignBatch(env, campaignB, { limit: 5 });
  assert.equal(secondBatch.sent, 1);
  db.db.prepare("UPDATE newsletter_deliveries SET status = 'bounced', sent_at = ? WHERE campaign_id = 'c-b'").run(new Date(Date.now() + 1000).toISOString());

  // One-click from campaign A's email.
  const token = new URL(oneClickA).searchParams.get("token");
  const response = await oneClickUnsubscribe({
    request: new Request(ORIGIN + "/api/newsletter/unsubscribe?token=" + encodeURIComponent(token), { method: "POST" }),
    env
  });
  assert.equal(response.status, 200);

  const events = db.db.prepare("SELECT campaign_id, delivery_id FROM newsletter_events WHERE event_type = 'unsubscribe'").all();
  assert.equal(events.length, 1);
  assert.equal(events[0].campaign_id, "c-a", "attributed to the clicked campaign, not the bounced one");
  assert.equal(events[0].delivery_id, deliveryA.id);
  assert.equal((await campaignStats(env, "c-a")).unsubscribes, 1);
  assert.equal((await campaignStats(env, "c-b")).unsubscribes, 0);

  // The opt-out is global: other campaigns cannot reach the address either.
  const { subscriberDeliverable } = await import("../functions/_lib/newsletter.js");
  assert.equal((await subscriberDeliverable(env, subscriberId)).ok, false);
  assert.equal(db.db.prepare("SELECT status FROM newsletter_subscribers WHERE id = ?").get(subscriberId).status, "unsubscribed");
  assert.equal(db.db.prepare("SELECT user_id FROM newsletter_subscribers WHERE id = ?").get(subscriberId).user_id, userId);
});

test("footer link attributes too, legacy tokens stay valid, and account settings never pins a campaign", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db);
  const { subscriberId } = await subscriber(db, env, "footer@example.invalid");

  createCampaign(db, "c-footer");
  await prepareRealSend(env, { id: "c-footer", segment: "all_subscribed" }, new Date());
  const { preferencesUrl } = await import("../functions/_lib/newsletter.js");
  // Capture the actual footer link produced while rendering the message.
  db.db.prepare("UPDATE newsletter_campaigns SET template = 'welcome', subject = 'S', content_json = '{}' WHERE id = 'c-footer'").run();
  const { processCampaignBatch: sendBatch } = await import("../functions/_lib/newsletter.js");
  await sendBatch(env, { id: "c-footer", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" }, { limit: 5 });
  assert.equal(calls.length, 1);
  const unsubHref = calls[0].body.html.match(/href="(https:\/\/belajarskd\.pages\.dev\/newsletter\.html\?token=[^"]+)"/)[1].replaceAll("&amp;", "&");
  const footerToken = new URL(unsubHref).searchParams.get("token");
  const { verifyUnsubscribeToken } = await import("../functions/_lib/newsletter.js");
  const verified = await verifyUnsubscribeToken(footerToken, env);
  assert.equal(verified.subscriberId, subscriberId);
  assert.ok(verified.deliveryId, "footer token carries the delivery id");

  const legacy = await (await import("../functions/_lib/newsletter.js")).createUnsubscribeToken(subscriberId, env);
  assert.equal((await verifyUnsubscribeToken(legacy, env)).deliveryId, null);

  // Legacy one-click still works and falls back to the accepted delivery.
  const legacyResponse = await oneClickUnsubscribe({
    request: new Request(ORIGIN + "/api/newsletter/unsubscribe?token=" + encodeURIComponent(legacy), { method: "POST" }),
    env
  });
  assert.equal(legacyResponse.status, 200);
  const legacyEvents = db.db.prepare("SELECT campaign_id FROM newsletter_events WHERE event_type = 'unsubscribe'").all();
  assert.equal(legacyEvents.length, 1);
  assert.equal(legacyEvents[0].campaign_id, "c-footer");

  // Account settings opt-out (fresh subscriber) records no campaign attribution.
  const other = await subscriber(db, env, "settings@example.invalid");
  createCampaign(db, "c-settings");
  await prepareRealSend(env, { id: "c-settings", segment: "all_subscribed" }, new Date());
  await sendBatch(env, { id: "c-settings", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" }, { limit: 5 });
  const cookie = await createSessionCookie(other.userId, env);
  const { onRequestPost: consentPost } = await import("../functions/api/newsletter/consent.js");
  const settingsResponse = await consentPost({
    request: new Request(ORIGIN + "/api/newsletter/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie },
      body: JSON.stringify({ subscribed: false })
    }),
    env
  });
  assert.equal(settingsResponse.status, 200);
  const settingsEvents = db.db.prepare(
    "SELECT COUNT(*) AS total FROM newsletter_events e JOIN newsletter_subscribers s ON s.id = e.subscriber_id WHERE e.event_type = 'unsubscribe' AND s.email = 'settings@example.invalid'"
  ).get();
  assert.equal(Number(settingsEvents.total), 0, "account settings opt-out is global and not pinned to a campaign");
  assert.ok(preferencesUrl);

  // Idempotent: clicking the same campaign link again adds no second event.
  const repeat = await oneClickUnsubscribe({
    request: new Request(ORIGIN + "/api/newsletter/unsubscribe?token=" + encodeURIComponent(footerToken), { method: "POST" }),
    env
  });
  assert.equal(repeat.status, 200);
  assert.equal(db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_events WHERE event_type = 'unsubscribe'").get().total, 1);
});

test("campaign outcome classification covers success, partial, failed, skipped and empty", async (t) => {
  const { classifyCampaignOutcome } = await import("../functions/_lib/newsletter.js");
  assert.equal(classifyCampaignOutcome({ accepted: 3, failed: 0, skipped: 0, pending: 0, dry: 0, real: 3 }), "sent");
  assert.equal(classifyCampaignOutcome({ accepted: 2, failed: 1, skipped: 0, pending: 0, dry: 0, real: 3 }), "partial");
  assert.equal(classifyCampaignOutcome({ accepted: 0, failed: 3, skipped: 0, pending: 0, dry: 0, real: 3 }), "failed");
  assert.equal(classifyCampaignOutcome({ accepted: 0, failed: 0, skipped: 3, pending: 0, dry: 0, real: 3 }), "skipped");
  assert.equal(classifyCampaignOutcome({ accepted: 0, failed: 0, skipped: 0, pending: 0, dry: 0, real: 0 }), "empty");
  assert.equal(classifyCampaignOutcome({ accepted: 1, failed: 0, skipped: 0, pending: 1, dry: 0, real: 1 }), "sending");
  assert.equal(classifyCampaignOutcome({ accepted: 0, failed: 0, skipped: 0, pending: 0, dry: 2, real: 0 }), "draft");

  // 100% permanent failure: never marked sent, no sent_at.
  stubProvider(t, [() => new Response("invalid recipient", { status: 400 })]);
  const db = createLocalD1();
  const env = realSendEnv(db);
  for (let i = 0; i < 2; i += 1) await subscriber(db, env, "failall" + i + "@example.invalid");
  createCampaign(db, "c-failall");
  const failedCampaign = { id: "c-failall", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" };
  await prepareRealSend(env, failedCampaign, new Date());
  const failedBatch = await processCampaignBatch(env, failedCampaign, { limit: 10 });
  assert.equal(failedBatch.sent, 0);
  assert.equal(failedBatch.failed, 2);
  const failedStatus = await settleCampaignStatus(env, "c-failall");
  assert.equal(failedStatus, "failed");
  const failedRow = db.db.prepare("SELECT status, sent_at FROM newsletter_campaigns WHERE id = 'c-failall'").get();
  assert.equal(failedRow.status, "failed");
  assert.equal(failedRow.sent_at, null);
  const failedStats = await campaignStats(env, "c-failall");
  assert.equal(failedStats.accepted, 0);
  assert.equal(failedStats.delivered, 0);

  // Partial: one recipient succeeds, one gets a hard 400.
  const partialDb = createLocalD1();
  const partialEnv = realSendEnv(partialDb);
  await subscriber(partialDb, partialEnv, "good@example.invalid");
  await subscriber(partialDb, partialEnv, "bad@example.invalid");
  createCampaign(partialDb, "c-partial");
  const partialCampaign = { id: "c-partial", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" };
  await prepareRealSend(partialEnv, partialCampaign, new Date());
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options = {}) => {
    const payload = JSON.parse(options.body);
    if (payload.to[0] === "bad@example.invalid") return new Response("invalid", { status: 400 });
    return new Response(JSON.stringify({ id: "msg-partial" }), { status: 200, headers: { "content-type": "application/json" } });
  };
  t.after(() => { globalThis.fetch = originalFetch; });
  const partialBatch = await processCampaignBatch(partialEnv, partialCampaign, { limit: 10 });
  assert.equal(partialBatch.sent, 1);
  assert.equal(partialBatch.failed, 1);
  assert.equal(await settleCampaignStatus(partialEnv, "c-partial"), "partial");

  // All skipped (unsubscribed before sending): status skipped, nothing sent.
  const skipDb = createLocalD1();
  const skipEnv = realSendEnv(skipDb);
  const skipSub = await subscriber(skipDb, skipEnv, "skipme@example.invalid");
  createCampaign(skipDb, "c-skip");
  const skipCampaign = { id: "c-skip", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" };
  await prepareRealSend(skipEnv, skipCampaign, new Date());
  skipDb.db.prepare("UPDATE newsletter_subscribers SET status = 'unsubscribed' WHERE id = ?").run(skipSub.subscriberId);
  const skipBatch = await processCampaignBatch(skipEnv, skipCampaign, { limit: 5 });
  assert.equal(skipBatch.sent, 0);
  assert.equal(skipBatch.skipped, 1);
  assert.equal(await settleCampaignStatus(skipEnv, "c-skip"), "skipped");

  // Empty audience: no delivery rows at all.
  const emptyDb = createLocalD1();
  const emptyEnv = realSendEnv(emptyDb);
  createCampaign(emptyDb, "c-empty");
  const emptyCampaign = { id: "c-empty", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" };
  assert.equal(await prepareRealSend(emptyEnv, emptyCampaign, new Date()), 0);
  await processCampaignBatch(emptyEnv, emptyCampaign, { limit: 5 });
  assert.equal(await settleCampaignStatus(emptyEnv, "c-empty"), "empty");
});

test("pending retry keeps the campaign sending, and pause/cancel are never overwritten by finalisation", async (t) => {
  stubProvider(t, [() => new Response("upstream down", { status: 503 })]);
  const db = createLocalD1();
  const env = realSendEnv(db);
  await subscriber(db, env, "pending@example.invalid");
  createCampaign(db, "c-pending");
  const campaign = { id: "c-pending", segment: "all_subscribed", template: "welcome", subject: "S", content_json: "{}" };
  await prepareRealSend(env, campaign, new Date());
  await processCampaignBatch(env, campaign, { limit: 5, random: () => 0 });
  assert.equal(await settleCampaignStatus(env, "c-pending"), "sending", "retry pending is not a final state");

  db.db.prepare("UPDATE newsletter_campaigns SET status = 'paused' WHERE id = 'c-pending'").run();
  assert.equal(await settleCampaignStatus(env, "c-pending"), "paused");
  assert.equal(db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-pending'").get().status, "paused");

  db.db.prepare("UPDATE newsletter_campaigns SET status = 'cancelled' WHERE id = 'c-pending'").run();
  assert.equal(await settleCampaignStatus(env, "c-pending"), "cancelled");
  assert.equal(db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-pending'").get().status, "cancelled");

  // Send endpoint reports the classified status.
  const partialDb = createLocalD1();
  insertUser(partialDb.db, { id: "admin-1", email: "admin@example.invalid" });
  const partialEnv = realSendEnv(partialDb);
  const cookie = await createSessionCookie("admin-1", partialEnv);
  await subscriber(partialDb, partialEnv, "ok1@example.invalid");
  await subscriber(partialDb, partialEnv, "bad1@example.invalid");
  createCampaign(partialDb, "c-api-partial", { status: "draft" });
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options = {}) => {
    const payload = JSON.parse(options.body);
    if (payload.to[0] === "bad1@example.invalid") return new Response("invalid", { status: 400 });
    return new Response(JSON.stringify({ id: "msg-api" }), { status: 200, headers: { "content-type": "application/json" } });
  };
  t.after(() => { globalThis.fetch = originalFetch; });
  const response = await campaignSend({
    request: new Request(ORIGIN + "/api/admin/newsletter/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie },
      body: JSON.stringify({ campaign_id: "c-api-partial", limit: 10 })
    }),
    env: partialEnv
  });
  const body = await response.json();
  assert.equal(body.status, "partial");
  assert.equal(body.sent, 1);
  assert.equal(body.failed, 1);
  assert.equal(body.stats.accepted, 1);
  assert.equal(body.stats.delivered, 0);
});

// --- Round 4 review fixes -------------------------------------------------

test("terminal campaigns (partial, failed, empty, skipped, sent, cancelled) cannot be sent again", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db);
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const cookie = await createSessionCookie("admin-1", env);
  await subscriber(db, env, "terminal@example.invalid");

  for (const status of ["partial", "failed", "empty", "skipped", "sent", "cancelled"]) {
    createCampaign(db, "c-" + status, { status });
    const deliveryStatus = ["partial", "sent"].includes(status) ? "sent" : "skipped";
    db.db.prepare("INSERT INTO newsletter_deliveries (id, campaign_id, subscriber_id, email, status, sent_at) VALUES (?, ?, (SELECT id FROM newsletter_subscribers LIMIT 1), 'terminal@example.invalid', ?, ?)")
      .run("d-" + status, "c-" + status, deliveryStatus, new Date().toISOString());
    const response = await campaignSend({
      request: new Request(ORIGIN + "/api/admin/newsletter/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie },
        body: JSON.stringify({ campaign_id: "c-" + status, limit: 10 })
      }),
      env
    });
    assert.equal(response.status, 409, status + " must be rejected");
    const row = db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = ?").get("c-" + status);
    assert.equal(row.status, status, status + " status must stay unchanged");
  }
  assert.equal(calls.length, 0, "no provider call for terminal campaigns");

  // Duplicate remains the supported way to retry a finished campaign.
  const duplicated = await campaignPatch({
    request: new Request(ORIGIN + "/api/admin/newsletter/campaigns/c-failed", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie },
      body: JSON.stringify({ action: "duplicate" })
    }),
    env,
    params: { id: "c-failed" }
  });
  assert.equal(duplicated.status, 201);
  const copy = db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = ?").get((await duplicated.json()).id);
  assert.equal(copy.status, "draft");
});

test("a campaign cancelled while a batch is running stays cancelled, not paused", async (t) => {
  const db = createLocalD1();
  const env = realSendEnv(db);
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const cookie = await createSessionCookie("admin-1", env);
  for (let i = 0; i < 3; i += 1) await subscriber(db, env, "cancel" + i + "@example.invalid");
  createCampaign(db, "c-cancel-live", { status: "draft" });

  let providerCalls = 0;
  const original = globalThis.fetch;
  globalThis.fetch = async () => {
    providerCalls += 1;
    // Operator cancels from another tab right after the first send completes.
    db.db.prepare("UPDATE newsletter_campaigns SET status = 'cancelled' WHERE id = 'c-cancel-live'").run();
    return new Response(JSON.stringify({ id: "msg-cancel-" + providerCalls }), { status: 200, headers: { "content-type": "application/json" } });
  };
  t.after(() => { globalThis.fetch = original; });

  const response = await campaignSend({
    request: new Request(ORIGIN + "/api/admin/newsletter/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie },
      body: JSON.stringify({ campaign_id: "c-cancel-live", limit: 10 })
    }),
    env
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(providerCalls, 1, "the in-flight delivery finished, the rest stopped");
  assert.equal(body.status, "cancelled");
  assert.equal(db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-cancel-live'").get().status, "cancelled");

  // A subsequent send attempt on the cancelled campaign is rejected as terminal.
  const retry = await campaignSend({
    request: new Request(ORIGIN + "/api/admin/newsletter/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie },
      body: JSON.stringify({ campaign_id: "c-cancel-live", limit: 10 })
    }),
    env
  });
  assert.equal(retry.status, 409);
  assert.equal(providerCalls, 1);
});

// --- Round 5 review fix: cancel/pause right before a send starts ---------

function racedDb(db, predicate, effect) {
  const wrap = (sql) => {
    const statement = db.prepare(sql);
    const state = { args: [], fired: false };
    const bound = {
      bind(...args) { state.args = args; return bound; },
      async first() { return statement.bind(...state.args).first(); },
      async all() { return statement.bind(...state.args).all(); },
      async run() {
        if (!state.fired && predicate(sql, state.args)) {
          state.fired = true;
          effect(sql, state.args);
        }
        return statement.bind(...state.args).run();
      }
    };
    return bound;
  };
  return { prepare: wrap, batch: db.batch.bind(db), exec: db.exec.bind(db) };
}

test("a cancel arriving between the read and the claim blocks a real send", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db);
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const cookie = await createSessionCookie("admin-1", env);
  await subscriber(db, env, "precancel@example.invalid");
  createCampaign(db, "c-precancel", { status: "draft" });

  // Another request cancels the campaign at the exact moment the send claims it.
  const raced = racedDb(db, (sql) => sql.includes("UPDATE newsletter_campaigns SET status = 'sending'"), () => {
    db.db.prepare("UPDATE newsletter_campaigns SET status = 'cancelled' WHERE id = 'c-precancel'").run();
  });

  const response = await campaignSend({
    request: new Request(ORIGIN + "/api/admin/newsletter/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie },
      body: JSON.stringify({ campaign_id: "c-precancel", limit: 10 })
    }),
    env: { ...env, DB: raced }
  });
  assert.equal(response.status, 409, "claim fails and the request stops");
  assert.equal(calls.length, 0, "nothing was sent");
  assert.equal(db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-precancel'").get().status, "cancelled");
  assert.equal(db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_deliveries WHERE campaign_id = 'c-precancel'").get().total, 0, "nothing was even queued");
});

test("a cancel arriving before a dry-run keeps the campaign cancelled, not draft", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = lockEnv(db);
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const cookie = await createSessionCookie("admin-1", env);
  await subscriber(db, env, "predry@example.invalid");
  createCampaign(db, "c-predry", { status: "scheduled" });
  db.db.prepare("UPDATE newsletter_campaigns SET scheduled_at = ? WHERE id = 'c-predry'").run(new Date(Date.now() + 3600_000).toISOString());

  const raced = racedDb(db, (sql) => sql.includes("UPDATE newsletter_campaigns SET status = 'sending'"), () => {
    db.db.prepare("UPDATE newsletter_campaigns SET status = 'cancelled' WHERE id = 'c-predry'").run();
  });

  const response = await campaignSend({
    request: new Request(ORIGIN + "/api/admin/newsletter/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie },
      body: JSON.stringify({ campaign_id: "c-predry", limit: 10 })
    }),
    env: { ...env, DB: raced }
  });
  assert.equal(response.status, 409);
  assert.equal(db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-predry'").get().status, "cancelled", "stays cancelled, never reset to draft or scheduled");
  assert.equal(calls.length, 0);
});

test("a cancel during a running dry-run rehearsal is not overwritten by the restore step", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = lockEnv(db);
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const cookie = await createSessionCookie("admin-1", env);
  await subscriber(db, env, "middry@example.invalid");
  createCampaign(db, "c-middry", { status: "draft" });

  const raced = racedDb(db, (sql) => sql.includes("UPDATE newsletter_deliveries SET status = 'dry_run'"), () => {
    db.db.prepare("UPDATE newsletter_campaigns SET status = 'cancelled' WHERE id = 'c-middry'").run();
  });

  const response = await campaignSend({
    request: new Request(ORIGIN + "/api/admin/newsletter/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie },
      body: JSON.stringify({ campaign_id: "c-middry", limit: 10 })
    }),
    env: { ...env, DB: raced }
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.dryRun, true);
  assert.equal(body.status, "cancelled", "reported status reflects the cancel, not the draft restore");
  assert.equal(db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-middry'").get().status, "cancelled");
  assert.equal(calls.length, 0);
});

test("scheduler skips a scheduled campaign cancelled between its query and its claim", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const secret = "scheduler-secret-0123456789";
  const env = realSendEnv(db, { NEWSLETTER_SCHEDULER_ENABLED: "true", NEWSLETTER_SCHEDULER_SECRET: secret });
  await subscriber(db, env, "schedcancel@example.invalid");
  createCampaign(db, "c-schedcancel", { status: "scheduled" });
  db.db.prepare("UPDATE newsletter_campaigns SET scheduled_at = ? WHERE id = 'c-schedcancel'").run(new Date(Date.now() - 60_000).toISOString());

  const raced = racedDb(db, (sql) => sql.includes("UPDATE newsletter_campaigns SET status = 'sending'"), () => {
    db.db.prepare("UPDATE newsletter_campaigns SET status = 'cancelled' WHERE id = 'c-schedcancel'").run();
  });

  const response = await schedulerTick({
    request: new Request(ORIGIN + "/api/newsletter/scheduler/tick", { method: "POST", headers: { Authorization: "Bearer " + secret } }),
    env: { ...env, DB: raced }
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.results[0].stopped, "status_changed");
  assert.equal(body.results[0].sent, 0);
  assert.equal(calls.length, 0, "no email sent for the cancelled campaign");
  assert.equal(db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-schedcancel'").get().status, "cancelled");
});

// --- Round 6 review note: pause racing the delivery claim ----------------

test("a pause landing at the delivery claim stops the batch before any email is sent", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db);
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const cookie = await createSessionCookie("admin-1", env);
  for (let i = 0; i < 2; i += 1) await subscriber(db, env, "claimpause" + i + "@example.invalid");
  createCampaign(db, "c-claimpause", { status: "draft" });

  // The admin presses Pause at the exact moment the worker claims the first
  // queued recipient (after the campaign was already marked sending).
  const raced = racedDb(db, (sql) => sql.includes("SET status = 'processing'"), () => {
    db.db.prepare("UPDATE newsletter_campaigns SET status = 'paused' WHERE id = 'c-claimpause'").run();
  });

  const response = await campaignSend({
    request: new Request(ORIGIN + "/api/admin/newsletter/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie },
      body: JSON.stringify({ campaign_id: "c-claimpause", limit: 10 })
    }),
    env: { ...env, DB: raced }
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(calls.length, 0, "no email may reach the provider once the campaign is paused");
  assert.equal(body.status, "paused");
  assert.equal(db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-claimpause'").get().status, "paused");

  const rows = db.db.prepare("SELECT status FROM newsletter_deliveries WHERE campaign_id = 'c-claimpause'").all();
  assert.ok(rows.every((row) => row.status === "queued"), "the recipient stays queued, not processing");
});

test("a cancel landing at the delivery claim stops the batch and leaves nothing processing", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db);
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const cookie = await createSessionCookie("admin-1", env);
  await subscriber(db, env, "claimcancel@example.invalid");
  createCampaign(db, "c-claimcancel", { status: "draft" });

  const raced = racedDb(db, (sql) => sql.includes("SET status = 'processing'"), () => {
    db.db.prepare("UPDATE newsletter_campaigns SET status = 'cancelled' WHERE id = 'c-claimcancel'").run();
  });

  const response = await campaignSend({
    request: new Request(ORIGIN + "/api/admin/newsletter/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: cookie },
      body: JSON.stringify({ campaign_id: "c-claimcancel", limit: 10 })
    }),
    env: { ...env, DB: raced }
  });
  const body = await response.json();
  assert.equal(calls.length, 0);
  assert.equal(body.status, "cancelled");
  assert.equal(db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-claimcancel'").get().status, "cancelled");
});
