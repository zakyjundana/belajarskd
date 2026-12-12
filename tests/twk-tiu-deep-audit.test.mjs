import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const source = JSON.parse(await readFile(new URL("data/BelajarSKD_QuestionBank_v3_draft.json", root), "utf8"));
const compact = JSON.parse(await readFile(new URL("data/bank.json", root), "utf8"));
const questions = source.sets.flatMap((set) => set.questions);
const byId = new Map(questions.map((question) => [question.id, question]));
const itemById = new Map(compact.items.map((item) => [item.id, item]));
const get = (id) => {
  const question = byId.get(id);
  assert.ok(question, "missing source question " + id);
  return question;
};
const compactGet = (id) => {
  const item = itemById.get(id);
  assert.ok(item, "missing compact question " + id);
  return item;
};
const escapeHtml = (value) => String(value)
  .replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;"
  })[character])
  .replace(/\n/g, "<br>");

test("audited bank retains full draft inventory and SME-review status", () => {
  assert.equal(questions.length, 1100);
  assert.equal(questions.filter((question) => question.section === "TWK").length, 300);
  assert.equal(questions.filter((question) => question.section === "TIU").length, 350);
  assert.equal(questions.filter((question) => question.section === "TKP").length, 450);
  assert.equal(source.release_status, "draft_requires_SME_review");
  assert.equal(compact.status, "draft_requires_SME_review");
  assert.equal(compact.items.length, 1030);
});

test("high-priority TWK corrections are mirrored into the live compact bank without changing keys", () => {
  const expectedKeys = {
    "SKD26-SET01-TWK-006": "B",
    "SKD26-SET01-TWK-010": "D",
    "SKD26-SET01-TWK-013": "E",
    "SKD26-SET01-TWK-015": "A",
    "SKD26-SET01-TWK-027": "C",
    "SKD26-SET02-TWK-002": "C",
    "SKD26-SET02-TWK-017": "C",
    "SKD26-SET05-TWK-018": "D",
    "SKD26-SET06-TWK-020": "E",
    "SKD26-SET06-TWK-025": "B",
    "SKD26-SET07-TWK-019": "B",
    "SKD26-SET08-TWK-019": "E",
    "SKD26-SET08-TWK-026": "B",
    "SKD26-SET10-TWK-020": "D",
    "SKD26-SET03-TWK-016": "B"
  };
  for (const [id, key] of Object.entries(expectedKeys)) {
    const question = get(id);
    const item = compactGet(id);
    assert.equal(question.answer, key, id);
    assert.equal(item.a, "ABCDE".indexOf(key), id);
    assert.equal(item.q, escapeHtml(question.question), id + " compact prompt");
    assert.equal(item.p, escapeHtml(question.explanation), id + " compact rationale");
    assert.deepEqual(item.o, question.options.map((option) => escapeHtml(option.text)), id + " compact options");
  }
  assert.match(get("SKD26-SET01-TWK-006").explanation, /UU 25\/2009 Pasal 19/);
  assert.match(get("SKD26-SET01-TWK-013").explanation, /PerKPK 1\/2026/);
  assert.match(get("SKD26-SET01-TWK-013").explanation, /10 hari kerja/);
  assert.match(get("SKD26-SET01-TWK-013").explanation, /30 hari kerja/);
  assert.match(get("SKD26-SET01-TWK-015").options.find((option) => option.key === "A").text, /Selasa, 12 Januari 2027/);
  assert.equal(new Date(Date.UTC(2027, 0, 12)).getUTCDay(), 2);
  assert.match(get("SKD26-SET01-TWK-027").options.find((option) => option.key === "C").text, /uji konsekuensi/);
  assert.match(get("SKD26-SET02-TWK-017").question, /bukan perdagangan internasional/);
  assert.match(get("SKD26-SET05-TWK-018").question, /dengan sengaja/);
  assert.match(get("SKD26-SET06-TWK-025").explanation, /UU Nomor 23 Tahun 2019/);
  assert.match(get("SKD26-SET08-TWK-019").explanation, /nepotisme/);
  assert.doesNotMatch(get("SKD26-SET08-TWK-019").explanation, /^Kolusi adalah/);
  assert.match(get("SKD26-SET08-TWK-026").explanation, /UU 3\/2025/);
  assert.match(get("SKD26-SET10-TWK-020").explanation, /Pasal 622 ayat \(1\) huruf l/);
});

test("all 190 arithmetic TIU items reproduce the keyed answer", () => {
  const tiu = questions.filter((question) => question.section === "TIU");
  const checked = new Map();
  const numericAnswer = (question) => {
    const option = question.options.find((candidate) => candidate.key === question.answer);
    assert.ok(option, question.id + " key must point to an option");
    const match = String(option.text).match(/-?\d+(?:[,.]\d+)?/);
    assert.ok(match, question.id + " keyed option must contain a numeric result");
    return Number(match[0].replace(",", "."));
  };
  for (const question of tiu) {
    let expected = null;
    if (question.topic === "Numerik – Persentase") {
      const total = question.question.match(/(?:menerima|Dari)\s+(\d+)\s+(?:berkas|permohonan)/i);
      const rate = question.question.match(/(\d+)%\s+(?:berkas|belum lengkap)/i);
      if (total && rate) {
        const amount = Number(total[1]), percentage = Number(rate[1]);
        expected = question.question.includes("belum lengkap")
          ? amount * (100 - percentage) / 100
          : amount * percentage / 100;
      }
    } else if (question.topic === "Numerik – Perbandingan") {
      const match = question.question.match(/Sebanyak\s+(\d+)\s+[\s\S]*?perbandingan\s+(\d+):(\d+)/i);
      if (match) expected = Number(match[1]) * Number(match[2]) / (Number(match[2]) + Number(match[3]));
    } else if (question.topic === "Numerik – Kecepatan kerja") {
      const rates = [...question.question.matchAll(/dalam\s+(\d+)\s+hari/gi)].map((match) => Number(match[1]));
      if (rates.length === 2) expected = 1 / (1 / rates[0] + 1 / rates[1]);
    } else if (question.topic === "Numerik – Interpretasi data") {
      const values = [...question.question.matchAll(/\b(\d+)\b/g)].map((match) => Number(match[1]));
      if (question.question.includes("selisih berkas selesai") && values.length >= 2) expected = values[0] - values[1];
      if (question.question.includes("Berapa total berkas yang selesai") && values.length >= 3) expected = values[0] + values[1] + values[2];
    }
    if (expected !== null) {
      checked.set(question.topic, (checked.get(question.topic) || 0) + 1);
      const actual = numericAnswer(question);
      const wanted = question.topic === "Numerik – Kecepatan kerja" ? Number(expected.toFixed(2)) : expected;
      assert.equal(actual, wanted, question.id + " answer key");
    }
  }
  assert.deepEqual(Object.fromEntries(checked), {
    "Numerik – Persentase": 60,
    "Numerik – Perbandingan": 50,
    "Numerik – Kecepatan kerja": 40,
    "Numerik – Interpretasi data": 40
  });
});
