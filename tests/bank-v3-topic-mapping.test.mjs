import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const readJson = async (path) => JSON.parse(await readFile(new URL(path, root), "utf8"));

test("all Anti Radikalisme questions map to the Anti Radikalisme pool", async () => {
  const [source, bank] = await Promise.all([
    readJson("data/BelajarSKD_QuestionBank_v3_draft.json"),
    readJson("data/bank.json")
  ]);
  const sourceQuestions = source.sets.flatMap((set) => set.questions);
  const radicalism = sourceQuestions.filter(
    (q) => q.section === "TKP" && /radikalisme/i.test(q.topic)
  );
  const byId = new Map(bank.items.map((item) => [item.id, item]));

  assert.equal(radicalism.length, 65);
  assert.equal(new Set(radicalism.map(q => q.set)).size, 10);
  assert.equal(radicalism.filter(q => q.set === 1).length, 3);
  for (const question of radicalism) {
    assert.equal(byId.get(question.id)?.k, "rad", question.id);
  }
});

test("Etika penggunaan fasilitas remains in Profesionalisme, not Pelayanan Publik", async () => {
  const [source, bank] = await Promise.all([
    readJson("data/BelajarSKD_QuestionBank_v3_draft.json"),
    readJson("data/bank.json")
  ]);
  const sourceQuestions = source.sets.flatMap((set) => set.questions);
  const facilityQuestion = sourceQuestions.find(
    (q) => q.section === "TKP" && q.topic === "Etika penggunaan fasilitas"
  );
  const byId = new Map(bank.items.map((item) => [item.id, item]));

  assert.ok(facilityQuestion);
  assert.equal(byId.get(facilityQuestion.id)?.k, "pro");
});
