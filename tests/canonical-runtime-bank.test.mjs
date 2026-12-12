import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { auditRuntimeBank, loadEditorialBatch02 } from "../scripts/audit-runtime-bank.mjs";

const root = new URL("../", import.meta.url);
const source = JSON.parse(
  readFileSync(new URL("../data/BelajarSKD_QuestionBank_v3_draft.json", import.meta.url), "utf8")
);
const compact = JSON.parse(
  readFileSync(new URL("../data/bank.json", import.meta.url), "utf8")
);
const editorialQuestions = loadEditorialBatch02();
const report = auditRuntimeBank(source, compact, editorialQuestions);

test("compact website records align with the canonical v3 source", () => {
  assert.equal(report.sourceQuestionCount, 1100);
  assert.equal(report.compactQuestionCount, 1030);
  assert.deepEqual(report.sourceDistribution, { TWK: 300, TIU: 350, TKP: 450 });
  assert.deepEqual(report.compactDistribution, { TWK: 300, TIU: 280, TKP: 450 });
  assert.equal(report.alignedObjectiveItems, 580);
  assert.equal(report.alignedTkpItems, 450);
  assert.equal(report.missingFromCompactCount, 70);
  assert.deepEqual(report.errors, []);
});

test("the compact converter preserves each canonical TKP score against the sorted option", () => {
  assert.equal(report.tkpItemsWithExplicitScores, 450);
  assert.equal(report.tkpItemsWithRuntimeScoreRationales, 33);
  assert.equal(report.tkpItemsWithoutCanonicalRationales, 417);
});

test("runtime objective explanation coverage measures only notes that survive the app's exact-match import", () => {
  assert.equal(report.objectiveItemsWithCanonicalOptionExplanations, 0);
  assert.equal(report.objectiveItemsWithRuntimeOptionExplanations, 93);
  assert.equal(report.objectiveItemsWithoutRuntimeOptionExplanations, 487);
});

test("the alternative bank's TKP rationales are not attached to mismatched canonical questions", () => {
  assert.equal(report.retainedAlternativeTkpRationales, 0);
});

test("compact omissions are the separate TIU generator-path items, not missing TWK or TKP", () => {
  const compactIds = new Set(compact.items.map((item) => item.id));
  const missing = source.sets.flatMap((set) => set.questions)
    .filter((question) => !compactIds.has(question.id));
  assert.equal(missing.length, 70);
  assert.ok(missing.every((question) =>
    question.section === "TIU" &&
    (/Deret angka|Figural/i.test(question.topic))
  ));
});
