import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { auditBank, loadBank } from "../scripts/audit-question-bank.mjs";

const bank = loadBank("question-bank/batch-02.js");
const items = bank.questions;

test("Batch 02 summaries remain distinct under the standard audit normalization", () => {
  const report = auditBank(bank);
  assert.equal(report.repeatedRationaleGroups, 0);
  assert.equal(report.repeatedRationaleRecords, 0);
  assert.equal(report.uniqueRationaleCount, 1100);
  assert.equal(bank.audit_summary.reused_rationale_groups, report.repeatedRationaleGroups);
  assert.equal(bank.audit_summary.questions_affected_by_reused_rationales, report.repeatedRationaleRecords);
  for (const item of items) {
    assert.ok(!item.p.includes(item.id), item.id);
    assert.ok(!item.p.includes(item.q), item.id);
  }
});

test("the 450 calibrated TKP mappings and option reasons match reviewed baseline 6b95d1f", () => {
  const tkp = items.filter(q => q.tkp).map(q => [q.id, q.o, q.scores, q.score_rationales]);
  assert.equal(tkp.length, 450);
  const fingerprint = createHash("sha256").update(JSON.stringify(tkp)).digest("hex");
  assert.equal(fingerprint, "04b4849a384bd880113b9a4388db352df5ffe06750b36d9857c8538c185930ed");
});

test("TKP variants add reasoning beyond a workplace label or an ID", () => {
  const tkp = items.filter(q => q.tkp);
  const workplaces = new Set(tkp.map(q => q.q.split(",")[0].replace(/^Di /, "")));
  assert.equal(workplaces.size, 10);
  const distinct = new Set();
  for (const { id, p } of tkp) {
    let text = p.toLowerCase();
    for (const workplace of workplaces) text = text.replaceAll(workplace, "");
    text = text.replace(/[^a-z]+/g, " ").trim();
    assert.ok(!distinct.has(text), id);
    distinct.add(text);
  }
  const examples = [
    ["administrasi kependudukan", /kartu keluarga/],
    ["layanan kesehatan", /triase/],
    ["penanganan bencana", /logistik/]
  ];
  for (const [workplace, evidence] of examples) {
    const item = tkp.find(q => q.id.endsWith("TKP-001") && q.q.includes(workplace));
    assert.match(item.p, evidence, item.id);
    assert.match(item.p, /urutan manual/);
  }
});

test("TWK cases apply the same principle to different decisions", () => {
  const summary = id => items.find(q => q.id === "SKD26-" + id).p;
  assert.match(summary("SET01-TWK-001"), /agenda.*tanpa mewajibkan/);
  assert.match(summary("SET02-TWK-001"), /jadwal pemakaian ruang/);
  assert.match(summary("SET03-TWK-001"), /penerima bantuan.*keyakinan/);
  assert.match(summary("SET01-TWK-021"), /kehadiran palsu/);
  assert.match(summary("SET02-TWK-021"), /Paraf pemeriksa/);
});

test("combined-rate explanations reach the keyed duration and syllogisms state the actual conclusion", () => {
  for (const q of items) {
    const duration = q.q.match(/ A menyelesaikan pekerjaan dalam (\d+) hari dan .+ B dalam (\d+) hari/);
    if (duration) {
      const a = Number(duration[1]), b = Number(duration[2]);
      assert.equal(q.o[q.a], (a * b / (a + b)).toFixed(2) + " hari", q.id);
      assert.ok(q.p.includes(q.o[q.a]), q.id);
    }
    if (/TIU-0(21|23)$/.test(q.id)) {
      assert.ok(q.p.toLowerCase().includes(q.o[q.a].toLowerCase()), q.id);
    }
  }
});
