import test from "node:test";
import assert from "node:assert/strict";
import { analyzePilot, loadQuestionBanks, parseCsv } from "../scripts/analyze-pilot-responses.mjs";

test("CSV parser handles quoted commas and escaped quotes", () => {
  const rows = parseCsv('participant_id,session_id,question_id,option_index,note\nP1,S1,Q1,0,"quoted, value"\nP2,S1,Q1,1,"say ""hi"""');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].note, "quoted, value");
  assert.equal(rows[1].note, 'say "hi"');
});

test("pilot analytics calculates objective difficulty, distractors and discrimination", () => {
  const questions = new Map([
    ["TWK-1", { id: "TWK-1", subtest: "TWK", keyIndex: 0, options: ["key", "d1", "d2", "d3", "d4"] }],
    ["TWK-2", { id: "TWK-2", subtest: "TWK", keyIndex: 0, options: ["key", "d1", "d2", "d3", "d4"] }]
  ]);
  const rows = [];
  for (let i = 0; i < 20; i += 1) {
    const high = i < 10;
    rows.push({ participant_id: "P" + i, session_id: "S1", question_id: "TWK-1", option_index: high ? 0 : 1 });
    rows.push({ participant_id: "P" + i, session_id: "S1", question_id: "TWK-2", option_index: high ? 0 : 1 });
  }
  const report = analyzePilot(questions, rows, { minSample: 10 });
  const item = report.itemReports.find((x) => x.questionId === "TWK-1");
  assert.equal(item.responseCount, 20);
  assert.equal(item.proportionCorrect, 0.5);
  assert.equal(item.empiricalDifficulty, "moderate");
  assert.ok(item.upperLowerDiscrimination > 0.9);
  assert.equal(item.options[0].isKey, true);
  assert.equal(item.options[1].selectedCount, 10);
});

test("TKP analysis reports editorial score distribution without claiming official scoring", () => {
  const questions = new Map([
    ["TKP-1", { id: "TKP-1", subtest: "TKP", options: ["best", "good", "mid", "low", "worst"], scores: [5, 4, 3, 2, 1] }]
  ]);
  const rows = [];
  for (let i = 0; i < 20; i += 1) {
    rows.push({ participant_id: "P" + i, session_id: "S1", question_id: "TKP-1", option_index: i < 10 ? 0 : 4 });
  }
  const report = analyzePilot(questions, rows, { minSample: 10 });
  const item = report.itemReports[0];
  assert.equal(item.meanEditorialScore, 3);
  assert.equal(item.options[0].assignedEditorialScore, 5);
  assert.match(report.method.tkp, /does not validate/);
});

test("invalid and duplicate response rows are reported", () => {
  const questions = new Map([["Q1", { id: "Q1", subtest: "TWK", keyIndex: 0, options: ["A","B","C","D","E"] }]]);
  const report = analyzePilot(questions, [
    { participant_id: "P1", question_id: "Q1", option_index: "0" },
    { participant_id: "P1", question_id: "Q1", option_index: "1" },
    { participant_id: "", question_id: "Q1", option_index: "2" },
    { participant_id: "P2", question_id: "MISSING", option_index: "0" }
  ]);
  assert.equal(report.sample.duplicateRows, 1);
  assert.equal(report.sample.invalidRows, 1);
  assert.equal(report.sample.unknownIds, 1);
});

test("omitted answers remain in the administered denominator and score zero", () => {
  const questions = new Map([
    ["TWK-1", { id: "TWK-1", subtest: "TWK", keyIndex: 0, options: ["key", "d1", "d2", "d3", "d4"] }]
  ]);
  const report = analyzePilot(questions, [
    { participant_id: "P1", session_id: "S1", question_id: "TWK-1", option_index: "0" },
    { participant_id: "P2", session_id: "S1", question_id: "TWK-1", option_index: "1" },
    { participant_id: "P3", session_id: "S1", question_id: "TWK-1", option_index: "" }
  ], { minSample: 3 });
  const item = report.itemReports[0];
  assert.equal(item.responseCount, 3);
  assert.equal(item.answeredCount, 2);
  assert.equal(item.omittedCount, 1);
  assert.equal(item.omissionPercent, 33.3);
  assert.equal(item.proportionCorrect, 0.3333);
  assert.equal(item.options[0].selectedPercentOfAnswered, 50);
});

test("repeated participant IDs are counted separately from unique participants and flagged", () => {
  const questions = new Map([
    ["TWK-1", { id: "TWK-1", subtest: "TWK", keyIndex: 0, options: ["key", "d1", "d2", "d3", "d4"] }]
  ]);
  const report = analyzePilot(questions, [
    { participant_id: "P1", session_id: "S1", question_id: "TWK-1", option_index: "0" },
    { participant_id: "P1", session_id: "S2", question_id: "TWK-1", option_index: "0" },
    { participant_id: "P2", session_id: "S1", question_id: "TWK-1", option_index: "1" }
  ]);
  assert.equal(report.sample.participants, 2);
  assert.equal(report.sample.participantSessions, 3);
  assert.equal(report.sample.repeatedParticipants, 1);
  assert.ok(report.warnings.some((warning) => warning.includes("multiple sessions")));
});


test("production pilot loader uses the website's calibrated TKP scores", () => {
  const questions = loadQuestionBanks();
  const item = questions.get("SKD26-SET01-TKP-003");
  assert.ok(item, "representative Batch 02 TKP item must load");
  assert.ok(Array.isArray(item.scores) && item.scores.length === 5);
  assert.ok(item.scoreRationales, "calibration sidecar rationales must be loaded");
  for (const letter of ["A", "B", "C", "D", "E"]) {
    assert.match(item.scoreRationales[letter], /^Skor /, letter + " rationale must be present");
  }
  const tkpCount = [...questions.values()].filter((question) => question.subtest === "TKP").length;
  assert.equal(tkpCount, 480, "pilot registry includes 10 Batch 01, 450 Batch 02, and 20 supplemental TKP items");
});
