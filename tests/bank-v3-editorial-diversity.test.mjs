import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const readText = (path) => readFile(new URL(path, root), "utf8");
const readJson = async (path) => JSON.parse(await readText(path));
const normalize = (value) => String(value ?? "")
  .normalize("NFKC")
  .trim()
  .replace(/\s+/g, " ")
  .toLocaleLowerCase("id-ID");

function uniquePrompts(items, getPrompt, label) {
  const seen = new Map();
  for (const item of items) {
    const prompt = normalize(getPrompt(item));
    assert.ok(prompt, label + ": empty prompt " + item.id);
    const firstId = seen.get(prompt);
    assert.equal(firstId, undefined, label + ": duplicate prompt in " + firstId + " and " + item.id);
    seen.set(prompt, item.id);
  }
}

async function loadBatch02() {
  const context = { window: {} };
  vm.runInNewContext(await readText("question-bank/batch-02.js"), context);
  return context.window.SKD_BATCH_02;
}

test("v3 source keeps all 1,100 prompts unique and remains a draft for SME review", async () => {
  const source = await readJson("data/BelajarSKD_QuestionBank_v3_draft.json");
  const questions = source.sets.flatMap((set) => set.questions);

  assert.equal(questions.length, 1100);
  assert.equal(new Set(questions.map((q) => q.id)).size, 1100);
  assert.equal(source.release_status, "draft_requires_SME_review");
  uniquePrompts(questions, (q) => q.question, "v3 source");
});

test("compact bank contains 1,100 unique prompts and retains the SME-review status", async () => {
  const bank = await readJson("data/bank.json");

  assert.equal(bank.items.length, 1100);
  assert.equal(new Set(bank.items.map((q) => q.id)).size, 1100);
  assert.equal(bank.status, "draft_requires_SME_review");
  uniquePrompts(bank.items, (q) => q.q, "compact bank");
});

test("revised percentage questions have correct recalculated answer keys", async () => {
  const source = await readJson("data/BelajarSKD_QuestionBank_v3_draft.json");
  const questions = new Map(source.sets.flatMap((set) => set.questions).map((q) => [q.id, q]));
  const expected = {
    "SKD26-SET04-TIU-004": { total: 420, rate: 15, value: 63 },
    "SKD26-SET08-TIU-008": { total: 520, rate: 35, value: 182 },
    "SKD26-SET10-TIU-004": { total: 440, rate: 15, value: 66 }
  };

  for (const [id, spec] of Object.entries(expected)) {
    const question = questions.get(id);
    assert.ok(question, id);
    const answer = question.options.find((option) => option.key === question.answer)?.text;
    assert.equal(Number(answer), spec.total * spec.rate / 100, id);
    assert.equal(Number(answer), spec.value, id);
    assert.match(question.explanation, new RegExp(String(spec.total)));
  }
});

test("canonical, Batch 02 and runtime figural matrices are one source with matching keys and A-E notes", async () => {
  const source = await readJson("data/BelajarSKD_QuestionBank_v3_draft.json");
  const bank = await readJson("data/bank.json");
  const batch = await loadBatch02();
  const context = { window: { SKD_BATCH_02: batch } };
  vm.runInNewContext(await readText("question-bank/batch-02-objective-option-explanations.js"), context);
  const sourceMatrices = source.sets.flatMap((set) => set.questions)
    .filter((q) => q.section === "TIU" && q.topic === "Figural – Matriks simbol");
  const compactById = new Map(bank.items.map((item) => [item.id, item]));
  const batchById = new Map(batch.questions.map((q) => [q.id, q]));
  // Independently solved: see the cell-by-cell rules in twk-tiu-deep-audit.test.mjs.
  const expected = {
    "SKD26-SET01-TIU-035": "▲", "SKD26-SET02-TIU-035": "↑", "SKD26-SET03-TIU-035": "■■■",
    "SKD26-SET04-TIU-035": "□●", "SKD26-SET05-TIU-035": "↓", "SKD26-SET06-TIU-035": "●",
    "SKD26-SET07-TIU-035": "■■■■■■", "SKD26-SET08-TIU-035": "↓↗", "SKD26-SET09-TIU-035": "●○●○",
    "SKD26-SET10-TIU-035": "●●●●●"
  };

  assert.equal(sourceMatrices.length, 10);
  assert.equal(new Set(sourceMatrices.map((q) => q.question)).size, 10, "matrix grids must not repeat");
  assert.equal(new Set(sourceMatrices.map((q) => q.explanation)).size, 10, "each matrix needs its own rationale");

  for (const question of sourceMatrices) {
    const keyed = question.options.find((option) => option.key === question.answer)?.text;
    assert.equal(keyed, expected[question.id], question.id);
    assert.equal(question.options.filter((option) => option.text === keyed).length, 1, question.id);

    const rows = question.question.split("\n").slice(1, 4).map((line) => line.trim().split(/\s+/));
    const batchItem = batchById.get(question.id);
    assert.ok(batchItem, question.id);
    const batchRows = [...batchItem.q.matchAll(/<tr>(.*?)<\/tr>/g)]
      .map((row) => [...row[1].matchAll(/<td>(.*?)<\/td>/g)].map((cell) => cell[1]));
    assert.equal(JSON.stringify(batchRows), JSON.stringify(rows), question.id + " grid");
    assert.equal(JSON.stringify(Array.from(batchItem.o)), JSON.stringify(question.options.map((o) => o.text)), question.id);
    assert.equal(batchItem.a, "ABCDE".indexOf(question.answer), question.id);
    assert.equal(batchItem.p, question.explanation, question.id);
    assert.equal(JSON.stringify(batchItem.option_explanations), JSON.stringify(question.option_explanations), question.id + " fallback notes");

    const notes = question.option_explanations;
    assert.ok(notes[question.answer].startsWith("Tepat: " + keyed), question.id);
    for (const option of question.options) {
      assert.ok(notes[option.key].includes(option.text), question.id + " " + option.key);
      if (option.key !== question.answer) assert.ok(notes[option.key].startsWith("Tidak tepat"), question.id);
    }

    const item = compactById.get(question.id);
    assert.ok(item, question.id);
    assert.equal(item.k, "fma", question.id);
    assert.equal(item.p, question.explanation, question.id + " runtime reasoning");
    assert.equal(item.q, question.question.replaceAll("\n", "<br>"), question.id + " runtime grid");
    assert.deepEqual(item.o, question.options.map((option) => option.text), question.id);
    assert.equal(item.a, "ABCDE".indexOf(question.answer), question.id);
    assert.deepEqual(item.option_explanations, notes, question.id);
  }
});


test("every compact item preserves its source options, key or TKP score order", async () => {
  const source = await readJson("data/BelajarSKD_QuestionBank_v3_draft.json");
  const bank = await readJson("data/bank.json");
  const sourceById = new Map(source.sets.flatMap((set) => set.questions).map((q) => [q.id, q]));
  const escapeHtml = (value) => String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\n/g, "<br>");

  for (const item of bank.items) {
    const original = sourceById.get(item.id);
    assert.ok(original, item.id);
    assert.equal(item.q, escapeHtml(original.question), item.id);
    const rationale = original.section === "TKP"
      ? String(original.explanation).replace(/(Skor\s+[1-5])\s*\([A-E]\)\s*:/gi, "$1:")
      : original.explanation;
    assert.equal(item.p, escapeHtml(rationale), item.id);

    if (original.section === "TKP") {
      const order = ["A", "B", "C", "D", "E"].sort(
        (a, b) => original.scoring[b] - original.scoring[a]
      );
      const expectedOptions = order.map((key) =>
        escapeHtml(original.options.find((option) => option.key === key).text)
      );
      assert.equal(item.tkp, 1, item.id);
      assert.deepEqual(item.o, expectedOptions, item.id);
    } else {
      assert.deepEqual(item.o, original.options.map((option) => escapeHtml(option.text)), item.id);
      assert.equal(item.a, "ABCDE".indexOf(original.answer), item.id);
    }
  }
});
