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

import { loadQuestionBanks, analyzePilot } from "../scripts/analyze-pilot-responses.mjs";
import { loadSet08Registry, analyzeSet08Pilot } from "../scripts/analyze-tkp-set08-pilot.mjs";

test("browser CSV, general analytics and Set 08 agree for every compact option", () => {
  const bank = JSON.parse(read("data/bank.json"));
  const source = JSON.parse(read("data/BelajarSKD_QuestionBank_v3_draft.json"));
  const byId = new Map(source.sets.flatMap(s => s.questions).map(q => [q.id, q]));
  const all = loadQuestionBanks();
  const set08 = loadSet08Registry();
  const items = bank.items.map(q => ({ id: q.id, optionIndexes: [3, 2, 4, 0, 1] }));
  assert.equal(items.length, 1100);
  for (let display = 0; display < 5; display++) {
    const answers = items.map(() => display);
    const rows = parseCsv(capture.createCsv({ items, answers, participant: "p-test", session: "s-test" }).csv);
    const general = analyzePilot(all, rows);
    const special = analyzeSet08Pilot(set08, rows.filter(r => set08.has(r.question_id)));
    assert.deepEqual(special.errors, []);
    const reports = new Map(general.itemReports.map(r => [r.questionId, r]));
    for (const [i, raw] of bank.items.entries()) {
      const q = byId.get(raw.id);
      const compactIndex = items[i].optionIndexes[display];
      const index = raw.tkp ? "ABCDE".indexOf(Object.keys(q.scoring)
        .find(k => q.scoring[k] === raw.scores[compactIndex])) : compactIndex;
      const option = reports.get(raw.id).options[index];
      assert.equal(option.selectedCount, 1, raw.id);
      assert.equal(option.optionText, q.options[index].text, raw.id);
      if (raw.tkp) assert.equal(option.assignedEditorialScore, raw.scores[compactIndex], raw.id);
      else assert.equal(option.isKey, raw.a === compactIndex, raw.id);
      if (set08.has(raw.id)) {
        const report = special.items.find(r => r.questionId === raw.id);
        assert.equal(report.options[index].selectedCount, 1, raw.id);
        assert.equal(report.meanScoreIncludingOmissions, raw.scores[compactIndex], raw.id);
      }
    }
  }
});

test("legacy browser sessions map compact positions while manual source rows retain letters", () => {
  const registry = loadSet08Registry();
  const q = [...registry.values()].find(item => item.scores[0] !== 5);
  const row = { participant_id: "P", session_id: "pilot-fixture-SET08", question_id: q.id, option_index: "0" };
  const mean = input => analyzeSet08Pilot(registry, [input]).items.find(r => r.questionId === q.id).meanScoreIncludingOmissions;
  assert.equal(mean(row), 5);
  assert.equal(mean({ ...row, session_id: "manual" }), q.scores[0]);
  assert.equal(mean({ ...row, option_index_basis: "canonical" }), q.scores[0]);
  assert.equal(mean({ ...row, option_index: "" }), 0);
  assert.throws(() => mean({ ...row, option_index_basis: "display" }), /Unknown pilot option mapping/);
});
