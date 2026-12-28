import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

globalThis.crypto ??= webcrypto;

import { onRequestGet, onRequestPut } from "../functions/api/progress.js";
import { createSessionCookie } from "../functions/_lib/auth.js";

const ORIGIN = "https://belajarskd.pages.dev";
const SESSION_SECRET = "progress-sync-integration-secret-0123456789";

class ProgressD1 {
  constructor(userIds = ["user-a", "user-b"]) {
    this.failProgressInsert = false;
    this.users = new Map(userIds.map((id) => [id, {
      id,
      email: id + "@example.test",
      display_name: id,
      email_verified_at: "2026-12-01T00:00:00.000Z",
      session_version: 0
    }]));
    this.sessions = [];
    this.progress = new Map();
  }

  prepare(sql) {
    const db = this;
    let params = [];
    return {
      bind(...values) {
        params = values;
        return this;
      },
      async run() {
        if (sql.includes("DELETE FROM auth_sessions")) {
          const [now] = params;
          db.sessions = db.sessions.filter((row) =>
            row.expiresAt > now && row.revokedAt === null
          );
          return { meta: { changes: 0 } };
        }
        if (sql.includes("INSERT INTO auth_sessions")) {
          const [sessionHash, userId, expiresAt] = params;
          db.sessions.push({ sessionHash, userId, expiresAt, revokedAt: null });
          return { meta: { changes: 1 } };
        }
        if (sql.includes("INSERT INTO user_learning_progress")) {
          if (db.failProgressInsert) throw new Error("D1 unavailable");
          const [userId, progressJson, updatedAt] = params;
          if (db.progress.has(userId)) throw new Error("UNIQUE constraint failed");
          db.progress.set(userId, {
            revision: 1,
            progress_json: progressJson,
            updated_at: updatedAt
          });
          return { meta: { changes: 1 } };
        }
        if (sql.includes("UPDATE user_learning_progress")) {
          const [progressJson, updatedAt, userId, expectedRevision] = params;
          const row = db.progress.get(userId);
          if (!row || row.revision !== expectedRevision) {
            return { meta: { changes: 0 } };
          }
          db.progress.set(userId, {
            revision: row.revision + 1,
            progress_json: progressJson,
            updated_at: updatedAt
          });
          return { meta: { changes: 1 } };
        }
        throw new Error("Unexpected D1 run query: " + sql);
      },
      async first() {
        if (sql.includes("INNER JOIN auth_sessions")) {
          const [userId, sessionHash, now, version] = params;
          const session = db.sessions.find((row) =>
            row.userId === userId &&
            row.sessionHash === sessionHash &&
            row.revokedAt === null &&
            row.expiresAt > now
          );
          const user = db.users.get(userId);
          if (!session || !user ||
              Number(user.session_version) !== version ||
              !user.email_verified_at) return null;
          return user;
        }
        if (sql.includes("FROM user_learning_progress WHERE user_id = ?")) {
          const [userId] = params;
          const row = db.progress.get(userId);
          return row ? { ...row } : null;
        }
        throw new Error("Unexpected D1 first query: " + sql);
      }
    };
  }
}

async function sessionFor(db, userId) {
  const env = { DB: db, SESSION_SECRET };
  const cookie = await createSessionCookie(userId, env, 0);
  return { env, cookie: cookie.split(";")[0] };
}

function request(method, path, cookie, body, origin = ORIGIN) {
  return new Request(ORIGIN + path, {
    method,
    headers: {
      ...(cookie ? { Cookie: cookie } : {}),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(origin ? { Origin: origin } : {})
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
}

function snapshot({ suffix = "first" } = {}) {
  return {
    version: 1,
    stats: {
      deviceA_1234: {
        nas: { n: 5, c: 4 }
      }
    },
    practiceHistory: [{
      id: "practice-" + suffix,
      d: "16/12/2026",
      createdAt: "2026-12-16T03:00:00.000Z",
      k: "nas",
      subtest: "TWK",
      title: "Nasionalisme",
      total: 5,
      max: 25,
      score: 20,
      pct: 80,
      correct: 4,
      incorrect: 1,
      tkp: false,
      bestScores: 0
    }],
    tryoutHistory: [{
      id: "tryout-" + suffix,
      d: "16/12/2026",
      createdAt: "2026-12-16T03:05:00.000Z",
      TWK: 100,
      TIU: 120,
      TKP: 180,
      ok: false,
      r: "k".repeat(110)
    }]
  };
}

async function readProgress(env, cookie) {
  const response = await onRequestGet({
    request: request("GET", "/api/progress", cookie),
    env
  });
  return { response, body: await response.json() };
}

async function writeProgress(env, cookie, expectedUserId, expectedRevision, progress) {
  const response = await onRequestPut({
    request: request("PUT", "/api/progress", cookie, {
      expectedUserId,
      expectedRevision,
      progress
    }),
    env
  });
  return { response, body: await response.json() };
}

test("one account can save on device A, load on device B, and sync B's update back to A", async () => {
  const db = new ProgressD1();
  const deviceA = await sessionFor(db, "user-a");
  const deviceB = await sessionFor(db, "user-a");
  const initial = snapshot();

  const saved = await writeProgress(deviceA.env, deviceA.cookie, "user-a", 0, initial);
  assert.equal(saved.response.status, 200);
  assert.equal(saved.body.revision, 1);

  const loadedOnB = await readProgress(deviceB.env, deviceB.cookie);
  assert.equal(loadedOnB.response.status, 200);
  assert.equal(loadedOnB.body.userId, "user-a");
  assert.equal(loadedOnB.body.revision, 1);
  assert.deepEqual(loadedOnB.body.progress, initial);

  const updated = snapshot({ suffix: "updated-on-b" });
  updated.stats.deviceB_5678 = { nas: { n: 10, c: 8 } };
  const savedOnB = await writeProgress(deviceB.env, deviceB.cookie, "user-a", 1, updated);
  assert.equal(savedOnB.response.status, 200);
  assert.equal(savedOnB.body.revision, 2);

  const loadedAgainOnA = await readProgress(deviceA.env, deviceA.cookie);
  assert.equal(loadedAgainOnA.response.status, 200);
  assert.equal(loadedAgainOnA.body.revision, 2);
  assert.deepEqual(loadedAgainOnA.body.progress, updated);
});

test("progress is isolated by authenticated account, not by a client-supplied user ID", async () => {
  const db = new ProgressD1();
  const accountA = await sessionFor(db, "user-a");
  const accountB = await sessionFor(db, "user-b");

  const savedA = await writeProgress(
    accountA.env, accountA.cookie, "user-a", 0, snapshot({ suffix: "private-a" })
  );
  assert.equal(savedA.response.status, 200);

  const emptyB = await readProgress(accountB.env, accountB.cookie);
  assert.equal(emptyB.response.status, 200);
  assert.equal(emptyB.body.userId, "user-b");
  assert.equal(emptyB.body.progress, null);
  assert.equal(emptyB.body.revision, 0);

  const savedB = await writeProgress(
    accountB.env, accountB.cookie, "user-b", 0, snapshot({ suffix: "private-b" })
  );
  assert.equal(savedB.response.status, 200);

  const readA = await readProgress(accountA.env, accountA.cookie);
  const readB = await readProgress(accountB.env, accountB.cookie);
  assert.equal(readA.body.progress.practiceHistory[0].id, "practice-private-a");
  assert.equal(readB.body.progress.practiceHistory[0].id, "practice-private-b");
});

test("stale device revision receives 409 and cannot overwrite a newer server snapshot", async () => {
  const db = new ProgressD1();
  const deviceA = await sessionFor(db, "user-a");
  const deviceB = await sessionFor(db, "user-a");

  const first = await writeProgress(
    deviceA.env, deviceA.cookie, "user-a", 0, snapshot({ suffix: "revision-one" })
  );
  assert.equal(first.response.status, 200);

  const second = await writeProgress(
    deviceB.env, deviceB.cookie, "user-a", 1, snapshot({ suffix: "revision-two" })
  );
  assert.equal(second.response.status, 200);
  assert.equal(second.body.revision, 2);

  const stale = await writeProgress(
    deviceA.env, deviceA.cookie, "user-a", 1, snapshot({ suffix: "stale-device" })
  );
  assert.equal(stale.response.status, 409);
  assert.equal(stale.body.conflict, true);
  assert.equal(stale.body.revision, 2);

  const latest = await readProgress(deviceA.env, deviceA.cookie);
  assert.equal(latest.body.progress.practiceHistory[0].id, "practice-revision-two");
});

test("account switch, missing session, and cross-origin writes fail closed", async () => {
  const db = new ProgressD1();
  const accountA = await sessionFor(db, "user-a");

  const switched = await writeProgress(
    accountA.env, accountA.cookie, "user-b", 0, snapshot()
  );
  assert.equal(switched.response.status, 409);
  assert.equal(switched.body.accountChanged, true);

  const anonymous = await onRequestGet({
    request: request("GET", "/api/progress", null),
    env: accountA.env
  });
  assert.equal(anonymous.status, 401);

  const crossOrigin = await onRequestPut({
    request: request("PUT", "/api/progress", accountA.cookie, {
      expectedUserId: "user-a",
      expectedRevision: 0,
      progress: snapshot()
    }, "https://attacker.example"),
    env: accountA.env
  });
  assert.equal(crossOrigin.status, 403);
});


test("concurrent writes from two devices with the same revision allow exactly one winner", async () => {
  const db = new ProgressD1();
  const deviceA = await sessionFor(db, "user-a");
  const deviceB = await sessionFor(db, "user-a");

  const initial = await writeProgress(
    deviceA.env, deviceA.cookie, "user-a", 0, snapshot({ suffix: "before-race" })
  );
  assert.equal(initial.response.status, 200);
  assert.equal(initial.body.revision, 1);

  const candidateA = snapshot({ suffix: "concurrent-device-a" });
  candidateA.stats.deviceA_1234.nas = { n: 10, c: 8 };
  const candidateB = snapshot({ suffix: "concurrent-device-b" });
  candidateB.stats.deviceB_5678 = { nas: { n: 15, c: 12 } };

  // Both requests deliberately use the same observed revision. The SQL
  // compare-and-swap must make the update atomic: one wins, one conflicts.
  const [resultA, resultB] = await Promise.all([
    writeProgress(deviceA.env, deviceA.cookie, "user-a", 1, candidateA),
    writeProgress(deviceB.env, deviceB.cookie, "user-a", 1, candidateB)
  ]);

  const results = [resultA, resultB];
  assert.equal(results.filter((result) => result.response.status === 200).length, 1);
  assert.equal(results.filter((result) => result.response.status === 409).length, 1);

  const winner = resultA.response.status === 200 ? candidateA : candidateB;
  const conflict = results.find((result) => result.response.status === 409);
  assert.equal(conflict.body.conflict, true);
  assert.equal(conflict.body.revision, 2);

  const latest = await readProgress(deviceA.env, deviceA.cookie);
  assert.equal(latest.response.status, 200);
  assert.equal(latest.body.revision, 2);
  assert.deepEqual(latest.body.progress, winner);
});


test("concurrent first writes from two devices create one row and preserve the winner", async () => {
  const db = new ProgressD1();
  const deviceA = await sessionFor(db, "user-a");
  const deviceB = await sessionFor(db, "user-a");
  const candidateA = snapshot({ suffix: "first-write-a" });
  candidateA.stats.deviceA_1234.nas = { n: 10, c: 8 };
  const candidateB = snapshot({ suffix: "first-write-b" });
  candidateB.stats.deviceB_5678 = { nas: { n: 15, c: 12 } };

  const [resultA, resultB] = await Promise.all([
    writeProgress(deviceA.env, deviceA.cookie, "user-a", 0, candidateA),
    writeProgress(deviceB.env, deviceB.cookie, "user-a", 0, candidateB)
  ]);

  const results = [resultA, resultB];
  assert.equal(results.filter((result) => result.response.status === 200).length, 1);
  assert.equal(results.filter((result) => result.response.status === 409).length, 1);
  const winner = resultA.response.status === 200 ? candidateA : candidateB;
  const conflict = results.find((result) => result.response.status === 409);
  assert.equal(conflict.body.conflict, true);
  assert.equal(conflict.body.revision, 1);

  const latest = await readProgress(deviceA.env, deviceA.cookie);
  assert.equal(latest.response.status, 200);
  assert.equal(latest.body.revision, 1);
  assert.deepEqual(latest.body.progress, winner);
});

test("a failed first-write INSERT with no competing row returns 503, not 409", async () => {
  const db = new ProgressD1();
  db.failProgressInsert = true;
  const device = await sessionFor(db, "user-a");

  const failed = await writeProgress(
    device.env, device.cookie, "user-a", 0, snapshot({ suffix: "insert-outage" })
  );
  assert.equal(failed.response.status, 503);
  assert.equal(failed.body.conflict, undefined);
  assert.equal(db.progress.has("user-a"), false);
});

function dailyFixture(){
  const ids=Array.from({length:250},(_,i)=>'q:SKD26-SET01-TWK-'+i);
  return {
    bank:Object.fromEntries(ids.map(id=>[id,{score:null,stage:0,due:20800,last:20800,at:1797120000000}])),
    days:[20798,20799],best:2,
    plan:{day:20800,ids:[...ids.slice(0,4),'g:der:4294967295'],scores:[0,5]},
    cleared:{'q:retired':1797120000001}
  };
}
test('large Daon bank, partial mission and streak sync only within the account and survive a legacy write',async()=>{
  const db=new ProgressD1(),a=await sessionFor(db,'user-a'),b=await sessionFor(db,'user-a'),other=await sessionFor(db,'user-b');
  const daily=dailyFixture();
  assert.ok(JSON.stringify(daily).length>16384);
  const save=(device,rev,progress)=>writeProgress(device.env,device.cookie,'user-a',rev,progress);
  assert.equal((await save(a,0,{...snapshot(),daily})).response.status,200);
  const read=async device=>(await readProgress(device.env,device.cookie)).body.progress;
  assert.deepEqual((await read(b)).daily,daily);
  assert.equal(await read(other),null);
  daily.days.push(20800);
  daily.best=3;
  daily.plan.scores.push(5,5,5);
  assert.equal((await save(b,1,{...snapshot(),daily})).response.status,200);
  assert.equal((await save(a,1,snapshot())).response.status,409);
  assert.equal((await save(a,2,snapshot())).response.status,200);
  assert.deepEqual((await read(a)).daily,daily);
});
test('invalid daily refs, duplicate days, scores and review schedules cannot enter account storage',async()=>{
  const db=new ProgressD1(),a=await sessionFor(db,'user-a');
  for (const change of [
    d=>d.plan.ids[0]='<img>',
    d=>d.days.push(20799),
    d=>d.plan.scores.push(8),
    d=>d.bank[d.plan.ids[0]].stage=2,
    d=>d.cleared[d.plan.ids[0]]=1,
    d=>d.plan.ids[1]=d.plan.ids[0]
  ]){
    const daily=dailyFixture();change(daily);
    assert.equal((await writeProgress(a.env,a.cookie,'user-a',0,{...snapshot(),daily})).response.status,400);
  }
  assert.equal(db.progress.size,0);
});

test('study preferences and lesson persist across legacy writes, invalid settings fail closed',async()=>{
  const db=new ProgressD1(),a=await sessionFor(db,'user-a'),b=await sessionFor(db,'user-a');
  const daily=dailyFixture();
  const study={goal:450,minutes:30,exam:20828,at:100},lesson={k:'der',day:20800,at:120};
  const save=(rev,fields)=>writeProgress(a.env,a.cookie,'user-a',rev,{...snapshot(),daily:{...daily,...fields}});
  for(const fields of [{study:{...study,goal:551}},{study:{...study,minutes:0}},{study:{...study,exam:'tomorrow'}},{lesson:{...lesson,k:'unknown'}}]){
    assert.equal((await save(0,fields)).response.status,400);
  }
  assert.equal((await save(0,{study,lesson})).response.status,200);
  assert.equal((await save(1,{})).response.status,200);
  const loaded=(await readProgress(b.env,b.cookie)).body.progress.daily;
  assert.deepEqual(loaded.study,study);
  assert.deepEqual(loaded.lesson,lesson);
});

test('journey keeps unchecked items across older clients and rejects unknown tasks or uploaded text',async()=>{
  const db=new ProgressD1(),a=await sessionFor(db,'user-a'),b=await sessionFor(db,'user-a');
  const save=(rev,journey)=>writeProgress(a.env,a.cookie,'user-a',rev,{...snapshot(),daily:{...dailyFixture(),journey}});
  for(const bad of [{'5-5':1},{'6-4':1},{'7-1':'text'},{'1-1':0},{'8-1':2}]){
    assert.equal((await save(0,bad)).response.status,400);
  }
  assert.equal((await save(0,{'5-4':1,'6-3':2,'7-4':3})).response.status,200);
  assert.equal((await save(1,{'7-4':-4})).response.status,200);
  assert.equal((await save(2,undefined)).response.status,200);
  const saved=(await readProgress(b.env,b.cookie)).body.progress.daily;
  assert.deepEqual(saved.journey,{'5-4':1,'6-3':2,'7-4':-4});
});
