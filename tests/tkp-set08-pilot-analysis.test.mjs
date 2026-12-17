import test from "node:test";
import assert from "node:assert/strict";
import { analyzeSet08Pilot, loadSet08Registry, parseCsv } from "../scripts/analyze-tkp-set08-pilot.mjs";

test("pilot CSV parser preserves quoted commas and blank omissions", () => {
  const rows = parseCsv('participant_id,session_id,question_id,option_index,bank_version\nP-1,S-1,SKD26-SET08-TKP-001,,"3.0.0-draft"\nP-2,S-2,SKD26-SET08-TKP-001,2,"3.0.0-draft"');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].option_index, "");
  assert.equal(rows[1].option_index, "2");
});

test("synthetic 100-participant pilot produces 45 item reports without claiming validity", () => {
  const registry = loadSet08Registry(process.cwd());
  assert.equal(registry.size, 45);
  const rows = [];
  for (let participant = 0; participant < 100; participant += 1) {
    let questionIndex = 0;
    for (const question of registry.values()) {
      const omitted = (participant + questionIndex) % 17 === 0;
      const optionIndex = (participant + questionIndex) % 5;
      rows.push({
        participant_id: "P-" + participant,
        session_id: "S-" + participant,
        question_id: question.id,
        option_index: omitted ? "" : String(optionIndex),
        bank_version: "3.0.0-draft"
      });
      questionIndex += 1;
    }
  }
  const report = analyzeSet08Pilot(registry, rows);
  assert.deepEqual(report.errors, []);
  assert.equal(report.summary.participantCount, 100);
  assert.equal(report.summary.sessionCount, 100);
  assert.equal(report.summary.completeSessions, 100);
  assert.equal(report.summary.interpretation, "pilot_target_reached_not_proof_of_validity");
  assert.equal(report.items.length, 45);
  assert.ok(report.items.every((item) => item.responseCount === 100));
  assert.ok(report.items.every((item) => item.options.length === 5));
  assert.ok(report.items.some((item) => item.omittedCount > 0));
});

test("analyzer rejects repeated participant sessions and duplicate response rows", () => {
  const registry = loadSet08Registry(process.cwd());
  const question = registry.values().next().value;
  const row = {
    participant_id: "P-repeat", session_id: "S-1", question_id: question.id,
    option_index: "0", bank_version: "3.0.0-draft"
  };
  const duplicate = analyzeSet08Pilot(registry, [row, row]);
  assert.ok(duplicate.errors.some((error) => error.includes("Duplicate participant/session/question")));
  const repeated = analyzeSet08Pilot(registry, [
    row,
    { ...row, session_id: "S-2" }
  ]);
  assert.ok(repeated.errors.some((error) => error.includes("more than one session")));
});
