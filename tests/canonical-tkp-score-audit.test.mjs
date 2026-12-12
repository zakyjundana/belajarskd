import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { auditCanonicalTkp } from "../scripts/audit-canonical-tkp.mjs";
import { loadEditorialBatch02 } from "../scripts/audit-runtime-bank.mjs";

const source = JSON.parse(
  readFileSync(new URL("../data/BelajarSKD_QuestionBank_v3_draft.json", import.meta.url), "utf8")
);
const questions = source.sets.flatMap((set) => set.questions);
const alternative = loadEditorialBatch02();
const report = auditCanonicalTkp(questions, alternative);

test("canonical v3 TKP has 450 valid five-option score maps", () => {
  assert.equal(report.questionCount, 450);
  assert.deepEqual(report.scoreDistribution, { 1: 450, 2: 450, 3: 450, 4: 450, 5: 450 });
  assert.deepEqual(report.errors, []);
});

test("canonical v3 has only 33 five-level source explanations; remaining 417 stay explicitly pending", () => {
  assert.equal(report.completeFiveLevelBreakdowns, 33);
  assert.equal(report.missingFiveLevelBreakdowns, 417);
});

test("same-text option comparison records the canonical-versus-alternative score disagreements", () => {
  assert.equal(report.normalizedStemMatchesWithAlternative, 45);
  assert.equal(report.matchedOptionTextsWithAlternative, 171);
  assert.equal(report.scoreAgreementsOnMatchedTexts, 112);
  assert.equal(report.scoreDisagreementsOnMatchedTexts, 59);
  assert.equal(report.agreementPercent, 65.5);
  assert.equal(report.disagreementBySet.SET01.disagreed, 59);
});

test("canonical repeated option text never receives conflicting internal scores", () => {
  assert.equal(report.duplicateCanonicalOptionTextGroups, 2);
  assert.equal(report.conflictingDuplicateCanonicalOptionTextGroups, 0);
});

test("canonical TKP score mappings vary by contextual item and cannot be copied by archetype suffix", () => {
  assert.equal(report.archetypeCount, 45);
  assert.deepEqual(report.scoreMapVariationByArchetype, { 8: 1, 9: 12, 10: 32 });
});
