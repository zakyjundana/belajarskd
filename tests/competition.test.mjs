import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { board, grade, onRequestPost } from "../functions/api/competition.js";
import { createSessionCookie } from "../functions/_lib/auth.js";
import * as google from "../functions/api/auth/google.js";
import catalog from "../data/formasi.json" with { type: "json" };
import bank from "../data/bank.json" with { type: "json" };

function fixture() {
  const db = new DatabaseSync(":memory:");
  for (const f of readdirSync("migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    db.exec(readFileSync("migrations/" + f, "utf8"));
  }
  for (const id of ["one", "two", "three"]) {
    db.prepare(
      "INSERT INTO users(id,email,email_verified_at) VALUES(?,?,datetime('now'))",
    ).run(id, id + "@example.test");
  }
  const DB = {
    prepare(sql) {
      const s = db.prepare(sql);
      return {
        bind(...args) {
          return {
            first: () => s.get(...args),
            all: () => ({ results: s.all(...args) }),
            run: () => ({ meta: s.run(...args) }),
          };
        },
      };
    },
  };
  return { env: { DB, SESSION_SECRET: crypto.randomUUID() }, db };
}
const origin = "https://example.test";
async function login(env, id) {
  return (await createSessionCookie(id, env)).split(";")[0];
}
test("all packets recompute full scores from canonical answers", () => {
  for (let i = 1; i <= 10; i++) {
    const qs = bank.items.filter((q) =>
      q.id.startsWith("SKD26-SET" + String(i).padStart(2, "0") + "-"),
    );
    assert.deepEqual(
      grade(
        i,
        qs.map((x) => (x.tkp ? x.scores.indexOf(5) : x.a)),
      ),
      [150, 175, 225],
    );
  }
  assert.equal(grade(1, Array(110).fill(null)), null);
  assert.equal(grade(2, Array(109).fill(0)), null);
});
test("authenticated ranked start, save, scoring and single submission", async () => {
  const { env, db } = fixture();
  const cookie = await login(env, "one");
  const call = (body) =>
    onRequestPost({
      env,
      request: new Request(origin + "/api/competition", {
        method: "POST",
        headers: { cookie, origin },
        body: JSON.stringify(body),
      }),
    });
  const target = catalog.rows[0].id;
  for (const action of ["save", "save", "remove", "save"])
    assert.equal((await call({ action, target })).status, 200);
  assert.equal(db.prepare("select count(*) n from skd_targets").get().n, 1);
  const { id, ids } = await (await call({ action: "start" })).json();
  assert.equal(new Set(ids).size, 110);
  const submit = {
    action: "submit",
    id,
    answers: ids.map((id) => {
      const q = bank.items.find((x) => x.id === id);
      return q.tkp ? q.scores.indexOf(5) : q.a;
    }),
  };
  assert.deepEqual((await (await call(submit)).json()).scores, [150, 175, 225]);
  assert.equal((await call(submit)).status, 409);
  assert.equal((await call({ action: "withdraw" })).status, 200);
  assert.equal(db.prepare("select count(*) n from skd_attempts").get().n, 0);
});
test("WIB weeks, ties, personal improvement, groups and aliases", async () => {
  const { db, env } = fixture();
  const now = Date.parse("2026-12-18T07:00:00+07:00");
  for (const who of ["one", "two", "three"])
    db.prepare("INSERT INTO skd_alias VALUES(?,?)").run(
      who,
      crypto.randomUUID(),
    );
  function add(user, points, days) {
    const time = now - days * 86400000;
    db.prepare("INSERT INTO skd_attempts VALUES(?,?,1,?,?,?,100,200)").run(
      crypto.randomUUID(),
      user,
      time - 1000,
      time,
      points,
    );
  }
  add("one", 80, 1);
  add("two", 100, 2);
  add("one", 100, 0);
  add("three", 130, 6);
  const rows = await board(env.DB, "one", true, "", now);
  assert.deepEqual(
    rows.map((r) => r.position),
    [1, 1],
  );
  assert.equal(rows.find((r) => r.mine).change, 1);
  assert.ok(!("user_id" in rows[0]));
  assert.equal((await board(env.DB, "one", false, "", now))[0].total, 430);
  db.prepare("INSERT INTO skd_targets VALUES('one','target')").run();
  assert.equal((await board(env.DB, "one", false, "target", now)).length, 1);
});
test("BPK regional quotas and historical cohorts reconcile", () => {
  const { rows } = catalog;
  assert.equal(new Set(rows.map((x) => x.id)).size, 51);
  assert.deepEqual(
    ["Umum", "Putra/Putri Papua", "Penyandang Disabilitas"].map((k) =>
      rows.filter((x) => x.kind === k).reduce((a, b) => a + b.quota, 0),
    ),
    [920, 12, 20],
  );
  assert.equal(rows.filter((f) => f.history).length, 20);
  for (const { history: h } of rows.filter((x) => x.history)) {
    assert.ok(
      h.lowSKB <= h.min &&
        h.min <= h.avg &&
        h.avg <= h.max &&
        h.max <= 550 &&
        h.n <= h.participants,
    );
  }
  const window = {};
  runInNewContext(readFileSync("assets/competition.js", "utf8"), {
    window,
    document: { querySelector: () => null },
  });
  const { analysis } = window.SKDCompetition;
  assert.match(
    analysis(rows[0], { TWK: 60, TIU: 175, TKP: 225 }),
    /5 poin TWK.*6 poin di atas/,
  );
  assert.match(
    analysis(
      rows.find((f) => f.kind !== "Umum"),
      { TWK: 50, TIU: 60, TKP: 176 },
    ),
    /terpenuhi.*Belum ada/,
  );
});
test("Google flow is optional and requires explicit linking for a password account", async (t) => {
  const { env, db } = fixture();
  const url = origin + "/api/auth/google";
  const get = (suffix, cookie = "") =>
    google.onRequestGet({
      env,
      request: new Request(url + suffix, { headers: { cookie } }),
    });
  assert.equal((await (await get("?status")).json()).enabled, false);
  Object.assign(env, {
    GOOGLE_REDIRECT_URI: url,
    GOOGLE_CLIENT_ID: "test",
    GOOGLE_CLIENT_SECRET: "fixture",
  });
  let email = "one@example.test";
  t.mock.method(globalThis, "fetch", async (endpoint) =>
    Response.json(
      endpoint.endsWith("/token")
        ? { access_token: "fixture" }
        : { sub: "test-sub", email_verified: true, email },
    ),
  );
  async function flow(session = "") {
    const start = await google.onRequestPost({
      env,
      request: new Request(url, {
        method: "POST",
        headers: { origin, cookie: session },
      }),
    });
    const params = new URL((await start.json()).url).searchParams;
    assert.equal(params.get("code_challenge_method"), "S256");
    return get(
      "?code=fixture&state=" + params.get("state"),
      start.headers.get("set-cookie").split(";")[0] + "; " + session,
    );
  }
  assert.equal(
    (await flow()).headers.get("location"),
    "/account.html?google=link",
  );
  assert.equal(
    (await flow(await login(env, "one"))).headers.get("location"),
    "/account.html?google=linked",
  );
  assert.equal(
    db.prepare("SELECT google_sub FROM users WHERE id='one'").get().google_sub,
    "test-sub",
  );
  const signed = await flow();
  assert.equal(signed.headers.get("location"), "/");
  assert.equal(signed.headers.getSetCookie().length, 2);
});
