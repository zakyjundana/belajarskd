import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadEditorialBatch02 } from "../scripts/load-editorial-batch.mjs";

const rates = loadEditorialBatch02().filter(q => /^SKD26-SET(0[1-9]|10)-TIU-01[5-8]$/.test(q.id))
  .sort((a, b) => a.id.localeCompare(b.id));
const canonical = JSON.parse(readFileSync(new URL("../data/BelajarSKD_QuestionBank_v3_draft.json", import.meta.url)));
const keys = new Map(canonical.sets.flatMap(s => s.questions.map(q => [q.id, q.answer])));

test("Batch 02 work rates have distinct unordered inputs and distinct rounded durations", () => {
  assert.equal(new Set(rates.map(q => q.id)).size, 40);
  const pairs = new Set();
  const answers = new Set();
  for (const { id, q, o, a } of rates) {
    const times = Array.from(q.matchAll(/(\d+) hari/g), m => Number(m[1]));
    assert.equal(times.length, 2, id);
    const [x, y] = times.sort((l, r) => l - r);
    assert.ok(x > 0, id);
    pairs.add(times.join("/"));
    // Round the exact fraction to hundredths without rounding either rate.
    const cents = Math.floor((200 * x * y + x + y) / (2 * (x + y)));
    assert.ok(cents < 100 * x, id);
    assert.equal(o[a], (cents / 100).toFixed(2) + " hari", id);
    assert.equal(new Set(o).size, 5, id);
    for (const option of o) assert.match(option, /^\d+\.\d{2} hari$/, id);
    answers.add(cents);
  }
  assert.equal(pairs.size, 40);
  assert.equal(answers.size, 40);
});

test("work-rate keys match both 426cf4e and canonical letters, with aligned option feedback", () => {
  assert.equal(rates.map(q => "ABCDE"[q.a]).join(""), "BEABEBDCAAEECCDEABDAACCDDCDCECDEDBAACEEC");
  for (const { id, a, o, option_explanations } of rates) {
    assert.equal("ABCDE"[a], keys.get(id), id);
    for (const [i, value] of o.entries()) {
      const note = option_explanations["ABCDE"[i]];
      assert.ok(note.includes(value), id);
      assert.equal(note.startsWith("Tepat."), i === a, id);
    }
  }
});
