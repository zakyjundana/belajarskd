import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const context = { window: {} };
vm.runInNewContext(read("question-bank/anti-radicalism-practice.js"), context, {
  filename: "anti-radicalism-practice.js"
});
const practice = context.window.SKD_ANTI_RAD_PRACTICE;

test("supplementary anti-radicalism set contains 20 distinct TKP scenarios", () => {
  assert.equal(practice.question_count, 20);
  assert.equal(practice.questions.length, 20);
  assert.equal(new Set(practice.questions.map((q) => q.id)).size, 20);
  assert.equal(new Set(practice.questions.map((q) => q.format)).size, 20);
  assert.equal(practice.official_question_bank, false);
  assert.equal(practice.content_review_status, "review_required");
});

test("each practice item has five ordered editorial scores and aligned A-E rationales", () => {
  for (const q of practice.questions) {
    assert.equal(q.k, "rad", q.id);
    assert.equal(q.topic, "Anti Radikalisme", q.id);
    assert.equal(q.tkp, 1, q.id);
    assert.equal(q.o.length, 5, q.id);
    assert.deepEqual([...q.scores].sort((a, b) => a - b), [1, 2, 3, 4, 5], q.id);
    for (let i = 0; i < 5; i += 1) {
      const note = q.score_rationales?.["ABCDE"[i]];
      assert.ok(note?.startsWith("Skor " + q.scores[i] + " —"), q.id + " score rationale " + i);
    }
  }
});

test("practice set distinguishes peaceful criticism from violence and avoids identity profiling", () => {
  const combined = practice.questions.map((q) => q.q + " " + q.p).join(" ").toLowerCase();
  assert.match(combined, /kritik.*damai|aksi damai/);
  assert.match(combined, /penampilan atau keyakinan|pakaian, agama, atau identitas/);
  assert.match(combined, /ancaman konkret/);
});

test("website loads the supplemental set before the application adds it to the TKP pool", () => {
  const home = read("index.html");
  const app = read("assets/app.js");
  assert.match(home, /question-bank\/anti-radicalism-practice\.js/);
  assert.match(app, /window\.SKD_ANTI_RAD_PRACTICE\?\.questions/);
  assert.match(app, /window\.SKD_ANTI_RAD_PRACTICE\.questions\.forEach\(item=>Q\.push/);
});

test("in-app Anti-Radicalism learning notes distinguish violent conduct from peaceful dissent", () => {
  const app = read("assets/app.js");
  assert.match(app, /kemampuan berpikir dan bertindak bijak/i);
  assert.match(app, /Kritik terhadap kebijakan, perbedaan pendapat, aksi damai/);
  assert.match(app, /Hindari profiling/);
  assert.match(app, /rubrik editorial internal, bukan kunci skor resmi/);
});
