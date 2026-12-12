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
  assert.equal(report.objectiveItemsWithCanonicalOptionExplanations, 60);
  assert.equal(report.objectiveItemsWithRuntimeOptionExplanations, 153);
  assert.equal(report.objectiveItemsWithoutRuntimeOptionExplanations, 427);
  assert.equal(report.retainedAlternativeObjectiveExplanations, 93);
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

test("canonical TWK set 01 carries five item-specific explanations in the compact bank", () => {
  const canonical = source.sets.flatMap((set) => set.questions)
    .filter((question) => question.section === "TWK" && question.option_explanations);
  assert.equal(canonical.length, 60);
  for (const question of canonical) {
    assert.deepEqual(Object.keys(question.option_explanations).sort(), ["A","B","C","D","E"]);
    assert.match(question.option_explanations[question.answer], /^Tepat/);
    for (const letter of ["A","B","C","D","E"]) {
      assert.ok(question.option_explanations[letter].length >= 45, question.id + " " + letter);
    }
    const compactItem = compact.items.find((item) => item.id === question.id);
    assert.deepEqual(compactItem.option_explanations, question.option_explanations);
  }
});

test("TWK EYD answer uses the correct weekday for 12 January 2027", () => {
  const question = source.sets.flatMap((set) => set.questions)
    .find((item) => item.id === "SKD26-SET01-TWK-015");
  assert.equal(question.answer, "A");
  assert.match(question.options.find((option) => option.key === "A").text, /Selasa, 12 Januari 2027/);
  assert.doesNotMatch(question.options.find((option) => option.key === "A").text, /Senin, 12 Januari 2027/);
});

test("the revised TWK correlation distractor has only one intended correct answer", () => {
  const question = source.sets.flatMap((set) => set.questions)
    .find((item) => item.id === "SKD26-SET02-TWK-012");
  assert.equal(question.answer, "D");
  assert.match(question.options.find((option) => option.key === "E").text, /melainkan tetapi/);
  assert.match(question.option_explanations.E, /mencampur dua penghubung/);
});

test("all 60 canonical TWK Set 01 and Set 02 items have five mapped explanations in compact data", () => {
  const canonical = source.sets.flatMap((set) => set.questions)
    .filter((question) => question.section === "TWK" && question.option_explanations);
  assert.equal(canonical.length, 60);
  for (const question of canonical) {
    const item = compact.items.find((candidate) => candidate.id === question.id);
    assert.ok(item, question.id);
    assert.deepEqual(item.option_explanations, question.option_explanations);
    assert.equal(Object.keys(item.option_explanations).sort().join(""), "ABCDE");
  }
});
