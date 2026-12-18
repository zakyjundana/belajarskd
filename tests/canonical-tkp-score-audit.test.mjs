import { parseCsv } from "../scripts/analyze-pilot-responses.mjs";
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

test("canonical v3 has 450 five-level source explanations", () => {
  assert.equal(report.completeFiveLevelBreakdowns, 450);
  assert.equal(report.missingFiveLevelBreakdowns, 0);
});

test("same-text option comparison requires agreement across both banks", () => {
  assert.equal(report.normalizedStemMatchesWithAlternative, 41);
  assert.equal(report.matchedOptionTextsWithAlternative, 183);
  assert.equal(report.scoreAgreementsOnMatchedTexts, 183);
  assert.equal(report.scoreDisagreementsOnMatchedTexts, 0);
  assert.equal(report.agreementPercent, 100);
  assert.equal(report.disagreementBySet.SET01.disagreed, 0);
});

test("canonical repeated option text never receives conflicting internal scores", () => {
  assert.equal(report.duplicateCanonicalOptionTextGroups, 2);
  assert.equal(report.conflictingDuplicateCanonicalOptionTextGroups, 0);
});

test("canonical TKP score mappings vary by contextual item and cannot be copied by archetype suffix", () => {
  assert.equal(report.archetypeCount, 45);
  assert.deepEqual(report.scoreMapVariationByArchetype, { 8: 2, 9: 9, 10: 34 });
});

test("all 48 originally disputed options remain comparable and carry the reconciled weight", () => {
  const rows = parseCsv(readFileSync(new URL("../audits/rekonsiliasi-48.csv", import.meta.url), "utf8"));
  assert.equal(new Set(rows.map(r => r.id + r.opsi)).size, 48);
  for (const row of rows) {
    const canonical = questions.find(q => q.id === row.id);
    const fallback = alternative.find(q => q.id === row.id);
    assert.equal(canonical.options.find(o => o.key === row.opsi).text, row.teks);
    assert.notEqual(row.skor_lama, row.skor_editorial);
    assert.equal(canonical.scoring[row.opsi], Number(row.skor_editorial));
    assert.equal(fallback.scores[fallback.o.indexOf(row.teks)], Number(row.skor_editorial));
  }
});
