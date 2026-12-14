import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const context = { window: {} };
vm.runInNewContext(read("question-bank/batch-02.js"), context, { filename: "batch-02.js" });
const bank = context.window.SKD_BATCH_02;
const objective = bank.questions.filter((q) => q.id.includes("-TWK-") || q.id.includes("-TIU-"));
const before = new Map(objective.map((q) => [q.id, JSON.stringify({ q: q.q, o: q.o, a: q.a, p: q.p })]));

vm.runInNewContext(read("question-bank/batch-02-editorial-explanations.js"), context, {
  filename: "batch-02-editorial-explanations.js"
});
vm.runInNewContext(read("question-bank/batch-02-objective-option-explanations.js"), context, {
  filename: "batch-02-objective-option-explanations.js"
});

test("645 previously missing objective questions receive five A-E explanations", () => {
  assert.equal(objective.length, 650);
  assert.deepEqual(
    { ...context.window.SKD_OBJECTIVE_EXPLANATIONS_STATUS },
    {
      status: "editorial_draft_requires_human_review",
      expected: 645,
      applied: 645,
      optionCount: 3225
    }
  );
  for (const q of objective) {
    for (const letter of ["A", "B", "C", "D", "E"]) {
      const note = q.option_explanations?.[letter];
      assert.equal(typeof note, "string", q.id + " missing " + letter);
      assert.ok(note.trim().length >= 60, q.id + " explanation too short for " + letter);
      assert.doesNotMatch(note, /Opsi ini mengusulkan tindakan:/, q.id + " retains generic TWK placeholder for " + letter);
    }
  }
});

test("option explanations do not alter question stems, options, keys or main explanations", () => {
  for (const q of objective) {
    assert.equal(
      JSON.stringify({ q: q.q, o: q.o, a: q.a, p: q.p }),
      before.get(q.id),
      q.id + " source fields changed"
    );
  }
});

test("the 450 TKP items remain outside the objective explanation sidecar", () => {
  const tkp = bank.questions.filter((q) => q.id.includes("-TKP-"));
  assert.equal(tkp.length, 450);
  assert.ok(tkp.every((q) => !q.option_explanations || q.score_rationales),
    "objective sidecar must not change TKP score data");
});

test("TIU option notes distinguish syllogism errors and avoid unit duplication", () => {
  const syllogism = bank.questions.find((q) => q.id === "SKD26-SET01-TIU-019");
  const syllogismNotes = syllogism.option_explanations;
  assert.match(syllogismNotes.A, /bertentangan langsung dengan premis/);
  assert.match(syllogismNotes.C, /membalik arah hubungan/);
  assert.match(syllogismNotes.E, /mengubah kuantor “sebagian” menjadi “semua”/);

  const negativeSyllogism = bank.questions.find((q) => q.id === "SKD26-SET01-TIU-020");
  assert.match(negativeSyllogism.option_explanations.D, /hubungan tidak diketahui, padahal dua premis telah membentuk rantai/);
  assert.match(negativeSyllogism.option_explanations.E, /membalik arah hubungan/i);

  const workRate = bank.questions.find((q) => q.id === "SKD26-SET01-TIU-015");
  assert.doesNotMatch(JSON.stringify(workRate.option_explanations), /hari hari/);

  const matrix = bank.questions.find((q) => q.id === "SKD26-SET01-TIU-035");
  // Matrix notes now come from the canonical source and name each item's own rule
  // (the old shared "siklus ● → ▲ → ■" template was attached to unrelated matrices too).
  assert.match(matrix.option_explanations.B, /bergeser satu posisi/);
  assert.match(matrix.option_explanations.B, /sel kosong harus ▲/);
  const rotation = bank.questions.find((q) => q.id === "SKD26-SET02-TIU-035");
  assert.doesNotMatch(JSON.stringify(rotation.option_explanations), /siklus simbolnya/i);
});

test("a negative universal conclusion rejects positive claims about the same relation", () => {
  const q = bank.questions.find((item) => item.id === "SKD26-SET01-TIU-020");
  assert.match(q.option_explanations.B, /bertentangan langsung dengan kesimpulan/);
  assert.match(q.option_explanations.C, /bertentangan langsung dengan kesimpulan/);
  assert.match(q.option_explanations.E, /membalik arah hubungan/);
});
