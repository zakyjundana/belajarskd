import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const bank = JSON.parse(read("data/bank.json"));

function loadCapture(storage = new Map()) {
  const context = {
    window: {},
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: (key) => storage.delete(key)
    },
    globalThis: { crypto: { randomUUID: () => "uuid-" + Math.random().toString(36).slice(2, 14) } }
  };
  vm.runInNewContext(read("assets/pilot-capture.js"), context, { filename: "pilot-capture.js" });
  return context.window.SKD_PILOT_CAPTURE;
}

function loadBuildPilot(capture, bankItems) {
  const app = read("assets/app.js");
  const start = app.indexOf("function buildPilot(){");
  const end = app.indexOf("function tryout(anim){", start);
  assert.ok(start >= 0 && end > start);
  const context = {
    window: { SKD_PILOT_CAPTURE: capture },
    BANK: bankItems,
    shuf: (items) => items.slice().reverse(),
    inst: (raw) => ({ id: raw.id, k: raw.k, raw })
  };
  vm.runInNewContext(app.slice(start, end) + "\nglobalThis.buildPilot = buildPilot;", context);
  return context.buildPilot;
}

test("pilot builds a full 110-item canonical form once the runtime bank is loaded", () => {
  const capture = loadCapture();
  const items = loadBuildPilot(capture, bank.items)();
  assert.ok(items, "pilot package must build from the loaded bank");
  assert.equal(items.length, 110);
  assert.match(items.form, /^SET(0[1-9]|10)$/);
  const sections = JSON.parse(JSON.stringify(items.map((item) => item.s)));
  assert.deepEqual(sections.slice(0, 30), Array(30).fill("TWK"));
  assert.deepEqual(sections.slice(30, 65), Array(35).fill("TIU"));
  assert.deepEqual(sections.slice(65), Array(45).fill("TKP"));
  assert.equal(new Set(items.map((item) => item.id)).size, 110);
  for (const item of items) {
    assert.ok(item.id.startsWith("SKD26-" + items.form + "-"), item.id + " belongs to " + items.form);
  }
});

test("the same anonymous participant keeps the same form; forms spread across participants", () => {
  const storage = new Map();
  const capture = loadCapture(storage);
  const first = capture.assignForm(10);
  for (let i = 0; i < 5; i += 1) assert.equal(capture.assignForm(10), first);

  const seen = new Set();
  for (let i = 0; i < 200; i += 1) {
    capture.resetParticipantId();
    const form = capture.assignForm(10);
    assert.ok(Number.isInteger(form) && form >= 0 && form < 10);
    seen.add(form);
  }
  assert.ok(seen.size >= 8, "200 participants should reach most of the 10 forms");
});

test("pilot refuses to build from the legacy pool instead of weakening the 30/35/45 check", () => {
  const capture = loadCapture();
  const legacyOnly = bank.items.filter((item) => !item.id.includes("-SET01-")).slice(0, 50);
  assert.equal(loadBuildPilot(capture, legacyOnly)(), null);
  assert.equal(loadBuildPilot(capture, [])(), null);
});
