import test from "node:test";
import assert from "node:assert/strict";
import { applyMigrations, createLocalD1, insertUser } from "./d1-shim.mjs";

// Mirrors the production ledger: 0001–0007 applied, 0008 (redeem) deliberately
// pending, 0009 (competition) applied. 0010 must be installable on top without
// touching redeem or any existing row.
const PRODUCTION_LIKE = ["0001", "0002", "0003", "0004", "0005", "0006", "0007", "0009"];

function snapshot(db, tables) {
  const result = {};
  for (const table of tables) {
    const rows = db.prepare("SELECT * FROM " + table).all().map((row) => JSON.stringify(row));
    rows.sort();
    result[table] = rows;
  }
  return result;
}

function seedProductionData(db) {
  const now = new Date();
  const iso = now.toISOString();
  insertUser(db, { id: "user-a", email: "Ayu@Example.invalid", displayName: "Ayu", verified: true });
  insertUser(db, { id: "user-b", email: "budi@example.invalid", displayName: "Budi", verified: false });
  db.prepare("INSERT INTO auth_sessions (session_hash, user_id, expires_at) VALUES ('hash-a', 'user-a', ?)").run(iso);
  db.prepare("INSERT INTO user_learning_progress (user_id, revision, progress_json, updated_at) VALUES ('user-a', 4, ?, ?)").run(JSON.stringify({ practice: { total: 12 } }), iso);
  db.prepare("INSERT INTO skd_attempts (id, user_id, packet, started, finished, twk, tiu, tkp) VALUES ('att-1', 'user-a', 3, ?, ?, 100, 120, 180)").run(now.getTime() - 600000, now.getTime() - 60000);
  db.prepare("INSERT INTO skd_targets (user_id, target) VALUES ('user-a', 'formasi-1')").run();
  db.prepare("INSERT INTO skd_alias (user_id, alias) VALUES ('user-a', 'peserta_a')").run();
  db.prepare("INSERT INTO auth_tokens (id, user_id, purpose, token_hash, expires_at) VALUES ('tok-1', 'user-a', 'email_verification', 'abc', ?)").run(iso);
}

test("0010 applies on a production-like ledger (0001–0007 + 0009, no 0008) and is idempotent", () => {
  const db = createLocalD1({ migrations: PRODUCTION_LIKE });
  seedProductionData(db.db);

  const tablesBefore = db.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all().map((row) => row.name);
  assert.equal(tablesBefore.includes("redeem_codes"), false, "redeem 0008 is still pending in this fixture");

  const dataTables = ["users", "auth_sessions", "auth_tokens", "user_learning_progress", "skd_attempts", "skd_targets", "skd_alias"];
  const before = snapshot(db.db, dataTables);

  applyMigrations(db.db, ["0010_newsletter.sql"]);

  const after = snapshot(db.db, dataTables);
  assert.deepEqual(after, before, "existing rows are byte-for-byte unchanged");

  const objects = db.db.prepare("SELECT name FROM sqlite_master WHERE name LIKE 'newsletter_%' ORDER BY name").all().map((row) => row.name);
  for (const name of [
    "newsletter_acquisition", "newsletter_audience", "newsletter_campaigns", "newsletter_consent_logs",
    "newsletter_deliveries", "newsletter_events", "newsletter_subscribers", "newsletter_suppressions"
  ]) {
    assert.ok(objects.includes(name), "created " + name);
  }
  assert.equal(db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_subscribers").get().total, 0, "no user was auto-subscribed");

  // The redeem schema is still untouched/absent.
  const redeem = db.db.prepare("SELECT name FROM sqlite_master WHERE name LIKE 'redeem_%'").all();
  assert.equal(redeem.length, 0);

  // Re-running the file is safe: everything is IF NOT EXISTS.
  applyMigrations(db.db, ["0010_newsletter.sql"]);
  const afterSecond = snapshot(db.db, dataTables);
  assert.deepEqual(afterSecond, before, "idempotent: second run changes nothing");
  assert.equal(db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_subscribers").get().total, 0);

  // The view is queryable and sees no subscriber (nobody opted in).
  assert.equal(db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_audience").get().total, 0);
});

test("0010 also applies on a preview-like ledger where 0008 is already installed", () => {
  const db = createLocalD1();
  assert.ok(db.db.prepare("SELECT name FROM sqlite_master WHERE name = 'redeem_codes'").get(), "fixture has redeem");
  const tables = db.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'newsletter_%'").all().map((row) => row.name);
  assert.ok(tables.includes("newsletter_subscribers"));
  const redeemCount = db.db.prepare("SELECT COUNT(*) AS total FROM sqlite_master WHERE name LIKE 'redeem_%'").get().total;
  assert.ok(redeemCount > 0, "redeem objects stay in place");
});

test("0010 does not create, drop or modify any non-newsletter object", () => {
  const base = createLocalD1({ migrations: PRODUCTION_LIKE });
  const before = base.db.prepare("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE '%newsletter%' ORDER BY type, name").all();
  applyMigrations(base.db, ["0010_newsletter.sql"]);
  const after = base.db.prepare("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE '%newsletter%' ORDER BY type, name").all();
  assert.deepEqual(after, before, "no existing table, index, trigger or view definition changed");
});

test("0011 adds only the transactional quota counter and is idempotent", () => {
  const db = createLocalD1({ migrations: PRODUCTION_LIKE });
  seedProductionData(db.db);
  const dataTables = ["users", "auth_sessions", "auth_tokens", "user_learning_progress", "skd_attempts", "skd_targets", "skd_alias"];
  const before = snapshot(db.db, dataTables);
  const nonNewsletterBefore = db.db.prepare("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE '%newsletter%' ORDER BY type, name").all();

  applyMigrations(db.db, ["0011_newsletter_quota_usage.sql"]);
  assert.deepEqual(snapshot(db.db, dataTables), before, "existing rows are unchanged");
  const nonNewsletterAfter = db.db.prepare("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE '%newsletter%' ORDER BY type, name").all();
  assert.deepEqual(nonNewsletterAfter, nonNewsletterBefore, "no non-newsletter object created or changed");
  assert.equal(db.db.prepare("SELECT COUNT(*) AS total FROM newsletter_quota_usage").get().total, 0, "counter starts empty");

  db.db.prepare("INSERT INTO newsletter_quota_usage (day, transactional_sent) VALUES ('2026-12-24', 1)").run();
  db.db.prepare("INSERT INTO newsletter_quota_usage (day, transactional_sent) VALUES ('2026-12-24', 1) ON CONFLICT(day) DO UPDATE SET transactional_sent = transactional_sent + 1").run();
  assert.equal(db.db.prepare("SELECT transactional_sent FROM newsletter_quota_usage WHERE day = '2026-12-24'").get().transactional_sent, 2);

  applyMigrations(db.db, ["0011_newsletter_quota_usage.sql"]);
  assert.equal(db.db.prepare("SELECT transactional_sent FROM newsletter_quota_usage WHERE day = '2026-12-24'").get().transactional_sent, 2, "re-running the file keeps counters");
  assert.deepEqual(snapshot(db.db, dataTables), before);
});

test("a synthetic pending consent from before the migration is impossible and verification is required after", () => {
  const db = createLocalD1({ migrations: PRODUCTION_LIKE });
  seedProductionData(db.db);
  applyMigrations(db.db, ["0010_newsletter.sql"]);

  // Simulate an operator import check: existing verified accounts are not in the audience.
  const audience = db.db.prepare("SELECT * FROM newsletter_audience").all();
  assert.equal(audience.length, 0);
  const verified = db.db.prepare("SELECT COUNT(*) AS total FROM users WHERE email_verified_at IS NOT NULL").get().total;
  assert.equal(verified, 1);
});
