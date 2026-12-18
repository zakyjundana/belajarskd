import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

globalThis.crypto ??= webcrypto;

import { createSessionCookie } from "../functions/_lib/auth.js";
import {
  addUtcDays,
  generateRedeemToken,
  hashRedeemToken,
  normalizeRedeemToken
} from "../functions/_lib/redeem.js";
import { onRequestPost as generateCode } from "../functions/api/admin/redeem/generate.js";
import { onRequestPost as redeemCode } from "../functions/api/redeem.js";
import { onRequestPost as revokeCode } from "../functions/api/admin/redeem/revoke.js";
import { onRequestGet as listCodes } from "../functions/api/admin/redeem/list.js";

const SESSION_SECRET = "redeem-test-session-secret-".repeat(2);
const PURCHASED_AT = "2026-12-13T10:00:00.000Z";

class RedeemD1 {
  constructor() {
    this.users = new Map([
      ["admin-1", { id: "admin-1", email: "admin@example.invalid", display_name: "Admin", email_verified_at: "2026-12-01T00:00:00.000Z", session_version: 0 }],
      ["buyer-1", { id: "buyer-1", email: "buyer@example.invalid", display_name: "Buyer", email_verified_at: "2026-12-01T00:00:00.000Z", session_version: 0 }],
      ["buyer-2", { id: "buyer-2", email: "buyer2@example.invalid", display_name: "Buyer 2", email_verified_at: "2026-12-01T00:00:00.000Z", session_version: 0 }]
    ]);
    this.sessions = new Map();
    this.products = new Map([
      ["premium_30d", { sku: "premium_30d", name: "Belajar SKD Premium 30 Hari", duration_days: 30 }],
      ["premium_90d", { sku: "premium_90d", name: "Belajar SKD Premium 90 Hari", duration_days: 90 }]
    ]);
    this.batches = new Map();
    this.codes = new Map();
    this.codesByHash = new Map();
    this.entitlements = [];
    this.events = [];
    this.rateBuckets = new Map();
  }

  prepare(sql) {
    const db = this;
    let params = [];
    return {
      get sql() { return sql; },
      get params() { return params; },
      bind(...values) { params = values; return this; },
      async run() {
        if (sql.includes("DELETE FROM auth_sessions")) return { meta: { changes: 0 } };
        if (sql.includes("INSERT INTO auth_sessions")) {
          const [sessionHash, userId, expiresAt] = params;
          db.sessions.set(sessionHash, { userId, expiresAt, revokedAt: null });
          return { meta: { changes: 1 } };
        }
        if (sql.includes("DELETE FROM auth_rate_limits")) return { meta: { changes: 0 } };
        return { meta: { changes: 1 } };
      },
      async first() {
        if (sql.includes("INNER JOIN auth_sessions")) {
          const [userId, sessionHash, now, version] = params;
          const session = db.sessions.get(sessionHash);
          const user = db.users.get(userId);
          if (!session || session.userId !== userId || session.revokedAt ||
              session.expiresAt <= now || !user || user.session_version !== version) return null;
          return user;
        }
        if (sql.includes("RETURNING attempts")) {
          const [key, windowStarted, expiresAt] = params;
          const old = db.rateBuckets.get(key);
          const next = !old || old.windowStarted < windowStarted
            ? { windowStarted, attempts: 1, expiresAt }
            : { ...old, attempts: old.attempts + 1, expiresAt };
          db.rateBuckets.set(key, next);
          return { attempts: next.attempts };
        }
        if (sql.includes("FROM access_products")) return db.products.get(params[0]) || null;
        if (sql.includes("FROM redeem_codes WHERE token_hash")) {
          const code = db.codesByHash.get(params[0]);
          return code ? { id: code.id, status: code.status } : null;
        }
        if (sql.includes("FROM redeem_batches WHERE external_order_ref")) {
          return [...db.batches.values()].find((item) => item.external_order_ref === params[0]) || null;
        }
        if (sql.includes("FROM redeem_codes rc INNER JOIN redeem_batches")) {
          const code = db.codesByHash.get(params[0]);
          if (!code) return null;
          const batch = db.batches.get(code.batch_id);
          const product = db.products.get(batch.product_sku);
          return {
            id: code.id,
            status: code.status,
            product_sku: batch.product_sku,
            purchased_at: batch.purchased_at,
            access_expires_at: batch.access_expires_at,
            product_name: product.name
          };
        }
        return null;
      },
      async all() { return { results: [] }; }
    };
  }

  async batch(statements) {
    const results = [];
    for (const statement of statements) {
      const sql = statement.sql;
      const p = statement.params;
      if (sql.includes("INSERT INTO redeem_batches")) {
        const [id, product_sku, external_order_ref, purchased_at, access_expires_at, created_by] = p;
        if ([...this.batches.values()].some((item) => item.external_order_ref === external_order_ref)) {
          throw new Error("duplicate order ref");
        }
        this.batches.set(id, { id, product_sku, external_order_ref, purchased_at, access_expires_at, created_by });
        results.push({ meta: { changes: 1 } });
      } else if (sql.includes("INSERT INTO redeem_codes")) {
        const [id, batch_id, token_hash, token_hint] = p;
        const row = { id, batch_id, token_hash, token_hint, status: "AVAILABLE", redeemed_by: null, redeemed_at: null, redemption_id: null };
        this.codes.set(id, row);
        this.codesByHash.set(token_hash, row);
        results.push({ meta: { changes: 1 } });
      } else if (sql.includes("INSERT INTO redeem_events") && sql.includes("'GENERATED'")) {
        const [id, redeem_code_id, actor_user_id, details_json] = p;
        this.events.push({ id, redeem_code_id, actor_user_id, event_type: "GENERATED", details_json });
        results.push({ meta: { changes: 1 } });
      } else if (sql.includes("UPDATE redeem_codes SET status = 'REVOKED'")) {
        const [revoked_by, revoked_at, revocation_id, token_hash] = p;
        const code = this.codesByHash.get(token_hash);
        if (code && code.status === "AVAILABLE") {
          code.status = "REVOKED";
          code.revoked_by = revoked_by;
          code.revoked_at = revoked_at;
          code.revocation_id = revocation_id;
          results.push({ meta: { changes: 1 } });
        } else {
          results.push({ meta: { changes: 0 } });
        }
      } else if (sql.includes("INSERT INTO redeem_events") && sql.includes("'REVOKED'")) {
        const [id, actor_user_id, details_json, token_hash, revocation_id, expectedUser] = p;
        const code = this.codesByHash.get(token_hash);
        if (code && code.revocation_id === revocation_id && code.revoked_by === expectedUser) {
          this.events.push({ id, redeem_code_id: code.id, actor_user_id, event_type: "REVOKED", details_json });
          results.push({ meta: { changes: 1 } });
        } else {
          results.push({ meta: { changes: 0 } });
        }
      } else if (sql.includes("UPDATE redeem_codes SET status = 'REDEEMED'")) {
        const [redeemed_by, redeemed_at, redemption_id, token_hash] = p;
        const code = this.codesByHash.get(token_hash);
        if (code && code.status === "AVAILABLE" && !code.redemption_id) {
          code.status = "REDEEMED";
          code.redeemed_by = redeemed_by;
          code.redeemed_at = redeemed_at;
          code.redemption_id = redemption_id;
          results.push({ meta: { changes: 1 } });
        } else {
          results.push({ meta: { changes: 0 } });
        }
      } else if (sql.includes("INSERT INTO user_entitlements")) {
        const [id, user_id, token_hash, expectedUser, redemption_id] = p;
        const code = this.codesByHash.get(token_hash);
        const batch = code && this.batches.get(code.batch_id);
        if (code && batch && code.status === "REDEEMED" &&
            code.redeemed_by === expectedUser && code.redemption_id === redemption_id) {
          this.entitlements.push({
            id, user_id, product_sku: batch.product_sku, redeem_code_id: code.id,
            starts_at: batch.purchased_at, ends_at: batch.access_expires_at
          });
          results.push({ meta: { changes: 1 } });
        } else {
          results.push({ meta: { changes: 0 } });
        }
      } else if (sql.includes("INSERT INTO redeem_events") && sql.includes("'REDEEMED'")) {
        const [id, actor_user_id, details_json, token_hash, redemption_id, expectedUser] = p;
        const code = this.codesByHash.get(token_hash);
        if (code && code.redemption_id === redemption_id && code.redeemed_by === expectedUser) {
          this.events.push({ id, redeem_code_id: code.id, actor_user_id, event_type: "REDEEMED", details_json });
          results.push({ meta: { changes: 1 } });
        } else {
          results.push({ meta: { changes: 0 } });
        }
      } else {
        throw new Error("Unexpected batch SQL: " + sql);
      }
    }
    return results;
  }
}

async function sessionCookie(db, userId) {
  const cookie = await createSessionCookie(userId, { DB: db, SESSION_SECRET }, 0);
  return cookie.split(";")[0];
}

function postRequest(path, cookie, body) {
  return new Request("https://belajarskd.pages.dev" + path, {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: "https://belajarskd.pages.dev",
      "Content-Type": "application/json",
      "CF-Connecting-IP": "203.0.113.20"
    },
    body: JSON.stringify(body)
  });
}

test("redeem tokens are high-entropy formatted values and normalize case", async () => {
  const token = generateRedeemToken();
  assert.match(token, /^BSKD-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
  assert.equal(normalizeRedeemToken(token.toLowerCase()), token);
  assert.equal(normalizeRedeemToken("BSKD-0000-0000-0000-0000-0000-0000"), null);
  assert.equal((await hashRedeemToken(token)).length, 64);
});

test("purchase-based access expiry is calculated from purchase timestamp", () => {
  assert.equal(addUtcDays(PURCHASED_AT, 30), "2027-01-12T10:00:00.000Z");
  assert.equal(addUtcDays(PURCHASED_AT, 90), "2027-03-13T10:00:00.000Z");
  assert.equal(addUtcDays("invalid", 30), null);
});

test("admin can issue one order-bound code and buyer can redeem it only once", async () => {
  const db = new RedeemD1();
  const env = {
    DB: db,
    SESSION_SECRET,
    REDEEM_ENABLED: "true", REDEEM_ADMIN_USER_IDS: "admin-1"
  };
  const adminCookie = await sessionCookie(db, "admin-1");
  const buyerCookie = await sessionCookie(db, "buyer-1");

  const generated = await generateCode({
    request: postRequest("/api/admin/redeem/generate", adminCookie, {
      sku: "premium_30d",
      orderReference: "SHOPEE-ORDER-20261213-001",
      purchasedAt: PURCHASED_AT
    }),
    env
  });

  assert.equal(generated.status, 201);
  const generatedBody = await generated.json();
  assert.match(generatedBody.code, /^BSKD-/);
  assert.equal(generatedBody.accessStartsAt, PURCHASED_AT);
  assert.equal(generatedBody.accessExpiresAt, "2027-01-12T10:00:00.000Z");
  assert.equal(db.codes.size, 1);

  const redeemed = await redeemCode({
    request: postRequest("/api/redeem", buyerCookie, { code: generatedBody.code }),
    env
  });
  assert.equal(redeemed.status, 200);
  const redeemedBody = await redeemed.json();
  assert.equal(redeemedBody.entitlement.startsAt, PURCHASED_AT);
  assert.equal(redeemedBody.entitlement.endsAt, "2027-01-12T10:00:00.000Z");
  assert.equal(db.entitlements.length, 1);

  const secondAttempt = await redeemCode({
    request: postRequest("/api/redeem", buyerCookie, { code: generatedBody.code }),
    env
  });
  assert.equal(secondAttempt.status, 409);
  assert.equal(db.entitlements.length, 1);
});

test("admin issuance is denied when the authenticated user is not allowlisted", async () => {
  const db = new RedeemD1();
  const env = { DB: db, SESSION_SECRET, REDEEM_ENABLED: "true", REDEEM_ADMIN_USER_IDS: "admin-1" };
  const buyerCookie = await sessionCookie(db, "buyer-1");
  const response = await generateCode({
    request: postRequest("/api/admin/redeem/generate", buyerCookie, {
      sku: "premium_30d",
      orderReference: "SHOPEE-ORDER-20261213-002",
      purchasedAt: PURCHASED_AT
    }),
    env
  });
  assert.equal(response.status, 403);
  assert.equal(db.codes.size, 0);
});

test("one code cannot be redeemed by two different accounts", async () => {
  const db = new RedeemD1();
  const env = { DB: db, SESSION_SECRET, REDEEM_ENABLED: "true", REDEEM_ADMIN_USER_IDS: "admin-1" };
  const adminCookie = await sessionCookie(db, "admin-1");
  const buyerOneCookie = await sessionCookie(db, "buyer-1");
  const buyerTwoCookie = await sessionCookie(db, "buyer-2");

  const generated = await generateCode({
    request: postRequest("/api/admin/redeem/generate", adminCookie, {
      sku: "premium_90d",
      orderReference: "SHOPEE-ORDER-20261213-003",
      purchasedAt: PURCHASED_AT
    }),
    env
  });
  const code = (await generated.json()).code;

  const responses = await Promise.all([
    redeemCode({ request: postRequest("/api/redeem", buyerOneCookie, { code }), env }),
    redeemCode({ request: postRequest("/api/redeem", buyerTwoCookie, { code }), env })
  ]);

  assert.equal(responses.filter((response) => response.status === 200).length, 1);
  assert.equal(db.entitlements.length, 1);
});

test("admin can revoke an unused code before it is delivered", async () => {
  const db = new RedeemD1();
  const env = { DB: db, SESSION_SECRET, REDEEM_ENABLED: "true", REDEEM_ADMIN_USER_IDS: "admin-1" };
  const adminCookie = await sessionCookie(db, "admin-1");
  const buyerCookie = await sessionCookie(db, "buyer-1");

  const generated = await generateCode({
    request: postRequest("/api/admin/redeem/generate", adminCookie, {
      sku: "premium_30d",
      orderReference: "SHOPEE-ORDER-20261213-004",
      purchasedAt: PURCHASED_AT
    }),
    env
  });
  const code = (await generated.json()).code;

  const revoked = await revokeCode({
    request: postRequest("/api/admin/redeem/revoke", adminCookie, { code }),
    env
  });
  assert.equal(revoked.status, 200);

  const attempted = await redeemCode({
    request: postRequest("/api/redeem", buyerCookie, { code }),
    env
  });
  assert.equal(attempted.status, 410);
  assert.equal(db.entitlements.length, 0);
});

test("admin listing is protected and returns no plaintext token", async () => {
  const db = new RedeemD1();
  const env = { DB: db, SESSION_SECRET, REDEEM_ENABLED: "true", REDEEM_ADMIN_USER_IDS: "admin-1" };
  const adminCookie = await sessionCookie(db, "admin-1");
  const buyerCookie = await sessionCookie(db, "buyer-1");

  const request = (cookie) => new Request("https://belajarskd.pages.dev/api/admin/redeem/list?limit=50", {
    method: "GET",
    headers: {
      Cookie: cookie,
      Origin: "https://belajarskd.pages.dev",
      "CF-Connecting-IP": "203.0.113.20"
    }
  });

  const denied = await listCodes({ request: request(buyerCookie), env });
  assert.equal(denied.status, 403);

  const allowed = await listCodes({ request: request(adminCookie), env });
  assert.equal(allowed.status, 200);
  const body = await allowed.json();
  assert.equal(body.ok, true);
  assert.deepEqual(body.items, []);
  assert.equal(JSON.stringify(body).includes("token_hash"), false);
});

test("disabled release hides redeem endpoints and does not touch D1", async () => {
  const { onRequestGet: entitlements } = await import("../functions/api/entitlements.js");
  const { onRequest: middleware } = await import("../functions/_middleware.js");
  for (const env of [{}, { REDEEM_ENABLED: "true" }, { REDEEM_ADMIN_USER_IDS: "qa" }]) {
    for (const route of [generateCode, redeemCode, revokeCode, listCodes, entitlements]) {
      assert.equal((await route({ env, request: new Request("https://example.test/") })).status, 404);
    }
    for (const path of ["/redeem.html", "/admin/redeem", "/admin/redeem.html"]) {
      const response = await middleware({env, request: new Request("https://example.test" + path)});
      assert.equal(response.status, 404);
    }
  }
});
