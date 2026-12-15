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
const EXPECTED_EXPLICIT = 450;

test("canonical TKP rationale coverage is tracked honestly", () => {
  assert.equal(tkp.length, 450);
  assert.ok(tkp.every((q) => Object.values(q.scoring).sort().join() === "1,2,3,4,5"), "all 450 have score maps");
  const covered = tkp.filter(explicit).length;
  assert.equal(covered, EXPECTED_EXPLICIT, "update the gate only together with real rationales");
  const runtime = compact.items.filter((item) => item.tkp && item.score_rationales);
  assert.equal(runtime.length, covered, "every explicit canonical rationale reaches the runtime bank");
  assert.equal(source.release_status, "draft_requires_SME_review");
});

const FIRST_RATIONALE_BATCH = [
  "SKD26-SET01-TKP-008",
  "SKD26-SET01-TKP-013",
  "SKD26-SET01-TKP-024",
  "SKD26-SET01-TKP-025",
  "SKD26-SET01-TKP-028",
  "SKD26-SET01-TKP-043",
  "SKD26-SET01-TKP-004",
  "SKD26-SET01-TKP-007",
  "SKD26-SET01-TKP-009",
  "SKD26-SET01-TKP-029",
  "SKD26-SET01-TKP-034",
  "SKD26-SET01-TKP-037",
  "SKD26-SET02-TKP-001",
  "SKD26-SET02-TKP-002",
  "SKD26-SET02-TKP-003",
  "SKD26-SET02-TKP-004",
  "SKD26-SET02-TKP-005",
  "SKD26-SET02-TKP-006",
  "SKD26-SET02-TKP-007",
  "SKD26-SET02-TKP-008",
  "SKD26-SET02-TKP-009",
  "SKD26-SET02-TKP-010",
  "SKD26-SET02-TKP-011",
  "SKD26-SET02-TKP-012",
  "SKD26-SET02-TKP-013",
  "SKD26-SET02-TKP-014",
  "SKD26-SET02-TKP-015",
  "SKD26-SET02-TKP-016",
  "SKD26-SET02-TKP-017",
  "SKD26-SET02-TKP-018",
  "SKD26-SET02-TKP-019",
  "SKD26-SET02-TKP-020",
  "SKD26-SET02-TKP-021",
  "SKD26-SET02-TKP-022",
  "SKD26-SET02-TKP-023",
  "SKD26-SET02-TKP-024",
  "SKD26-SET02-TKP-025",
  "SKD26-SET02-TKP-026",
  "SKD26-SET02-TKP-027",
  "SKD26-SET02-TKP-028",
  "SKD26-SET02-TKP-029",
  "SKD26-SET02-TKP-030",
  "SKD26-SET02-TKP-031",
  "SKD26-SET02-TKP-032",
  "SKD26-SET02-TKP-033",
  "SKD26-SET02-TKP-034",
  "SKD26-SET02-TKP-035",
  "SKD26-SET02-TKP-036",
  "SKD26-SET02-TKP-037",
  "SKD26-SET02-TKP-038",
  "SKD26-SET02-TKP-039",
  "SKD26-SET02-TKP-040",
  "SKD26-SET02-TKP-041",
  "SKD26-SET02-TKP-042",
  "SKD26-SET02-TKP-043",
  "SKD26-SET02-TKP-044",
  "SKD26-SET02-TKP-045",
  "SKD26-SET03-TKP-001",
  "SKD26-SET03-TKP-002",
  "SKD26-SET03-TKP-003",
  "SKD26-SET03-TKP-004",
  "SKD26-SET03-TKP-005",
  "SKD26-SET03-TKP-006",
  "SKD26-SET03-TKP-007",
  "SKD26-SET03-TKP-008",
  "SKD26-SET03-TKP-009",
  "SKD26-SET03-TKP-010",
  "SKD26-SET03-TKP-011",
  "SKD26-SET03-TKP-012",
  "SKD26-SET03-TKP-013",
  "SKD26-SET03-TKP-014",
  "SKD26-SET03-TKP-015",
  "SKD26-SET03-TKP-016",
  "SKD26-SET03-TKP-017",
  "SKD26-SET03-TKP-018",
  "SKD26-SET03-TKP-019",
  "SKD26-SET03-TKP-020",
  "SKD26-SET03-TKP-021",
  "SKD26-SET03-TKP-022",
  "SKD26-SET03-TKP-023",
  "SKD26-SET03-TKP-024",
  "SKD26-SET03-TKP-025",
  "SKD26-SET03-TKP-026",
  "SKD26-SET03-TKP-027",
  "SKD26-SET03-TKP-028",
  "SKD26-SET03-TKP-029",
  "SKD26-SET03-TKP-030",
  "SKD26-SET03-TKP-031",
  "SKD26-SET03-TKP-032",
  "SKD26-SET03-TKP-033",
  "SKD26-SET03-TKP-034",
  "SKD26-SET03-TKP-035",
  "SKD26-SET03-TKP-036",
  "SKD26-SET03-TKP-037",
  "SKD26-SET03-TKP-038",
  "SKD26-SET03-TKP-039",
  "SKD26-SET03-TKP-040",
  "SKD26-SET03-TKP-041",
  "SKD26-SET03-TKP-042",
  "SKD26-SET03-TKP-043",
  "SKD26-SET03-TKP-044",
  "SKD26-SET03-TKP-045",
  "SKD26-SET04-TKP-001",
  "SKD26-SET04-TKP-002",
  "SKD26-SET04-TKP-003",
  "SKD26-SET04-TKP-004",
  "SKD26-SET04-TKP-005",
  "SKD26-SET04-TKP-006",
  "SKD26-SET04-TKP-007",
  "SKD26-SET04-TKP-008",
  "SKD26-SET04-TKP-009",
  "SKD26-SET04-TKP-010",
  "SKD26-SET04-TKP-011",
  "SKD26-SET04-TKP-012",
  "SKD26-SET04-TKP-013",
  "SKD26-SET04-TKP-014",
  "SKD26-SET04-TKP-015",
  "SKD26-SET04-TKP-016",
  "SKD26-SET04-TKP-017",
  "SKD26-SET04-TKP-018",
  "SKD26-SET04-TKP-019",
  "SKD26-SET04-TKP-020",
  "SKD26-SET04-TKP-021",
  "SKD26-SET04-TKP-022",
  "SKD26-SET04-TKP-023",
  "SKD26-SET04-TKP-024",
  "SKD26-SET04-TKP-025",
  "SKD26-SET04-TKP-026",
  "SKD26-SET04-TKP-027",
  "SKD26-SET04-TKP-028",
  "SKD26-SET04-TKP-029",
  "SKD26-SET04-TKP-030",
  "SKD26-SET04-TKP-031",
  "SKD26-SET04-TKP-032",
  "SKD26-SET04-TKP-033",
  "SKD26-SET04-TKP-034",
  "SKD26-SET04-TKP-035",
  "SKD26-SET04-TKP-036",
  "SKD26-SET04-TKP-037",
  "SKD26-SET04-TKP-038",
  "SKD26-SET04-TKP-039",
  "SKD26-SET04-TKP-040",
  "SKD26-SET04-TKP-041",
  "SKD26-SET04-TKP-042",
  "SKD26-SET04-TKP-043",
  "SKD26-SET04-TKP-044",
  "SKD26-SET04-TKP-045",
  "SKD26-SET05-TKP-001",
  "SKD26-SET05-TKP-002",
  "SKD26-SET05-TKP-003",
  "SKD26-SET05-TKP-004",
  "SKD26-SET05-TKP-005",
  "SKD26-SET05-TKP-006",
  "SKD26-SET05-TKP-007",
  "SKD26-SET05-TKP-008",
  "SKD26-SET05-TKP-009",
  "SKD26-SET05-TKP-010",
  "SKD26-SET05-TKP-011",
  "SKD26-SET05-TKP-012",
  "SKD26-SET05-TKP-013",
  "SKD26-SET05-TKP-014",
  "SKD26-SET05-TKP-015",
  "SKD26-SET05-TKP-016",
  "SKD26-SET05-TKP-017",
  "SKD26-SET05-TKP-018",
  "SKD26-SET05-TKP-019",
  "SKD26-SET05-TKP-020",
  "SKD26-SET05-TKP-021",
  "SKD26-SET05-TKP-022",
  "SKD26-SET05-TKP-023",
  "SKD26-SET05-TKP-024",
  "SKD26-SET05-TKP-025",
  "SKD26-SET05-TKP-026",
  "SKD26-SET05-TKP-027",
  "SKD26-SET05-TKP-028",
  "SKD26-SET05-TKP-029",
  "SKD26-SET05-TKP-030",
  "SKD26-SET05-TKP-031",
  "SKD26-SET05-TKP-032",
  "SKD26-SET05-TKP-033",
  "SKD26-SET05-TKP-034",
  "SKD26-SET05-TKP-035",
  "SKD26-SET05-TKP-036",
  "SKD26-SET05-TKP-037",
  "SKD26-SET05-TKP-038",
  "SKD26-SET05-TKP-039",
  "SKD26-SET05-TKP-040",
  "SKD26-SET05-TKP-041",
  "SKD26-SET05-TKP-042",
  "SKD26-SET05-TKP-043",
  "SKD26-SET05-TKP-044",
  "SKD26-SET05-TKP-045"
];

test("first Set 01 conflict-priority batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => FIRST_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, FIRST_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const labels = [...String(q.explanation).matchAll(/Skor\s+[1-5]\s*\(([A-E])\)\s*:/g)].map((m) => m[1]);
    assert.equal(labels.length, 5, q.id + " source rationale count");
    assert.equal(new Set(labels).size, 5, q.id + " source rationale labels");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});


test("the six first-pass score-calibration candidates retain explicit review flags", () => {
  const flaggedIds = [
    "SKD26-SET01-TKP-008",
    "SKD26-SET01-TKP-013",
    "SKD26-SET01-TKP-024",
    "SKD26-SET01-TKP-025",
    "SKD26-SET01-TKP-028",
    "SKD26-SET01-TKP-043"
  ];
  const byId = new Map(tkp.map((q) => [q.id, q]));
  for (const id of flaggedIds) {
    assert.ok(byId.get(id)?.review_note?.includes("KALIBRASI SKOR WAJIB"), id + " review flag");
  }
});


const SECOND_RATIONALE_BATCH = [
  "SKD26-SET06-TKP-001",
  "SKD26-SET06-TKP-002",
  "SKD26-SET06-TKP-003",
  "SKD26-SET06-TKP-004",
  "SKD26-SET06-TKP-005",
  "SKD26-SET06-TKP-006",
  "SKD26-SET06-TKP-007",
  "SKD26-SET06-TKP-008"
];

test("Set 06 first rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => SECOND_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, SECOND_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const THIRD_RATIONALE_BATCH = [
  "SKD26-SET06-TKP-009",
  "SKD26-SET06-TKP-010",
  "SKD26-SET06-TKP-011",
  "SKD26-SET06-TKP-012",
  "SKD26-SET06-TKP-013",
  "SKD26-SET06-TKP-014",
  "SKD26-SET06-TKP-015",
  "SKD26-SET06-TKP-016"
];

test("Set 06 second rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => THIRD_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, THIRD_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const FOURTH_RATIONALE_BATCH = [
  "SKD26-SET06-TKP-017",
  "SKD26-SET06-TKP-018",
  "SKD26-SET06-TKP-019",
  "SKD26-SET06-TKP-020",
  "SKD26-SET06-TKP-021",
  "SKD26-SET06-TKP-022",
  "SKD26-SET06-TKP-023",
  "SKD26-SET06-TKP-024"
];

test("Set 06 third rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => FOURTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, FOURTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const FIFTH_RATIONALE_BATCH = [
  "SKD26-SET06-TKP-025",
  "SKD26-SET06-TKP-026",
  "SKD26-SET06-TKP-027",
  "SKD26-SET06-TKP-028",
  "SKD26-SET06-TKP-029",
  "SKD26-SET06-TKP-030",
  "SKD26-SET06-TKP-031",
  "SKD26-SET06-TKP-032"
];

test("Set 06 fourth rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => FIFTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, FIFTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const SIXTH_RATIONALE_BATCH = [
  "SKD26-SET06-TKP-033",
  "SKD26-SET06-TKP-034",
  "SKD26-SET06-TKP-035",
  "SKD26-SET06-TKP-036",
  "SKD26-SET06-TKP-037",
  "SKD26-SET06-TKP-038",
  "SKD26-SET06-TKP-039",
  "SKD26-SET06-TKP-040"
];

test("Set 06 fifth rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => SIXTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, SIXTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const SEVENTH_RATIONALE_BATCH = [
  "SKD26-SET06-TKP-041",
  "SKD26-SET06-TKP-042",
  "SKD26-SET06-TKP-043",
  "SKD26-SET06-TKP-044",
  "SKD26-SET06-TKP-045"
];

test("Set 06 final rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => SEVENTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, SEVENTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const EIGHTH_RATIONALE_BATCH = [
  "SKD26-SET07-TKP-001",
  "SKD26-SET07-TKP-002",
  "SKD26-SET07-TKP-003",
  "SKD26-SET07-TKP-004",
  "SKD26-SET07-TKP-005",
  "SKD26-SET07-TKP-006",
  "SKD26-SET07-TKP-007",
  "SKD26-SET07-TKP-008"
];

test("Set 07 first rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => EIGHTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, EIGHTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const NINTH_RATIONALE_BATCH = [
  "SKD26-SET07-TKP-009",
  "SKD26-SET07-TKP-010",
  "SKD26-SET07-TKP-011",
  "SKD26-SET07-TKP-012",
  "SKD26-SET07-TKP-013",
  "SKD26-SET07-TKP-014",
  "SKD26-SET07-TKP-015",
  "SKD26-SET07-TKP-016"
];

test("Set 07 second rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => NINTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, NINTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const TENTH_RATIONALE_BATCH = [
  "SKD26-SET07-TKP-017",
  "SKD26-SET07-TKP-018",
  "SKD26-SET07-TKP-019",
  "SKD26-SET07-TKP-020",
  "SKD26-SET07-TKP-021",
  "SKD26-SET07-TKP-022",
  "SKD26-SET07-TKP-023",
  "SKD26-SET07-TKP-024"
];

test("Set 07 third rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => TENTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, TENTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const ELEVENTH_RATIONALE_BATCH = [
  "SKD26-SET07-TKP-025",
  "SKD26-SET07-TKP-026",
  "SKD26-SET07-TKP-027",
  "SKD26-SET07-TKP-028",
  "SKD26-SET07-TKP-029",
  "SKD26-SET07-TKP-030",
  "SKD26-SET07-TKP-031",
  "SKD26-SET07-TKP-032"
];

test("Set 07 fourth rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => ELEVENTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, ELEVENTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const TWELFTH_RATIONALE_BATCH = [
  "SKD26-SET07-TKP-033",
  "SKD26-SET07-TKP-034",
  "SKD26-SET07-TKP-035",
  "SKD26-SET07-TKP-036",
  "SKD26-SET07-TKP-037",
  "SKD26-SET07-TKP-038",
  "SKD26-SET07-TKP-039",
  "SKD26-SET07-TKP-040"
];

test("Set 07 fifth rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => TWELFTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, TWELFTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const THIRTEENTH_RATIONALE_BATCH = [
  "SKD26-SET07-TKP-041",
  "SKD26-SET07-TKP-042",
  "SKD26-SET07-TKP-043",
  "SKD26-SET07-TKP-044",
  "SKD26-SET07-TKP-045"
];

test("Set 07 final rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => THIRTEENTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, THIRTEENTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});



const FOURTEENTH_RATIONALE_BATCH = [
  "SKD26-SET08-TKP-001",
  "SKD26-SET08-TKP-002",
  "SKD26-SET08-TKP-003",
  "SKD26-SET08-TKP-004",
  "SKD26-SET08-TKP-005",
  "SKD26-SET08-TKP-006",
  "SKD26-SET08-TKP-007",
  "SKD26-SET08-TKP-008"
];

test("Set 08 first rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => FOURTEENTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, FOURTEENTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([^\n]+)/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale letters");
    assert.ok(matches.every((m) => m[3].trim().length >= 40), q.id + " rationale specificity");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime rationale count");
  }
});


test("the UI labels generic score bands instead of presenting them as item-specific rationales", () => {
  const app = read("assets/app.js");
  assert.match(app, /Alasan khusus untuk pilihan ini belum tersedia/);
  assert.match(app, /'Gambaran umum skor '\+it\.w\[i\]/);
  assert.match(app, /Skor editorial, bukan kunci resmi BKN/);
});


const FIFTEENTH_RATIONALE_BATCH = [
  "SKD26-SET08-TKP-009", "SKD26-SET08-TKP-010",
  "SKD26-SET08-TKP-011", "SKD26-SET08-TKP-012",
  "SKD26-SET08-TKP-013", "SKD26-SET08-TKP-014",
  "SKD26-SET08-TKP-015", "SKD26-SET08-TKP-016"
];

test("Set 08 second rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => FIFTEENTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, FIFTEENTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale labels");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime mapping");
  }
});


const SIXTEENTH_RATIONALE_BATCH = [
  "SKD26-SET08-TKP-017", "SKD26-SET08-TKP-018",
  "SKD26-SET08-TKP-019", "SKD26-SET08-TKP-020",
  "SKD26-SET08-TKP-021", "SKD26-SET08-TKP-022",
  "SKD26-SET08-TKP-023", "SKD26-SET08-TKP-024"
];

test("Set 08 third rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => SIXTEENTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, SIXTEENTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale labels");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime mapping");
  }
});


const SEVENTEENTH_RATIONALE_BATCH = [
  "SKD26-SET08-TKP-025", "SKD26-SET08-TKP-026",
  "SKD26-SET08-TKP-027", "SKD26-SET08-TKP-028",
  "SKD26-SET08-TKP-029", "SKD26-SET08-TKP-030",
  "SKD26-SET08-TKP-031", "SKD26-SET08-TKP-032"
];

test("Set 08 fourth rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => SEVENTEENTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, SEVENTEENTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale labels");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime mapping");
  }
});


const EIGHTEENTH_RATIONALE_BATCH = [
  "SKD26-SET08-TKP-033", "SKD26-SET08-TKP-034",
  "SKD26-SET08-TKP-035", "SKD26-SET08-TKP-036",
  "SKD26-SET08-TKP-037", "SKD26-SET08-TKP-038",
  "SKD26-SET08-TKP-039", "SKD26-SET08-TKP-040"
];

test("Set 08 fifth rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => EIGHTEENTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, EIGHTEENTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale labels");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime mapping");
  }
});

test("Set 08 anti-radicalism items distinguish explicit violence from peaceful dissent and private belief", () => {
  const violent = tkp.find((q) => q.id === "SKD26-SET08-TKP-038");
  const hateSpeech = tkp.find((q) => q.id === "SKD26-SET08-TKP-039");
  const belief = tkp.find((q) => q.id === "SKD26-SET08-TKP-040");
  assert.match(violent.question, /kekerasan terhadap orang yang berbeda pandangan/i);
  assert.doesNotMatch(violent.question, /pemerintah tidak sah/i);
  assert.match(hateSpeech.question, /materi publik.*dapat diverifikasi/i);
  assert.doesNotMatch(belief.question, /syirik|radikal/i);
  assert.match(belief.question, /ketentuan penugasan resmi instansi/i);
});


const NINETEENTH_RATIONALE_BATCH = [
  "SKD26-SET08-TKP-041", "SKD26-SET08-TKP-042",
  "SKD26-SET08-TKP-043", "SKD26-SET08-TKP-044",
  "SKD26-SET08-TKP-045"
];

test("Set 08 sixth rationale batch has five item-specific rationales in source and runtime", () => {
  const selected = tkp.filter((q) => NINETEENTH_RATIONALE_BATCH.includes(q.id));
  assert.equal(selected.length, NINETEENTH_RATIONALE_BATCH.length);
  const runtimeById = new Map(compact.items.map((item) => [item.id, item]));
  for (const q of selected) {
    const matches = [...String(q.explanation).matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:/g)];
    assert.equal(matches.length, 5, q.id + " source rationale count");
    assert.equal(new Set(matches.map((m) => m[2])).size, 5, q.id + " unique rationale labels");
    assert.equal(Object.keys(runtimeById.get(q.id).score_rationales || {}).length, 5, q.id + " runtime mapping");
  }
});

test("Set 08 final anti-radicalism questions target concrete violence, threats, or discriminatory incitement", () => {
  const violencePetition = tkp.find((q) => q.id === "SKD26-SET08-TKP-041");
  const sermon = tkp.find((q) => q.id === "SKD26-SET08-TKP-042");
  const recruitment = tkp.find((q) => q.id === "SKD26-SET08-TKP-043");
  const speech = tkp.find((q) => q.id === "SKD26-SET08-TKP-044");
  assert.match(violencePetition.question, /penggunaan kekerasan/i);
  assert.match(sermon.question, /mengajak jamaah menyerang warga/i);
  assert.match(recruitment.question, /bukti pesan.*mengajak perekrutan anggota.*kekerasan/i);
  assert.match(speech.question, /melakukan kekerasan atau diskriminasi/i);
});


test("Set 09 final and all Set 10 TKP items have five item-specific rationales in source and runtime", () => {
  const completed = tkp.filter((q) => (q.set === 9 && q.number >= 21) || q.set === 10);
  assert.equal(completed.length, 70);
  for (const question of completed) {
    const matches = [...String(question.explanation).matchAll(/Skor\\s+([1-5])\\s*\\(([A-E])\\)\\s*:/g)];
    assert.equal(matches.length, 5, question.id);
    for (const match of matches) {
      assert.equal(Number(question.scoring[match[2]]), Number(match[1]), question.id + " " + match[2]);
      const start = match.index + match[0].length;
      const next = matches[matches.indexOf(match) + 1];
      const reason = String(question.explanation).slice(start, next ? next.index : undefined).trim();
      assert.ok(reason.length >= 45, question.id + " " + match[2]);
    }
    assert.equal(question.review_status, "perlu_tinjauan_SME", question.id);
    const runtime = compact.items.find((item) => item.id === question.id);
    assert.equal(Object.keys(runtime?.score_rationales || {}).length, 5, question.id);
    assert.ok(Object.values(runtime.score_rationales).every((value) => value.length >= 45), question.id);
  }
});
