import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCsv } from "../scripts/analyze-pilot-responses.mjs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const source = JSON.parse(read("data/BelajarSKD_QuestionBank_v3_draft.json"));
const canonicalTkp = source.sets.flatMap((set) => set.questions)
  .filter((question) => question.section === "TKP");
const packet = JSON.parse(read("question-bank/tkp-independent-review-packet.json"));
const csv = parseCsv(read("question-bank/tkp-independent-review-response-template.csv"));
const matrix = parseCsv(read("question-bank/tkp-independent-review-matrix.csv"));
const canonicalById = new Map(canonicalTkp.map((question) => [question.id, question]));

test("blind packet covers the 450 canonical website TKP items across 45 archetypes", () => {
  assert.equal(packet.source_file, "data/BelajarSKD_QuestionBank_v3_draft.json");
  assert.equal(packet.source_version, source.question_bank_version);
  assert.equal(packet.question_count, 450);
  assert.equal(packet.questions.length, 450);
  assert.equal(canonicalTkp.length, 450);
  assert.equal(new Set(packet.questions.map((question) => question.question_id)).size, 450);
  assert.equal(new Set(packet.questions.map((question) => question.archetype_id)).size, 45);
  assert.deepEqual(
    new Set(packet.questions.map((question) => question.question_id)),
    new Set(canonicalTkp.map((question) => question.id))
  );
});

test("blind packet hides canonical scores, rationales, answer keys and review metadata", () => {
  for (const question of packet.questions) {
    for (const hiddenField of [
      "scores", "score_rationales", "scoring", "answer", "a", "explanation",
      "difficulty", "priority", "review_focus", "source_option_keys"
    ]) {
      assert.equal(hiddenField in question, false, question.question_id + " exposes " + hiddenField);
    }
    assert.equal(question.options.length, 5);
    assert.deepEqual(question.options.map((option) => option.label), ["A","B","C","D","E"]);
  }
});

test("blind packet prompts and option text match canonical v3 exactly, with every item's option order shuffled", () => {
  for (const blind of packet.questions) {
    const original = canonicalById.get(blind.question_id);
    assert.ok(original, blind.question_id);
    assert.equal(blind.prompt, original.question, blind.question_id);
    const reviewed = blind.options.map((option) => option.text).slice().sort();
    const expected = original.options.map((option) => option.text).slice().sort();
    assert.deepEqual(reviewed, expected, blind.question_id);
    assert.ok(
      blind.options.some((option, index) => option.text !== original.options[index].text),
      blind.question_id + " must not retain the original source option order"
    );
  }
});

test("blind response CSV has one row per canonical question and all reviewer fields", () => {
  assert.equal(csv.length, 450);
  const headers = Object.keys(csv[0]);
  assert.equal(headers.length, 24);
  for (const field of [
    "prompt", "option_A", "option_E", "review_score_A", "review_score_E",
    "reason_A", "reason_E", "preferred_option", "decision", "reviewer_code"
  ]) assert.ok(headers.includes(field), "missing CSV field " + field);

  for (const row of csv) {
    const blind = packet.questions.find((question) => question.question_id === row.question_id);
    assert.ok(blind, row.question_id);
    assert.equal(row.prompt, blind.prompt);
    for (const label of ["A","B","C","D","E"]) {
      assert.equal(row["option_" + label], blind.options.find((option) => option.label === label).text);
      assert.equal(row["review_score_" + label], "");
      assert.equal(row["reason_" + label], "");
    }
  }
});

test("review matrix covers all 45 canonical archetypes with ten source variants each", () => {
  assert.equal(matrix.length, 45);
  assert.equal(new Set(matrix.map((row) => row.archetype_id)).size, 45);
  for (const row of matrix) {
    const ids = row.variant_question_ids.split("|");
    assert.equal(ids.length, 10, row.archetype_id);
    assert.equal(Number(row.variant_count), 10);
    assert.ok(ids.every((id) => canonicalById.has(id)), row.archetype_id);
    assert.ok(row.review_focus.length > 40, row.archetype_id);
  }
});

test("review template preserves the final qualification field for every reviewer", () => {
  const lines = read("question-bank/tkp-independent-review-response-template.csv").trimEnd().split(/\r?\n/);
  assert.equal(lines.length, 451);
  for (const row of lines.slice(1)) assert.ok(row.endsWith(",".repeat(15)), row.slice(0, 20));
});
