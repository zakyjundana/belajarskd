import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const source = JSON.parse(read("data/BelajarSKD_QuestionBank_v3_draft.json"));
const compact = JSON.parse(read("data/bank.json"));
const tkp = source.sets.flatMap((set) => set.questions).filter((q) => q.section === "TKP");
const explicit = (q) => (String(q.explanation).match(/Skor\s+[1-5]\s*\([A-E]\)\s*:/g) || []).length === 5;

// Release gate, not a pass/fail on quality: a 1-5 score map is not a rationale.
// Update EXPECTED_EXPLICIT only when new per-option rationales are actually written.
const EXPECTED_EXPLICIT = 33;

test("canonical TKP rationale coverage is tracked honestly", () => {
  assert.equal(tkp.length, 450);
  assert.ok(tkp.every((q) => Object.values(q.scoring).sort().join() === "1,2,3,4,5"), "all 450 have score maps");
  const covered = tkp.filter(explicit).length;
  assert.equal(covered, EXPECTED_EXPLICIT, "update the gate only together with real rationales");
  const runtime = compact.items.filter((item) => item.tkp && item.score_rationales);
  assert.equal(runtime.length, covered, "every explicit canonical rationale reaches the runtime bank");
  assert.equal(source.release_status, "draft_requires_SME_review");
});

test("the UI labels generic score bands instead of presenting them as item-specific rationales", () => {
  const app = read("assets/app.js");
  assert.match(app, /Alasan khusus untuk pilihan ini belum tersedia/);
  assert.match(app, /'Gambaran umum skor '\+it\.w\[i\]/);
  assert.match(app, /Skor editorial, bukan kunci resmi BKN/);
});
