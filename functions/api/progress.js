import { getCurrentUser } from "../_lib/auth.js";
import { errorResponse, isSameOrigin, json, readJson } from "../_lib/http.js";

const TOPIC_KEYS = new Set([
  "nas", "int", "bel", "kon", "bhs",
  "sil", "ana", "ind", "hit", "der", "kec", "cer", "fan", "fse", "fma",
  "pel", "jej", "sos", "tik", "pro", "rad"
]);
const DEVICE_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
const RECORD_ID_PATTERN = /^[A-Za-z0-9._:-]{1,96}$/;
const SUBTESTS = new Set(["TWK", "TIU", "TKP"]);
const MAX_DEVICES = 16;
const MAX_PRACTICE_HISTORY = 30;
const MAX_TRYOUT_HISTORY = 10;

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validText(value, max) {
  return typeof value === "string" && value.length > 0 && value.length <= max;
}

function validTimestamp(value) {
  return typeof value === "string" && value.length <= 40 &&
    Number.isFinite(Date.parse(value));
}

function safeInteger(value, min, max) {
  return Number.isSafeInteger(value) && value >= min && value <= max;
}

function validateStats(stats) {
  if (!isObject(stats)) return false;
  const devices = Object.keys(stats);
  if (devices.length > MAX_DEVICES) return false;

  for (const [deviceId, topics] of Object.entries(stats)) {
    if (!DEVICE_ID_PATTERN.test(deviceId) || !isObject(topics)) return false;
    if (Object.keys(topics).length > TOPIC_KEYS.size) return false;

    for (const [topic, counter] of Object.entries(topics)) {
      if (!TOPIC_KEYS.has(topic) || !isObject(counter)) return false;
      if (!safeInteger(counter.n, 0, 100000000) ||
          !safeInteger(counter.c, 0, counter.n) ||
          counter.n % 5 !== 0) return false;
    }
  }
  return true;
}

function validatePracticeHistory(history) {
  if (!Array.isArray(history) || history.length > MAX_PRACTICE_HISTORY) return false;
  const ids = new Set();

  for (const item of history) {
    if (!isObject(item) || !validText(item.id, 96) || !RECORD_ID_PATTERN.test(item.id) ||
        ids.has(item.id) || !validText(item.d, 64) ||
        !validTimestamp(item.createdAt) || !TOPIC_KEYS.has(item.k) ||
        !SUBTESTS.has(item.subtest) || !validText(item.title, 100) ||
        !safeInteger(item.total, 1, 10) ||
        !safeInteger(item.max, 5, 50) || item.max !== item.total * 5 ||
        !safeInteger(item.score, 0, item.max) ||
        !safeInteger(item.pct, 0, 100) ||
        !safeInteger(item.correct, 0, item.total) ||
        !safeInteger(item.incorrect, 0, item.total) ||
        item.correct + item.incorrect > item.total ||
        typeof item.tkp !== "boolean" ||
        item.tkp !== (item.subtest === "TKP") ||
        !safeInteger(item.bestScores, 0, item.total)) return false;
    ids.add(item.id);
  }
  return true;
}

function validateTryoutHistory(history) {
  if (!Array.isArray(history) || history.length > MAX_TRYOUT_HISTORY) return false;
  const ids = new Set();

  for (const item of history) {
    if (!isObject(item) || !validText(item.id, 96) || !RECORD_ID_PATTERN.test(item.id) ||
        ids.has(item.id) || !validText(item.d, 64) ||
        !validTimestamp(item.createdAt) ||
        !safeInteger(item.TWK, 0, 150) || item.TWK % 5 !== 0 ||
        !safeInteger(item.TIU, 0, 175) || item.TIU % 5 !== 0 ||
        !safeInteger(item.TKP, 0, 225) ||
        typeof item.ok !== "boolean" ||
        typeof item.r !== "string" || !/^[kbs1-5]{110}$/.test(item.r)) return false;
    ids.add(item.id);
  }
  return true;
}

function validateProgress(value) {
  if (!isObject(value) || value.version !== 1 ||
      !validateStats(value.stats) ||
      !validatePracticeHistory(value.practiceHistory) ||
      !validateTryoutHistory(value.tryoutHistory)) return false;

  return true;
}

async function currentUser(request, env) {
  if (!env.DB || !env.SESSION_SECRET) return null;
  return getCurrentUser(request, env);
}

async function getStoredProgress(env, userId) {
  return env.DB.prepare(
    "SELECT revision, progress_json, updated_at FROM user_learning_progress WHERE user_id = ? LIMIT 1"
  ).bind(userId).first();
}

function parseStoredProgress(row) {
  if (!row) return null;
  try {
    const value = JSON.parse(row.progress_json);
    return validateProgress(value) ? value : null;
  } catch {
    return null;
  }
}

export async function onRequestGet({ request, env }) {
  const user = await currentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);

  try {
    const row = await getStoredProgress(env, user.id);
    if (row && !parseStoredProgress(row)) {
      return errorResponse("Data progres akun perlu diperiksa pengelola.", 500);
    }
    return json({
      ok: true,
      userId: user.id,
      revision: row ? Number(row.revision) : 0,
      updatedAt: row?.updated_at || null,
      progress: row ? parseStoredProgress(row) : null
    });
  } catch {
    return errorResponse("Progres akun belum dapat dimuat. Coba lagi.", 503);
  }
}

export async function onRequestPut({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  const user = await currentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);

  const body = await readJson(request);
  if (!isObject(body) ||
      !safeInteger(body.expectedRevision, 0, Number.MAX_SAFE_INTEGER) ||
      !validateProgress(body.progress)) {
    return errorResponse("Format progres belajar tidak valid.");
  }

  // expectedUserId is an assertion from the preceding GET, never a row selector.
  // Reject a session/account switch between GET and PUT before reading or writing data.
  if (!validText(body.expectedUserId, 128) || body.expectedUserId !== user.id) {
    return json({ ok: false, conflict: true, accountChanged: true }, 409);
  }

  const progressJson = JSON.stringify(body.progress);
  const updatedAt = new Date().toISOString();

  try {
    const existing = await getStoredProgress(env, user.id);
    const revision = existing ? Number(existing.revision) : 0;
    if (revision !== body.expectedRevision) {
      return json({
        ok: false,
        conflict: true,
        revision,
        updatedAt: existing?.updated_at || null
      }, 409);
    }

    if (!existing) {
      try {
        await env.DB.prepare(
          "INSERT INTO user_learning_progress (user_id, revision, progress_json, updated_at) VALUES (?, 1, ?, ?)"
        ).bind(user.id, progressJson, updatedAt).run();
      } catch (insertError) {
        // A competing first-write may have inserted the unique user row after
        // our initial read. Only classify it as a conflict when that row exists.
        // If no row exists, preserve the database failure so the outer handler
        // returns 503 instead of disguising an outage as a client conflict.
        const latest = await getStoredProgress(env, user.id);
        if (!latest) throw insertError;
        return json({
          ok: false,
          conflict: true,
          revision: Number(latest.revision),
          updatedAt: latest.updated_at || null
        }, 409);
      }
      return json({ ok: true, userId: user.id, revision: 1, updatedAt });
    }

    const result = await env.DB.prepare(
      "UPDATE user_learning_progress SET progress_json = ?, revision = revision + 1, updated_at = ? " +
      "WHERE user_id = ? AND revision = ?"
    ).bind(progressJson, updatedAt, user.id, revision).run();

    if (Number(result?.meta?.changes || 0) !== 1) {
      const latest = await getStoredProgress(env, user.id);
      return json({
        ok: false,
        conflict: true,
        revision: latest ? Number(latest.revision) : 0,
        updatedAt: latest?.updated_at || null
      }, 409);
    }

    return json({
      ok: true,
      userId: user.id,
      revision: revision + 1,
      updatedAt
    });
  } catch {
    return errorResponse("Progres belum berhasil disimpan ke akun. Data lokal tetap aman.", 503);
  }
}
