import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

globalThis.crypto ??= webcrypto;

import { createLocalD1, insertUser } from "./d1-shim.mjs";
import { createSessionCookie } from "../functions/_lib/auth.js";
import {
  enqueueDeliveries,
  processCampaignBatch,
  remainingQueued,
  subscribeUser
} from "../functions/_lib/newsletter.js";
import { evaluateNewsletterConfig } from "../functions/_lib/newsletter-config.js";
import { sendVerificationEmail } from "../functions/_lib/email.js";
import { onRequestPost as campaignSend } from "../functions/api/admin/newsletter/send.js";
import { onRequestPost as schedulerTick } from "../functions/api/newsletter/scheduler/tick.js";

const ORIGIN = "https://belajarskd.pages.dev";
const SESSION_SECRET = "newsletter-quota-session-secret-".repeat(2);
const SCHEDULER_SECRET = "scheduler-secret-0123456789";

function realSendEnv(db, overrides = {}) {
  return {
    DB: db,
    SESSION_SECRET,
    NEWSLETTER_TOKEN_SECRET: "newsletter-quota-token-secret",
    NEWSLETTER_ENABLED: "true",
    NEWSLETTER_SEND_ENABLED: "true",
    NEWSLETTER_DRY_RUN: "false",
    NEWSLETTER_ADMIN_USER_IDS: "admin-1",
    PUBLIC_APP_URL: ORIGIN,
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>",
    NEWSLETTER_DAILY_QUOTA: "10",
    NEWSLETTER_TRANSACTIONAL_RESERVE: "0",
    ...overrides
  };
}

let fixture = 0;
async function subscriber(db, env, email) {
  fixture += 1;
  const userId = "u-" + fixture;
  insertUser(db.db, { id: userId, email, displayName: "Peserta " + fixture, verified: true });
  const result = await subscribeUser(env, { userId, email, source: "account_settings" });
  assert.equal(result.ok, true);
  return result.subscriberId;
}

function createCampaign(db, id, status = "sending") {
  db.db.prepare(
    "INSERT INTO newsletter_campaigns (id, name, template, subject, preheader, segment, status) VALUES (?, ?, 'welcome', ?, '', 'all_subscribed', ?)"
  ).run(id, "Campaign " + id, "Subjek " + id, status);
  return { id, segment: "all_subscribed", template: "welcome", subject: "Subjek " + id, content_json: "{}" };
}

function stubProvider(t) {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), body: options.body ? JSON.parse(options.body) : null });
    return new Response(JSON.stringify({ id: "msg-" + calls.length }), { status: 200, headers: { "content-type": "application/json" } });
  };
  t.after(() => { globalThis.fetch = original; });
  return calls;
}

function todayStartIso(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
}

function todayKey(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

test("an invalid NEWSLETTER_DAILY_QUOTA stops sending before any claim or provider call", async (t) => {
  const calls = stubProvider(t);
  for (const invalid of ["abc", "10abc", "0", "-1", "1.5", "1e2", "Infinity", "10.0", "12 x", "0x10"]) {
    const db = createLocalD1();
    const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: invalid });
    await subscriber(db, env, "invalid" + fixture + "@example.invalid");
    const campaign = createCampaign(db, "c-invalid");
    await enqueueDeliveries(env, campaign);
    const before = calls.length;

    const result = await processCampaignBatch(env, campaign, { limit: 10 });
    assert.equal(result.blocked, "invalid_quota", "value " + JSON.stringify(invalid));
    assert.equal(result.processed, 0, "value " + JSON.stringify(invalid));
    assert.equal(result.sent, 0);
    assert.equal(calls.length, before, "no provider call for " + JSON.stringify(invalid));
    assert.equal(await remainingQueued(env, "c-invalid"), 1, "delivery stays queued");
    const row = db.db.prepare("SELECT status, claim_id FROM newsletter_deliveries WHERE campaign_id = 'c-invalid'").get();
    assert.equal(row.status, "queued", "row was never claimed");
    assert.equal(row.claim_id, null);
  }
});

test("an invalid quota override stops sending even when the env quota is valid", async (t) => {
  const calls = stubProvider(t);
  for (const override of ["abc", 0, -3, 1.5, "2x"]) {
    const db = createLocalD1();
    const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "10" });
    await subscriber(db, env, "override" + fixture + "@example.invalid");
    const campaign = createCampaign(db, "c-override");
    await enqueueDeliveries(env, campaign);

    const result = await processCampaignBatch(env, campaign, { limit: 10, dailyQuota: override });
    assert.equal(result.blocked, "invalid_quota", "override " + JSON.stringify(override));
    assert.equal(result.processed, 0);
    assert.equal(calls.length, 0);
    const row = db.db.prepare("SELECT status FROM newsletter_deliveries WHERE campaign_id = 'c-override'").get();
    assert.equal(row.status, "queued");
  }
});

test("an invalid quota blocks the manual send endpoint before the campaign is claimed", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  insertUser(db.db, { id: "admin-1", email: "admin@example.invalid" });
  const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "abc" });
  const cookie = await createSessionCookie("admin-1", env);
  await subscriber(db, env, "manual@example.invalid");
  createCampaign(db, "c-manual", "draft");

  const response = await campaignSend({
    request: new Request(ORIGIN + "/api/admin/newsletter/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie, Origin: ORIGIN },
      body: JSON.stringify({ campaign_id: "c-manual", limit: 10 })
    }),
    env
  });
  assert.equal(response.status, 503);
  assert.equal(calls.length, 0, "no provider call");
  const campaign = db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-manual'").get();
  assert.equal(campaign.status, "draft", "status untouched");
  const deliveries = db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_deliveries WHERE campaign_id = 'c-manual'").get();
  assert.equal(Number(deliveries.total), 0, "nothing was enqueued");
});

test("an invalid quota blocks the scheduler endpoint before any campaign is claimed", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db, {
    NEWSLETTER_DAILY_QUOTA: "abc",
    NEWSLETTER_SCHEDULER_ENABLED: "true",
    NEWSLETTER_SCHEDULER_SECRET: SCHEDULER_SECRET
  });
  await subscriber(db, env, "scheduled@example.invalid");
  createCampaign(db, "c-sup", "scheduled");
  db.db.prepare("UPDATE newsletter_campaigns SET scheduled_at = ? WHERE id = 'c-sup'").run(new Date(Date.now() - 60_000).toISOString());

  const response = await schedulerTick({
    request: new Request(ORIGIN + "/api/newsletter/scheduler/tick", {
      method: "POST",
      headers: { Authorization: "Bearer " + SCHEDULER_SECRET }
    }),
    env
  });
  assert.equal(response.status, 503);
  assert.equal(calls.length, 0);
  const campaign = db.db.prepare("SELECT status FROM newsletter_campaigns WHERE id = 'c-sup'").get();
  assert.equal(campaign.status, "scheduled", "campaign status untouched");
  const deliveries = db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_deliveries WHERE campaign_id = 'c-sup'").get();
  assert.equal(Number(deliveries.total), 0);
});

test("quota and reserve validation is shared by the preflight", () => {
  const invalidQuota = evaluateNewsletterConfig({ NEWSLETTER_DAILY_QUOTA: "abc" });
  assert.equal(invalidQuota.ok, false);
  assert.ok(invalidQuota.errors.some((line) => line.includes("NEWSLETTER_DAILY_QUOTA")));
  assert.equal(invalidQuota.summary.quotaValid, false);

  const invalidReserve = evaluateNewsletterConfig({ NEWSLETTER_DAILY_QUOTA: "100", NEWSLETTER_TRANSACTIONAL_RESERVE: "abc" });
  assert.equal(invalidReserve.ok, false);
  assert.ok(invalidReserve.errors.some((line) => line.includes("NEWSLETTER_TRANSACTIONAL_RESERVE")));

  const reserveTooLarge = evaluateNewsletterConfig({ NEWSLETTER_DAILY_QUOTA: "10", NEWSLETTER_TRANSACTIONAL_RESERVE: "10" });
  assert.equal(reserveTooLarge.ok, false);

  const boundary = evaluateNewsletterConfig({ NEWSLETTER_DAILY_QUOTA: "1", NEWSLETTER_TRANSACTIONAL_RESERVE: "0" });
  assert.equal(boundary.ok, true);
  assert.equal(boundary.summary.dailyQuota, 1);
  assert.equal(boundary.summary.newsletterAllowance, 1);

  const defaults = evaluateNewsletterConfig({});
  assert.equal(defaults.ok, true);
  assert.equal(defaults.summary.dailyQuota, 100);
  assert.equal(defaults.summary.transactionalReserve, 20);
  assert.equal(defaults.summary.newsletterAllowance, 80);
});

test("boundary quota of one allows exactly one delivery and then stops", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "1", NEWSLETTER_TRANSACTIONAL_RESERVE: "0" });
  for (let i = 0; i < 3; i += 1) await subscriber(db, env, "boundary" + i + "@example.invalid");
  const campaign = createCampaign(db, "c-boundary");
  await enqueueDeliveries(env, campaign);

  const first = await processCampaignBatch(env, campaign, { limit: 10 });
  assert.equal(first.sent, 1);
  assert.equal(first.quotaReached, true);
  assert.equal(calls.length, 1);

  const second = await processCampaignBatch(env, campaign, { limit: 10 });
  assert.equal(second.sent, 0);
  assert.equal(second.quotaReached, true);
  assert.equal(calls.length, 1);
  assert.equal(await remainingQueued(env, "c-boundary"), 2);
});

test("parallel workers never exceed the shared allowance", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "2", NEWSLETTER_TRANSACTIONAL_RESERVE: "0" });
  for (let i = 0; i < 5; i += 1) await subscriber(db, env, "par" + i + "@example.invalid");
  const campaign = createCampaign(db, "c-par");
  await enqueueDeliveries(env, campaign);
  const now = new Date();

  await Promise.all([
    processCampaignBatch(env, campaign, { limit: 10, now }),
    processCampaignBatch(env, campaign, { limit: 10, now }),
    processCampaignBatch(env, campaign, { limit: 10, now })
  ]);
  assert.equal(calls.length, 2, "exactly the allowance was sent across three parallel workers");
  assert.equal(await remainingQueued(env, "c-par"), 3);
});

test("the transactional reserve cannot be bypassed by a quota override", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "3", NEWSLETTER_TRANSACTIONAL_RESERVE: "1" });
  for (let i = 0; i < 5; i += 1) await subscriber(db, env, "reserve" + i + "@example.invalid");
  const campaign = createCampaign(db, "c-reserve");
  await enqueueDeliveries(env, campaign);

  const raised = await processCampaignBatch(env, campaign, { limit: 10, dailyQuota: 500 });
  assert.equal(raised.sent, 2, "reserved slot is kept even when the override asks for more");
  assert.equal(raised.quotaReached, true);
  assert.equal(calls.length, 2);

  const lowered = await processCampaignBatch(env, campaign, { limit: 10, dailyQuota: 1 });
  assert.equal(lowered.sent, 0, "an override below the reserve leaves no newsletter allowance");
  assert.equal(calls.length, 2);
});

test("transactional usage recorded today reduces the newsletter allowance", async (t) => {
  const db = createLocalD1();
  const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "5", NEWSLETTER_TRANSACTIONAL_RESERVE: "1" });
  for (let i = 0; i < 4; i += 1) await subscriber(db, env, "shared" + i + "@example.invalid");
  const campaign = createCampaign(db, "c-shared");
  await enqueueDeliveries(env, campaign);

  let calls = 0;
  const original = globalThis.fetch;
  globalThis.fetch = async () => {
    calls += 1;
    if (calls === 1) {
      // Verification/reset email lands in the middle of the newsletter batch:
      // 5 quota - 1 reserve - 2 transactional leaves room for only 2 sends.
      db.db.prepare(
        "INSERT INTO newsletter_quota_usage (day, transactional_sent) VALUES (?, 2) " +
        "ON CONFLICT(day) DO UPDATE SET transactional_sent = transactional_sent + 2"
      ).run(todayKey());
    }
    return new Response(JSON.stringify({ id: "msg-" + calls }), { status: 200, headers: { "content-type": "application/json" } });
  };
  t.after(() => { globalThis.fetch = original; });

  const result = await processCampaignBatch(env, campaign, { limit: 10 });
  assert.equal(result.sent, 2, "5 quota - 1 reserve - 2 mid-batch transactional = 2");
  assert.equal(result.quotaReached, true);
  assert.equal(calls, 2);
});

test("when the transactional counter is unavailable only the static reserve applies", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  db.db.exec("DROP TABLE newsletter_quota_usage");
  const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "5", NEWSLETTER_TRANSACTIONAL_RESERVE: "1" });
  for (let i = 0; i < 6; i += 1) await subscriber(db, env, "fallback" + i + "@example.invalid");
  const campaign = createCampaign(db, "c-fallback");
  await enqueueDeliveries(env, campaign);

  const result = await processCampaignBatch(env, campaign, { limit: 10 });
  assert.equal(result.blocked, null);
  assert.equal(result.sent, 4, "5 quota - 1 reserve");
  assert.equal(result.quotaReached, true);
  assert.equal(calls.length, 4);
});

test("a sent delivery that later bounces or complains still consumes today's quota", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "2", NEWSLETTER_TRANSACTIONAL_RESERVE: "0" });
  for (let i = 0; i < 5; i += 1) await subscriber(db, env, "bounce" + i + "@example.invalid");
  const campaign = createCampaign(db, "c-bounce");
  await enqueueDeliveries(env, campaign);
  const now = new Date();

  const first = await processCampaignBatch(env, campaign, { limit: 10, now });
  assert.equal(first.sent, 2);
  assert.equal(calls.length, 2);

  db.db.prepare("UPDATE newsletter_deliveries SET status = 'bounced' WHERE campaign_id = 'c-bounce' AND status = 'sent' AND rowid = (SELECT MIN(rowid) FROM newsletter_deliveries WHERE campaign_id = 'c-bounce' AND status = 'sent')").run();
  db.db.prepare("UPDATE newsletter_deliveries SET status = 'complained' WHERE campaign_id = 'c-bounce' AND status = 'sent'").run();

  const second = await processCampaignBatch(env, campaign, { limit: 10, now });
  assert.equal(second.sent, 0, "bounced/complained deliveries still count against the daily quota");
  assert.equal(second.quotaReached, true);
  assert.equal(calls.length, 2, "no extra provider call after status changes");
  assert.equal(await remainingQueued(env, "c-bounce"), 3);
});

test("an active claim and an already-sent row are counted once each, not twice", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "3", NEWSLETTER_TRANSACTIONAL_RESERVE: "0" });
  const sentSubscriber = await subscriber(db, env, "counted-sent@example.invalid");
  const claimedSubscriber = await subscriber(db, env, "counted-claimed@example.invalid");
  for (let i = 0; i < 3; i += 1) await subscriber(db, env, "counted-queued" + i + "@example.invalid");
  const campaign = createCampaign(db, "c-count");
  await enqueueDeliveries(env, campaign);
  const now = new Date();
  const stamp = now.toISOString();

  db.db.prepare(
    "UPDATE newsletter_deliveries SET status = 'sent', sent_at = ? WHERE campaign_id = 'c-count' AND subscriber_id = ?"
  ).run(stamp, sentSubscriber);
  db.db.prepare(
    "UPDATE newsletter_deliveries SET status = 'processing', claim_id = 'other-worker', claimed_at = ?, lease_expires_at = ? WHERE campaign_id = 'c-count' AND subscriber_id = ?"
  ).run(stamp, new Date(now.getTime() + 60_000).toISOString(), claimedSubscriber);

  const result = await processCampaignBatch(env, campaign, { limit: 10, now });
  assert.equal(result.sent, 1, "two slots are already used, one remains");
  assert.equal(calls.length, 1);
  assert.ok(calls[0].body.to[0].startsWith("counted-queued"));
});

test("transactional verification email records daily usage and is never blocked by newsletter quotas", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "1", NEWSLETTER_TRANSACTIONAL_RESERVE: "0" });
  db.db.prepare("INSERT INTO newsletter_quota_usage (day, transactional_sent) VALUES (?, ?)").run(todayKey(), 5);

  await sendVerificationEmail(env, { url: ORIGIN + "/api/auth/register" }, "verify@example.invalid", "Verify", "token-1");
  await sendVerificationEmail(env, { url: ORIGIN + "/api/auth/register" }, "verify@example.invalid", "Verify", "token-2");
  assert.equal(calls.length, 2, "transactional email still sends when the newsletter allowance is exhausted");
  const row = db.db.prepare("SELECT transactional_sent FROM newsletter_quota_usage WHERE day = ?").get(todayKey());
  assert.equal(row.transactional_sent, 7, "each transactional send increments the counter");

  const brokenDb = {
    prepare() { throw new Error("d1 unavailable"); }
  };
  await sendVerificationEmail({ ...env, DB: brokenDb }, { url: ORIGIN + "/api/auth/register" }, "verify@example.invalid", "Verify", "token-3");
  assert.equal(calls.length, 3, "counter failure never blocks transactional email");
});

test("parallel workers with a transactional reserve cap total deliveries at quota minus reserve", async (t) => {
  const calls = stubProvider(t);
  const db = createLocalD1();
  const env = realSendEnv(db, { NEWSLETTER_DAILY_QUOTA: "3", NEWSLETTER_TRANSACTIONAL_RESERVE: "1" });
  db.db.prepare("INSERT INTO newsletter_quota_usage (day, transactional_sent) VALUES (?, ?)").run(todayKey(), 1);
  for (let i = 0; i < 5; i += 1) await subscriber(db, env, "parallel-reserve" + i + "@example.invalid");
  const campaign = createCampaign(db, "c-par-reserve");
  await enqueueDeliveries(env, campaign);
  const now = new Date();
  assert.ok(todayStartIso(now));

  await Promise.all([
    processCampaignBatch(env, campaign, { limit: 10, now }),
    processCampaignBatch(env, campaign, { limit: 10, now })
  ]);
  assert.equal(calls.length, 1, "3 quota - 1 reserve - 1 transactional = 1");
  assert.equal(await remainingQueued(env, "c-par-reserve"), 4);
});
