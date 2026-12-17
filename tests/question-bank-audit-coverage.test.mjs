import test from "node:test";
import assert from "node:assert/strict";
import { auditBank, loadBank } from "../scripts/audit-question-bank.mjs";

test("primary question-bank audit counts application-loaded objective and TKP A-E explanations", () => {
  const bank = loadBank("question-bank/batch-02.js");
  const report = auditBank(bank, "Batch 02 Preview");
  assert.equal(report.questionCount, 1100);
  assert.equal(report.optionExplanationCount, 1100);
  assert.equal(report.optionExplanationCoveragePercent, 100);
  assert.equal(report.errors.length, 0);
  assert.equal(report.warnings.some((warning) => /do not yet have five item-specific option explanations/.test(warning)), false);
});

test("quality audit includes the 20-item supplementary anti-radicalism module", () => {
  const bank = loadBank("question-bank/anti-radicalism-practice.js");
  const report = auditBank(bank, "Anti-radicalism Supplement");
  assert.equal(report.questionCount, 20);
  assert.equal(report.actualDistribution.TKP, 20);
  assert.equal(report.actualDistribution.TWK, 0);
  assert.equal(report.actualDistribution.TIU, 0);
  assert.equal(report.optionExplanationCount, 20);
  assert.equal(report.errors.length, 0);
});
