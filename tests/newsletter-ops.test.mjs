import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";

globalThis.crypto ??= webcrypto;

import { evaluateNewsletterConfig, parseEnvText } from "../functions/_lib/newsletter-config.js";
import { canDeliverEmail, newsletterDryRun, newsletterEnabled, newsletterSchedulerEnabled, newsletterSendEnabled } from "../functions/_lib/newsletter.js";
import { createLocalD1, insertUser } from "./d1-shim.mjs";
import { onRequestPost as schedulerTick } from "../functions/api/newsletter/scheduler/tick.js";

const ORIGIN = "https://belajarskd.pages.dev";
const EXAMPLE = new URL("../docs/newsletter-env.example", import.meta.url);

test("the shipped placeholder env is parseable and keeps every lock closed", () => {
  const env = parseEnvText(readFileSync(EXAMPLE, "utf8"));
  assert.equal(env.NEWSLETTER_ENABLED, "false");
  assert.equal(env.NEWSLETTER_SEND_ENABLED, "false");
  assert.equal(env.NEWSLETTER_SCHEDULER_ENABLED, "false");
  assert.equal(env.NEWSLETTER_DRY_RUN, "true");
  assert.equal(env.PAYMENTS_ENABLED, "false");

  assert.equal(newsletterEnabled(env), false);
  assert.equal(newsletterSendEnabled(env), false);
  assert.equal(newsletterDryRun(env), true);
  assert.equal(newsletterSchedulerEnabled(env), false);
  assert.equal(canDeliverEmail(env), false);

  const result = evaluateNewsletterConfig(env);
  assert.equal(result.ok, true);
  assert.equal(result.summary.realSendingEffective, false);
  assert.equal(JSON.stringify(result).includes("whsec_PLACEHOLDER"), false, "config check never echoes secret values");
});

test("config preflight flags unsafe combinations without leaking secrets", () => {
  assert.equal(evaluateNewsletterConfig({}).ok, true, "empty env means locked and valid");

  const sendWithoutEnable = evaluateNewsletterConfig({ NEWSLETTER_SEND_ENABLED: "true" });
  assert.equal(sendWithoutEnable.ok, false);

  const realSendNoProvider = evaluateNewsletterConfig({
    NEWSLETTER_ENABLED: "true",
    NEWSLETTER_SEND_ENABLED: "true",
    NEWSLETTER_DRY_RUN: "false",
    NEWSLETTER_TOKEN_SECRET: "a".repeat(32)
  });
  assert.equal(realSendNoProvider.ok, false);
  assert.ok(realSendNoProvider.errors.some((line) => line.includes("RESEND_API_KEY")));

  const dryRunStill = evaluateNewsletterConfig({
    NEWSLETTER_ENABLED: "true",
    NEWSLETTER_SEND_ENABLED: "true",
    NEWSLETTER_DRY_RUN: "true",
    NEWSLETTER_TOKEN_SECRET: "a".repeat(32)
  });
  assert.equal(dryRunStill.ok, true);
  assert.equal(dryRunStill.summary.realSendingEffective, false);
  assert.ok(dryRunStill.warnings.some((line) => line.includes("DRY_RUN")));

  const schedulerShort = evaluateNewsletterConfig({
    NEWSLETTER_ENABLED: "true",
    NEWSLETTER_SCHEDULER_ENABLED: "true",
    NEWSLETTER_SCHEDULER_SECRET: "too-short",
    NEWSLETTER_TOKEN_SECRET: "a".repeat(32)
  });
  assert.equal(schedulerShort.ok, false);

  const secretValue = "re_live_should_never_be_echoed_123456";
  const withSecret = evaluateNewsletterConfig({
    NEWSLETTER_ENABLED: "true",
    NEWSLETTER_TOKEN_SECRET: "t".repeat(32),
    RESEND_API_KEY: secretValue,
    EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>",
    RESEND_WEBHOOK_SECRET: "whsec_abcdef"
  });
  assert.equal(JSON.stringify(withSecret).includes(secretValue), false);
  assert.equal(withSecret.summary.providerConfigured, true);
});

test("dry-run mode default is fail safe: anything except the literal false keeps sending locked", () => {
  for (const value of [undefined, "", "true", "TRUE", "0", "no", false]) {
    assert.equal(newsletterDryRun({ NEWSLETTER_DRY_RUN: value }), true, "value " + String(value));
  }
  assert.equal(newsletterDryRun({ NEWSLETTER_DRY_RUN: "false" }), false);
  assert.equal(canDeliverEmail({ NEWSLETTER_ENABLED: "true", NEWSLETTER_SEND_ENABLED: "true", NEWSLETTER_DRY_RUN: "false", RESEND_API_KEY: "x", EMAIL_FROM: "y" }), true);
  assert.equal(canDeliverEmail({ NEWSLETTER_ENABLED: "true", NEWSLETTER_SEND_ENABLED: "true", RESEND_API_KEY: "x", EMAIL_FROM: "y" }), false, "dry-run default still blocks");
});

test("the ops check script runs against the placeholder file and exits clean", () => {
  const output = execFileSync(process.execPath, ["scripts/newsletter-ops-check.mjs", "--env-file", "docs/newsletter-env.example"], { encoding: "utf8" });
  assert.match(output, /realSendingEffective\s+false/);
  assert.match(output, /OK\s*$/);
  assert.ok(!output.includes("whsec_PLACEHOLDER"), "the check must not print secret values");
});

test("scheduler in locked mode only rehearses: zero provider calls and status untouched", async (t) => {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (...args) => {
    calls.push(args);
    throw new Error("network must not be used in locked mode");
  };
  t.after(() => { globalThis.fetch = original; });

  const db = createLocalD1();
  insertUser(db.db, { id: "u1", email: "rehearsal@example.invalid", verified: true });
  db.db.prepare("INSERT INTO newsletter_subscribers (id, user_id, email, status, consent_source, consent_policy_version, consented_at) VALUES ('s1', 'u1', 'rehearsal@example.invalid', 'subscribed', 'account_settings', 'v', ?)").run(new Date().toISOString());
  db.db.prepare("INSERT INTO newsletter_campaigns (id, name, template, subject, segment, status, scheduled_at) VALUES ('c1', 'Scheduled', 'welcome', 'S', 'all_subscribed', 'scheduled', ?)").run(new Date(Date.now() - 60000).toISOString());

  const secret = "scheduler-secret-0123456789";
  const env = {
    DB: db,
    SESSION_SECRET: "session-secret-for-ops-tests".repeat(2),
    NEWSLETTER_ENABLED: "true",
    NEWSLETTER_SEND_ENABLED: "false",
    NEWSLETTER_DRY_RUN: "true",
    NEWSLETTER_SCHEDULER_ENABLED: "true",
    NEWSLETTER_SCHEDULER_SECRET: secret,
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "Belajar SKD <no-reply@example.invalid>",
    PUBLIC_APP_URL: ORIGIN,
    NEWSLETTER_DAILY_QUOTA: "100"
  };
  assert.equal(canDeliverEmail(env), false);
  assert.equal(evaluateNewsletterConfig(env).summary.realSendingEffective, false);

  const response = await schedulerTick({
    request: new Request(ORIGIN + "/api/newsletter/scheduler/tick", { method: "POST", headers: { Authorization: "Bearer " + secret } }),
    env
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.results[0].stopped, "dry_run");
  assert.equal(body.results[0].sent, 0);
  assert.equal(calls.length, 0, "no provider request in locked mode");

  const campaign = db.db.prepare("SELECT status, sent_at FROM newsletter_campaigns WHERE id = 'c1'").get();
  assert.equal(campaign.status, "scheduled", "rehearsal never marks a campaign sent");
  assert.equal(campaign.sent_at, null);
  const rows = db.db.prepare("SELECT status FROM newsletter_deliveries WHERE campaign_id = 'c1'").all();
  assert.deepEqual(rows.map((row) => row.status), ["dry_run"]);
});

test("scheduler request without the feature switch still 404s and the endpoint does not exist in the router", async () => {
  const db = createLocalD1();
  const locked = evaluateNewsletterConfig({ NEWSLETTER_SCHEDULER_ENABLED: "false" });
  assert.equal(locked.summary.schedulerEnabled, false);
  const response = await schedulerTick({
    request: new Request(ORIGIN + "/api/newsletter/scheduler/tick", { method: "POST" }),
    env: { DB: db, SESSION_SECRET: "x".repeat(32), NEWSLETTER_ENABLED: "true", NEWSLETTER_SCHEDULER_ENABLED: "false" }
  });
  assert.equal(response.status, 404);
});
