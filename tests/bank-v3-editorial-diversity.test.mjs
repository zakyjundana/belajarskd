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

test("compact bank contains 1,030 unique prompts and retains the SME-review status", async () => {
  const bank = await readJson("data/bank.json");

  assert.equal(bank.items.length, 1030);
  assert.equal(new Set(bank.items.map((q) => q.id)).size, 1030);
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

test("all ten source figural matrices are synchronized to Batch 02 with valid keys", async () => {
  const source = await readJson("data/BelajarSKD_QuestionBank_v3_draft.json");
  const batch = await loadBatch02();
  const sourceMatrices = source.sets.flatMap((set) => set.questions)
    .filter((q) => q.section === "TIU" && q.topic === "Figural – Matriks simbol");
  const batchById = new Map(batch.questions.map((q) => [q.id, q]));

  assert.equal(sourceMatrices.length, 10);

  for (const question of sourceMatrices) {
    const rows = question.question.split("\n").slice(1, 4)
      .map((line) => line.trim().split(/\s+/));
    assert.equal(rows.length, 3, question.id);
    assert.ok(rows.every((row) => row.length === 3), question.id);
    assert.equal(new Set(rows[0]).size, 3, question.id);
    assert.equal(new Set(rows[1]).size, 3, question.id);
    assert.equal(new Set(rows[2].filter((symbol) => symbol !== "?")).size, 2, question.id);

    // The second and third rows each shift the first row one position to the left.
    assert.deepEqual(rows[1], [rows[0][1], rows[0][2], rows[0][0]], question.id);
    assert.equal(rows[2][0], rows[0][2], question.id);
    assert.equal(rows[2][1], rows[0][0], question.id);

    const missing = rows[0][1];
    assert.equal(rows[2][2], "?", question.id);
    const correctOption = question.options.find((option) => option.key === question.answer)?.text;
    assert.equal(correctOption, missing, question.id);

    const batchItem = batchById.get(question.id);
    assert.ok(batchItem, question.id);
    assert.deepEqual(Array.from(batchItem.o), question.options.map((option) => option.text), question.id);
    assert.equal(batchItem.a, "ABCDE".indexOf(question.answer), question.id);
    assert.equal(batchItem.p, question.explanation, question.id);
    assert.match(batchItem.q, /<table><tbody>/, question.id);
    for (const symbol of rows.flat().filter((value) => value !== "?")) {
      assert.ok(batchItem.q.includes("<td>" + symbol + "</td>"), question.id + ": missing " + symbol);
    }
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
    assert.equal(item.p, escapeHtml(original.explanation), item.id);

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
