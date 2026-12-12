import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { parseCsv } from "../scripts/analyze-pilot-responses.mjs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const context = { window: {} };
vm.runInNewContext(read("assets/pilot-capture.js"), context, { filename: "pilot-capture.js" });
const capture = context.window.SKD_PILOT_CAPTURE;

test("pilot CSV exports canonical source option indexes and preserves omissions", () => {
  const result = capture.createCsv({
    participant: "p-test-12345678",
    session: "pilot-session-test",
    items: [
      { id: "SKD26-SET01-TWK-001", optionIndexes: [2, 0, 4, 1, 3], o: ["A", "B", "C", "D", "E"] },
      { id: "SKD26-SET01-TKP-001", optionIndexes: [4, 3, 2, 1, 0], o: ["A", "B", "C", "D", "E"] }
    ],
    answers: { 0: 3 }
  });
  const rows = parseCsv(result.csv);
  assert.equal(result.rowCount, 2);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].question_id, "SKD26-SET01-TWK-001");
  assert.equal(rows[0].option_index, "1");
  assert.equal(rows[1].question_id, "SKD26-SET01-TKP-001");
  assert.equal(rows[1].option_index, "");
  assert.doesNotMatch(result.csv, /p-test-12345678.*\b(?:Alice|Bob|example@)/i);
});

test("pilot export skips generator items without stable source IDs", () => {
  const result = capture.createCsv({
    participant: "p-test-12345678",
    session: "pilot-session-test",
    items: [
      { id: "SKD26-SET01-TWK-001", optionIndexes: [0, 1, 2, 3, 4] },
      { id: null, optionIndexes: [0, 1, 2, 3, 4] }
    ],
    answers: { 0: 0, 1: 2 }
  });
  assert.equal(result.rowCount, 1);
  assert.match(result.csv, /SKD26-SET01-TWK-001/);
  assert.doesNotMatch(result.csv, /undefined|null/);
});

test("website offers a fixed-bank pilot and requires a deliberate CSV export click", () => {
  const home = read("index.html");
  const app = read("assets/app.js");
  assert.ok(home.indexOf('/assets/pilot-capture.js') < home.indexOf('/assets/app.js'));
  assert.match(app, /function buildPilot\(\)/);
  assert.match(app, /item\.id==='string'/);
  assert.match(app, /id="tpilot"/);
  assert.match(app, /pilot:true/);
  assert.match(app, /exportButton\.onclick/);
  assert.equal((app.match(/SKD_PILOT_CAPTURE\.download/g) || []).length, 1);
  assert.match(app, /Tidak meminta nama atau email dan tidak mengirim jawaban otomatis/);
  assert.match(app, /Ganti ID peserta anonim/);
});

test("pilot question selection deduplicates overlay records by stable ID", () => {
  const selected = capture.selectUniqueItems([
    { id: "Q1", version: "base" },
    { id: "Q1", version: "overlay" },
    { id: "Q2", version: "base" },
    { id: null, version: "generator" }
  ], 10);
  assert.equal(selected.length, 2);
  assert.equal(JSON.stringify(selected.map((item) => item.id)), JSON.stringify(["Q1", "Q2"]));
  assert.equal(selected[0].version, "overlay");
});
