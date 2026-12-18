import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

globalThis.crypto ??= webcrypto;

import { onRequest as middleware } from "../functions/_middleware.js";
import { createSessionCookie } from "../functions/_lib/auth.js";
import { onRequestGet as paymentStatus } from "../functions/api/payments/[order_id].js";
import { onRequestGet as accountAccess } from "../functions/api/access.js";
import { onRequestPost as createCheckout } from "../functions/api/checkout/create.js";

const SESSION_SECRET = "authorization-test-session-secret-".repeat(2);

class AuthorizationD1 {
  constructor({ user, payments = [], entitlement = null } = {}) {
    this.user = user || {
      id: "user-a",
      email: "a@example.invalid",
      display_name: "User A",
      email_verified_at: "2026-12-11T00:00:00.000Z",
      session_version: 0
    };
    this.payments = payments.map((payment) => ({ ...payment }));
    this.entitlement = entitlement || { donated: 0, premium_until: null };
    this.sessions = [];
    this.insertedPayments = [];
    this.calls = [];
  }

  prepare(sql) {
    const database = this;
    let params = [];

    return {
      bind(...values) {
        params = values;
        return this;
      },

      async run() {
        database.calls.push({ kind: "run", sql, params: [...params] });

        if (sql.includes("DELETE FROM auth_sessions")) {
          database.sessions = database.sessions.filter((row) => row.expiresAt > params[0]);
          return { meta: { changes: 0 } };
        }
        if (sql.includes("INSERT INTO auth_sessions")) {
          const [sessionHash, userId, expiresAt] = params;
          database.sessions.push({ sessionHash, userId, expiresAt, revokedAt: null });
          return { meta: { changes: 1 } };
        }
        if (sql.includes("INSERT INTO payments")) {
          const [id, orderId, userId, planCode, amount, idempotencyKey] = params;
          const payment = {
            id,
            order_id: orderId,
            user_id: userId,
            plan_code: planCode,
            amount_requested: amount,
            idempotency_key: idempotencyKey,
            amount_due: null,
            status: "PENDING"
          };
          database.insertedPayments.push(payment);
          database.payments.push(payment);
          return { meta: { changes: 1 } };
        }
        return { meta: { changes: 1 } };
      },

      async first() {
        database.calls.push({ kind: "first", sql, params: [...params] });

        if (sql.includes("INNER JOIN auth_sessions")) {
          const [userId, sessionHash, now, version] = params;
          const session = database.sessions.find((row) =>
            row.userId === userId &&
            row.sessionHash === sessionHash &&
            row.revokedAt === null &&
            row.expiresAt > now
          );
          if (!session || database.user.id !== userId ||
              Number(database.user.session_version) !== version ||
              !database.user.email_verified_at) return null;
          return database.user;
        }

        if (sql.includes("FROM payments WHERE order_id = ? AND user_id = ?")) {
          const [orderId, userId] = params;
          return database.payments.find((row) =>
            row.order_id === orderId && row.user_id === userId
          ) || null;
        }

        if (sql.includes("FROM payments p WHERE p.order_id = ? AND p.user_id = ?")) {
          const [orderId, userId] = params;
          const row = database.payments.find((payment) =>
            payment.order_id === orderId && payment.user_id === userId
          );
          if (!row) return null;
          return {
            order_id: row.order_id,
            plan_code: row.plan_code,
            amount_requested: row.amount_requested,
            amount_due: row.amount_due,
            status: row.status,
            qris_url: row.qris_url || null,
            direct_url: row.direct_url || null,
            expires_at: row.expires_at || null,
            paid_at: row.paid_at || null,
            donated: 0,
            premium_until: null
          };
        }

        if (sql.includes("FROM plans WHERE code = ?")) {
          return { code: "donation_once", name: "Donasi Sukarela" };
        }

        if (sql.includes("FROM payments WHERE user_id = ? AND idempotency_key = ?")) {
          const [userId, key] = params;
          return database.payments.find((row) =>
            row.user_id === userId && row.idempotency_key === key
          ) || null;
        }

        if (sql.includes("SELECT EXISTS(SELECT 1 FROM payments")) {
          return database.entitlement;
        }

        return null;
      }
    };
  }
}

async function sessionFor(database) {
  const env = { DB: database, SESSION_SECRET };
  const cookie = await createSessionCookie(database.user.id, env, database.user.session_version);
  return { env, cookie: cookie.split(";")[0] };
}

function getRequest(path, cookie) {
  return new Request("https://belajarskd.pages.dev" + path, {
    headers: cookie ? { Cookie: cookie } : {}
  });
}

test("the middleware exposes only explicitly allowlisted authentication routes", async () => {
  const next = async () => new Response("reached-handler", { status: 200 });

  for (const path of [
    "/api/auth/login",
    "/api/auth/register",
    "/api/auth/forgot-password",
    "/api/auth/resend-verification",
    "/api/auth/reset-password",
    "/api/auth/verify-email",
    "/api/auth/logout",
    "/api/auth/me"
  ]) {
    const response = await middleware({
      request: getRequest(path),
      env: {},
      next
    });
    assert.equal(response.status, 200, path + " should remain public");
  }

  const unexpected = await middleware({
    request: getRequest("/api/auth/admin-export"),
    env: {},
    next
  });
  assert.equal(unexpected.status, 401);
  assert.equal((await unexpected.json()).code, "AUTH_REQUIRED");
});

test("the payment-status endpoint hides another user's order with a 404", async () => {
  const database = new AuthorizationD1({
    payments: [{
      order_id: "ORDER-OWNED-BY-B",
      user_id: "user-b",
      plan_code: "donation_once",
      amount_requested: 5000,
      amount_due: 5000,
      status: "PAID"
    }]
  });
  const { env, cookie } = await sessionFor(database);

  const response = await paymentStatus({
    request: getRequest("/api/payments/ORDER-OWNED-BY-B", cookie),
    env,
    params: { order_id: "ORDER-OWNED-BY-B" }
  });

  assert.equal(response.status, 404);
  const ownerQuery = database.calls.find((call) =>
    call.sql.includes("FROM payments WHERE order_id = ? AND user_id = ?")
  );
  assert.deepEqual(ownerQuery.params, ["ORDER-OWNED-BY-B", "user-a"]);
});

test("the payment-status endpoint returns only the authenticated user's order", async () => {
  const database = new AuthorizationD1({
    payments: [{
      order_id: "ORDER-OWNED-BY-A",
      user_id: "user-a",
      plan_code: "donation_once",
      amount_requested: 5000,
      amount_due: 5200,
      status: "PAID"
    }, {
      order_id: "ORDER-OWNED-BY-B",
      user_id: "user-b",
      plan_code: "donation_once",
      amount_requested: 9900,
      amount_due: 10000,
      status: "PAID"
    }]
  });
  const { env, cookie } = await sessionFor(database);

  const response = await paymentStatus({
    request: getRequest("/api/payments/ORDER-OWNED-BY-A", cookie),
    env,
    params: { order_id: "ORDER-OWNED-BY-A" }
  });

  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.payment.order_id, "ORDER-OWNED-BY-A");
  assert.equal(body.payment.amount_due, 5200);
});

test("the access endpoint scopes payment and subscription entitlement to the current user", async () => {
  const database = new AuthorizationD1({
    entitlement: { donated: 1, premium_until: null }
  });
  const { env, cookie } = await sessionFor(database);
  env.PAYMENTS_ENABLED = "true";
  env.DONATION_ACCESS_GATE = "true";

  const response = await accountAccess({
    request: getRequest("/api/access", cookie),
    env
  });

  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.authenticated, true);
  assert.equal(body.donated, true);
  assert.equal(body.fullAccess, true);

  const entitlementQuery = database.calls.find((call) =>
    call.sql.includes("SELECT EXISTS(SELECT 1 FROM payments")
  );
  assert.deepEqual(entitlementQuery.params, ["user-a", "user-a"]);
  assert.equal(body.redeemEnabled, false);
  assert.ok(!entitlementQuery.sql.includes("user_entitlements"));
  env.REDEEM_ENABLED = "true";
  env.REDEEM_ADMIN_USER_IDS = "test-operator";
  const active = await accountAccess({ request: getRequest("/api/access", cookie), env });
  assert.equal((await active.json()).redeemEnabled, true);
  const enabledQuery = database.calls.find(call => call.sql.includes("FROM user_entitlements"));
  assert.deepEqual(enabledQuery.params, ["user-a", "user-a", "user-a", "user-a"]);
});

test("checkout ignores a client-supplied user_id and never reuses another user's idempotency key", async () => {
  const idempotencyKey = "shared-key-from-another-user";
  const database = new AuthorizationD1({
    payments: [{
      order_id: "ORDER-OWNED-B",
      user_id: "user-b",
      plan_code: "donation_once",
      amount_requested: 5000,
      amount_due: 5000,
      status: "PENDING",
      idempotency_key: idempotencyKey,
      qris_url: "https://example.invalid/other-users-private-qris"
    }]
  });
  const { env, cookie } = await sessionFor(database);
  env.PAYMENTS_ENABLED = "true";
  env.KLIKQRIS_API_KEY = "test-api-key";
  env.KLIKQRIS_MERCHANT_ID = "test-merchant";

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ status: false }), {
    status: 503,
    headers: { "content-type": "application/json" }
  });

  try {
    const request = new Request("https://belajarskd.pages.dev/api/checkout/create", {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: "https://belajarskd.pages.dev",
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey
      },
      body: JSON.stringify({
        amount: 5000,
        idempotency_key: idempotencyKey,
        user_id: "user-b"
      })
    });

    const response = await createCheckout({ request, env });
    assert.equal(response.status, 502);

    const idempotencyQuery = database.calls.find((call) =>
      call.sql.includes("FROM payments WHERE user_id = ? AND idempotency_key = ?")
    );
    assert.deepEqual(idempotencyQuery.params, ["user-a", idempotencyKey]);

    assert.equal(database.insertedPayments.length, 1);
    assert.equal(database.insertedPayments[0].user_id, "user-a");
    assert.notEqual(database.insertedPayments[0].order_id, "ORDER-OWNED-B");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
