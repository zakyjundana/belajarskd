import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const canonical = JSON.parse(readFileSync(new URL("../data/BelajarSKD_QuestionBank_v3_draft.json", import.meta.url), "utf8"));
const runtime = JSON.parse(readFileSync(new URL("../data/bank.json", import.meta.url), "utf8"));
const app = readFileSync(new URL("../assets/app.js", import.meta.url), "utf8");
const letters = ["A", "B", "C", "D", "E"];
const set08 = canonical.sets.flatMap((set) => set.questions)
  .filter((question) => question.id.startsWith("SKD26-SET08-TKP-"));
const runtimeById = new Map(runtime.items.map((item) => [item.id, item]));

function parseScoreRationales(explanation) {
  const notes = {};
  const pattern = /Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([\s\S]*?)(?=\s*Skor\s+[1-5]\s*\([A-E]\)\s*:|$)/g;
  let match;
  while ((match = pattern.exec(explanation))) notes[match[2]] = match[3].trim();
  return notes;
}

test("Set 08 canonical source and browser-import bank contain the same 45 TKP items", () => {
  assert.equal(set08.length, 45);
  const runtimeSet = runtime.items.filter((item) => item.id.startsWith("SKD26-SET08-TKP-"));
  assert.equal(runtimeSet.length, 45);
  assert.equal(new Set(runtimeSet.map((item) => item.id)).size, 45);

  for (const question of set08) {
    const item = runtimeById.get(question.id);
    assert.ok(item, question.id + " must exist in /data/bank.json");
    assert.equal(item.q, question.question, question.id + " stem");
    assert.deepEqual(item.o, question.options.map((option) => option.text), question.id + " option order");
    assert.equal(item.a, question.options.findIndex((option) => option.key === question.answer), question.id + " answer index");
    assert.deepEqual(item.scores, question.options.map((option) => question.scoring[option.key]), question.id + " option scores");
    assert.deepEqual(item.score_rationales, parseScoreRationales(question.explanation), question.id + " score rationales");
    assert.equal(item.p, question.explanation, question.id + " general explanation");
    assert.equal(item.tkp, 1);
    assert.deepEqual(item.scores.slice().sort((a, b) => a - b), [1, 2, 3, 4, 5]);
    assert.equal(item.scores[item.a], 5, question.id + " keyed option must receive score 5");
    assert.deepEqual(Object.keys(item.score_rationales).sort(), letters);
  }
});

test("Set 08 browser loader rejects missing or malformed explicit score maps and rationales", () => {
  assert.ok(app.includes("fetch('/data/bank.json'"));
  assert.ok(app.includes("x.id.startsWith('SKD26-SET08-TKP-')"));
  assert.ok(app.includes("scores.length!==5||scores.some((score,index)=>score!==index+1)"));
  assert.ok(app.includes("!notes||[...L].some(letter=>typeof notes[letter]!=='string'||!notes[letter].trim())"));
  assert.ok(app.includes("raw.id?.startsWith('SKD26-SET08-TKP-')"));
  assert.ok(app.includes("!raw.score_rationales||[...L].some(letter=>typeof raw.score_rationales[letter]!=='string'||!raw.score_rationales[letter].trim())"));
});

test("option shuffling preserves each Set 08 option's score and rationale association", () => {
  const permutations = [
    [4, 2, 0, 3, 1],
    [1, 4, 3, 0, 2],
    [3, 0, 4, 1, 2]
  ];
  for (const question of set08) {
    const item = runtimeById.get(question.id);
    for (const order of permutations) {
      const displayedOptions = order.map((index) => item.o[index]);
      const displayedScores = order.map((index) => item.scores[index]);
      const displayedRationales = order.map((index) => item.score_rationales[letters[index]]);
      assert.deepEqual(displayedOptions, order.map((index) => question.options[index].text));
      assert.deepEqual(displayedScores, order.map((index) => question.scoring[letters[index]]));
      assert.deepEqual(displayedRationales, order.map((index) => parseScoreRationales(question.explanation)[letters[index]]));
    }
  }
});
