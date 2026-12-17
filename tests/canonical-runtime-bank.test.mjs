import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { auditRuntimeBank, loadEditorialBatch02 } from "../scripts/audit-runtime-bank.mjs";

const root = new URL("../", import.meta.url);
const source = JSON.parse(
  readFileSync(new URL("../data/BelajarSKD_QuestionBank_v3_draft.json", import.meta.url), "utf8")
);
const compact = JSON.parse(
  readFileSync(new URL("../data/bank.json", import.meta.url), "utf8")
);
const editorialQuestions = loadEditorialBatch02();
const report = auditRuntimeBank(source, compact, editorialQuestions);

test("all 1,100 website records align with the canonical v3 source", () => {
  assert.equal(report.sourceQuestionCount, 1100);
  assert.equal(report.compactQuestionCount, 1100);
  assert.deepEqual(report.sourceDistribution, { TWK: 300, TIU: 350, TKP: 450 });
  assert.deepEqual(report.compactDistribution, { TWK: 300, TIU: 350, TKP: 450 });
  assert.equal(report.alignedObjectiveItems, 650);
  assert.equal(report.alignedTkpItems, 450);
  assert.equal(report.missingFromCompactCount, 0);
  assert.equal(report.topicMetadataMatches, 1100);
  assert.equal(report.difficultyMetadataMatches, 1100);
  assert.deepEqual(report.errors, []);
});

test("the compact converter preserves each canonical TKP score against the sorted option", () => {
  assert.equal(report.tkpItemsWithExplicitScores, 450);
  assert.equal(report.tkpItemsWithRuntimeScoreRationales, 450);
  assert.equal(report.tkpItemsWithoutCanonicalRationales, 0);
});

test("all canonical objective A-E explanations are retained and not overwritten by alternative notes", () => {
  assert.equal(report.objectiveItemsWithCanonicalOptionExplanations, 650);
  assert.equal(report.allObjectiveExplanationsComplete, 650);
  assert.equal(report.objectiveItemsWithRuntimeOptionExplanations, 650);
  assert.equal(report.objectiveItemsWithoutRuntimeOptionExplanations, 0);
  assert.equal(report.retainedAlternativeObjectiveExplanations, 0);
});

test("the alternative bank's TKP rationales are not attached to mismatched canonical questions", () => {
  assert.equal(report.retainedAlternativeTkpRationales, 0);
});

test("all 70 canonical TIU deret and figural items are included as fixed records in generator pools", () => {
  const canonical = source.sets.flatMap((set) => set.questions)
    .filter((question) => question.section === "TIU" &&
      /Deret angka|Figural/i.test(question.topic));
  const compactIds = new Set(compact.items.map((item) => item.id));
  const counts = { der: 0, fse: 0, fan: 0, fma: 0 };
  const expected = (topic) => {
    if (/Deret angka/i.test(topic)) return "der";
    if (/Figural – Matriks simbol/i.test(topic)) return "fma";
    if (/Figural – Analogi arah/i.test(topic)) return "fan";
    return "fse";
  };
  assert.equal(canonical.length, 70);
  for (const question of canonical) {
    const item = compact.items.find((candidate) => candidate.id === question.id);
    assert.ok(compactIds.has(question.id), question.id);
    assert.ok(item, question.id);
    const code = expected(question.topic);
    assert.equal(item.k, code, question.id);
    counts[code] += 1;
    assert.deepEqual(Object.keys(item.option_explanations || {}).sort(), ["A","B","C","D","E"]);
    assert.deepEqual(item.o, question.options.map((option) =>
      option.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#x27;").replace(/\n/g, "<br>")
    ));
  }
  assert.deepEqual(counts, { der: 30, fse: 20, fan: 10, fma: 10 });
});

test("the live app retains dynamic generation alongside the canonical fixed TIU pools", () => {
  const app = readFileSync(new URL("../assets/app.js", import.meta.url), "utf8");
  assert.match(app, /const GEN=\{hit:gHit,der:gDer,fan:gAna,fse:gSer,fma:gMat\}/);
  assert.doesNotMatch(app, /if\(!x\|\|!T\[x\.k\]\|\|GEN\[x\.k\]\|\|/);
  assert.match(app, /const fixed=shuf\(pool\(k\)\)/);
  assert.match(app, /while\(out\.length<n\)out\.push\(inst\(\{gen:GEN\[k\],k\}\)\)/);
  assert.match(app, /const option_explanations=Object\.fromEntries\(states\.map/);
});
 
test("canonical TWK sets 01–10 carry five item-specific explanations in the compact bank", () => {
  const canonical = source.sets.flatMap((set) => set.questions)
    .filter((question) => question.section === "TWK" && question.option_explanations);
  assert.equal(canonical.length, 300);
  for (const question of canonical) {
    assert.deepEqual(Object.keys(question.option_explanations).sort(), ["A","B","C","D","E"]);
    assert.match(question.option_explanations[question.answer], /^Tepat/);
    for (const letter of ["A","B","C","D","E"]) {
      assert.ok(question.option_explanations[letter].length >= 45, question.id + " " + letter);
    }
    const compactItem = compact.items.find((item) => item.id === question.id);
    assert.deepEqual(compactItem.option_explanations, question.option_explanations);
  }
});

test("TWK EYD answer uses the correct weekday for 12 January 2027", () => {
  const question = source.sets.flatMap((set) => set.questions)
    .find((item) => item.id === "SKD26-SET01-TWK-015");
  assert.equal(question.answer, "A");
  assert.match(question.options.find((option) => option.key === "A").text, /Selasa, 12 Januari 2027/);
  assert.doesNotMatch(question.options.find((option) => option.key === "A").text, /Senin, 12 Januari 2027/);
});

test("the revised TWK correlation distractor has only one intended correct answer", () => {
  const question = source.sets.flatMap((set) => set.questions)
    .find((item) => item.id === "SKD26-SET02-TWK-012");
  assert.equal(question.answer, "D");
  assert.match(question.options.find((option) => option.key === "E").text, /melainkan tetapi/);
  assert.match(question.option_explanations.E, /mencampur dua penghubung/);
});

test("all 300 canonical TWK Set 01–10 items have five mapped explanations in compact data", () => {
  const canonical = source.sets.flatMap((set) => set.questions)
    .filter((question) => question.section === "TWK" && question.option_explanations);
  assert.equal(canonical.length, 300);
  for (const question of canonical) {
    const item = compact.items.find((candidate) => candidate.id === question.id);
    assert.ok(item, question.id);
    assert.deepEqual(item.option_explanations, question.option_explanations);
    assert.equal(Object.keys(item.option_explanations).sort().join(""), "ABCDE");
  }
});

test("Set 03 TWK revisions remove duplicate rating distractors and clarify nonmilitary cyber threat", () => {
  const questions = new Map(source.sets.flatMap((set) => set.questions).map((item) => [item.id, item]));
  const rating = questions.get("SKD26-SET03-TWK-022");
  assert.equal(rating.answer, "E");
  assert.match(rating.options.find((option) => option.key === "A").text, /solidaritas/);
  assert.notEqual(
    rating.options.find((option) => option.key === "A").text,
    rating.options.find((option) => option.key === "D").text
  );
  const cyber = questions.get("SKD26-SET03-TWK-026");
  assert.match(cyber.question, /nonbersenjata oleh kelompok peretas nonnegara/);
  assert.equal(cyber.answer, "E");
  const tracking = questions.get("SKD26-SET03-TWK-030");
  assert.match(tracking.question, /diam-diam mengirim data internal ke server eksternal/);
  assert.equal(tracking.answer, "A");
});

test("Set 04 TWK keeps political speech distinct from a concrete violent secession call", () => {
  const question = source.sets.flatMap((set) => set.questions)
    .find((item) => item.id === "SKD26-SET04-TWK-027");
  assert.match(question.question, /mengajak melakukan kekerasan untuk memisahkan diri/);
  assert.equal(question.answer, "D");
  assert.match(question.option_explanations.D, /ajakan kekerasan merupakan ancaman konkret/);
});

test("Set 04 constitutional and EYD distractors are distinct from the keyed answers", () => {
  const questions = new Map(source.sets.flatMap((set) => set.questions).map((item) => [item.id, item]));
  const judiciary = questions.get("SKD26-SET04-TWK-003");
  assert.equal(judiciary.answer, "B");
  assert.notEqual(
    judiciary.options.find((option) => option.key === "A").text,
    judiciary.options.find((option) => option.key === "E").text
  );
  const preposition = questions.get("SKD26-SET04-TWK-010");
  assert.equal(preposition.answer, "D");
  assert.match(preposition.options.find((option) => option.key === "E").text, /keluar diruang/);
});

test("Set 05 symbols, legal references and official duties retain their keyed meaning", () => {
  const questions = new Map(source.sets.flatMap((set) => set.questions).map((item) => [item.id, item]));
  const mpr = questions.get("SKD26-SET05-TWK-001");
  assert.equal(mpr.answer, "E");
  assert.match(mpr.options.find((option) => option.key === "E").text, /anggota DPR dan anggota DPD/);
  const report = questions.get("SKD26-SET05-TWK-018");
  assert.match(report.question, /teks yang merendahkan kehormatan lambang negara/);
  const teacher = questions.get("SKD26-SET05-TWK-030");
  assert.match(teacher.options.find((option) => option.key === "B").text, /sekolah dan dinas pendidikan/);
});

test("Set 06 constitutional references distinguish MA and MK review powers", () => {
  const questions = new Map(source.sets.flatMap((set) => set.questions).map((item) => [item.id, item]));
  const pardon = questions.get("SKD26-SET06-TWK-002");
  assert.equal(pardon.answer, "D");
  assert.match(pardon.option_explanations.D, /Mahkamah Agung/);
  const judicialReview = questions.get("SKD26-SET06-TWK-003");
  assert.equal(judicialReview.answer, "D");
  assert.match(judicialReview.option_explanations.D, /Mahkamah Konstitusi/);
  const lowerRegulation = questions.get("SKD26-SET05-TWK-003");
  assert.equal(lowerRegulation.answer, "E");
  assert.match(lowerRegulation.option_explanations.E, /Mahkamah Agung/);
});

test("Set 06 community patrol and maritime safety options avoid vigilante action", () => {
  const questions = new Map(source.sets.flatMap((set) => set.questions).map((item) => [item.id, item]));
  const patrol = questions.get("SKD26-SET06-TWK-027");
  assert.equal(patrol.answer, "A");
  assert.match(patrol.option_explanations.A, /aman serta terkoordinasi/);
  const maritime = questions.get("SKD26-SET06-TWK-030");
  assert.equal(maritime.answer, "A");
  assert.match(maritime.option_explanations.E, /berbahaya/);
});

test("Set 08 definitions distinguish nepotism from collusion and reflect the amended TNI law", () => {
  const questions = new Map(source.sets.flatMap((set) => set.questions).map((item) => [item.id, item]));
  const nepotism = questions.get("SKD26-SET08-TWK-019");
  assert.equal(nepotism.answer, "E");
  assert.match(nepotism.explanation, /UU 28\/1999 Pasal 1 angka 5/);
  assert.match(nepotism.option_explanations.E, /nepotisme/);
  assert.match(nepotism.explanation, /Kolusi memiliki definisi berbeda/);
  const tni = questions.get("SKD26-SET08-TWK-026");
  assert.equal(tni.answer, "B");
  assert.match(tni.explanation, /UU 3\/2025/);
});

test("Set 08 HR law and environmental investment questions retain lawful alternatives", () => {
  const questions = new Map(source.sets.flatMap((set) => set.questions).map((item) => [item.id, item]));
  const investment = questions.get("SKD26-SET08-TWK-017");
  assert.equal(investment.answer, "E");
  assert.match(investment.option_explanations.E, /menyelesaikan AMDAL/);
  const overseas = questions.get("SKD26-SET08-TWK-018");
  assert.equal(overseas.answer, "A");
  assert.match(overseas.option_explanations.A, /penerjemah/);
});

test("Set 09 definitions keep the third Sumpah Pemuda pledge and government-service roles distinct", () => {
  const questions = new Map(source.sets.flatMap((set) => set.questions).map((item) => [item.id, item]));
  const pledge = questions.get("SKD26-SET09-TWK-015");
  assert.equal(pledge.answer, "A");
  assert.match(pledge.option_explanations.A, /bahasa persatuan, bahasa Indonesia/);
  const ombudsman = questions.get("SKD26-SET09-TWK-019");
  assert.equal(ombudsman.answer, "C");
  assert.match(ombudsman.option_explanations.C, /Ombudsman Republik Indonesia/);
});

test("Set 09 bribery and gratuity scenarios include distinct legal treatment", () => {
  const questions = new Map(source.sets.flatMap((set) => set.questions).map((item) => [item.id, item]));
  const bribery = questions.get("SKD26-SET09-TWK-020");
  assert.match(bribery.question, /melanggar urutan pelayanan/);
  assert.equal(bribery.answer, "A");
  const parcel = questions.get("SKD26-SET09-TWK-024");
  assert.equal(parcel.answer, "E");
  assert.match(parcel.explanation, /30 hari kerja/);
});

test("all canonical TWK items across all ten sets have A-E explanations in source and compact runtime bank", () => {
  const canonical = source.sets.flatMap((set) => set.questions)
    .filter((question) => question.section === "TWK");
  assert.equal(canonical.length, 300);
  for (const question of canonical) {
    assert.deepEqual(Object.keys(question.option_explanations || {}).sort(), ["A","B","C","D","E"], question.id);
    assert.match(question.option_explanations[question.answer], /^Tepat/, question.id);
    const compactItem = compact.items.find((candidate) => candidate.id === question.id);
    assert.deepEqual(compactItem.option_explanations, question.option_explanations, question.id);
  }
});

test("Set 10 separates peaceful discussion from violence and records coercive abuse-of-office context", () => {
  const questions = new Map(source.sets.flatMap((set) => set.questions).map((item) => [item.id, item]));
  const sovereignty = questions.get("SKD26-SET10-TWK-017");
  assert.equal(sovereignty.answer, "C");
  assert.match(sovereignty.explanation, /pendapat damai tetap harus dibedakan/);
  const extortion = questions.get("SKD26-SET10-TWK-020");
  assert.match(extortion.question, /menyalahgunakan kewenangannya dan memaksa/);
  assert.equal(extortion.answer, "D");
  const comcad = questions.get("SKD26-SET10-TWK-029");
  assert.match(comcad.question, /ingin menjadi anggota komponen cadangan/);
  assert.equal(comcad.answer, "A");
  assert.match(comcad.explanation, /bersifat sukarela/);
});


test("all 350 canonical TIU items loaded in the compact website bank have five A-E explanations", () => {
  const canonical = source.sets.flatMap((set) => set.questions)
    .filter((question) => question.section === "TIU");
  assert.equal(canonical.length, 350);
  for (const question of canonical) {
    assert.deepEqual(Object.keys(question.option_explanations || {}).sort(), ["A","B","C","D","E"], question.id);
    assert.match(question.option_explanations[question.answer], /^Tepat:/, question.id);
    for (const letter of ["A","B","C","D","E"]) {
      assert.ok(question.option_explanations[letter].length >= 45, question.id + " " + letter);
    }
    const compactItem = compact.items.find((candidate) => candidate.id === question.id);
    assert.ok(compactItem, question.id);
    assert.deepEqual(compactItem.option_explanations, question.option_explanations, question.id);
  }
});


test("each set has a solvable fixed direction analogy alongside serial and matrix practice", () => {
  const compass = [..."↑↗→↘↓↙←↖"];
  for (const set of source.sets) {
    const items = compact.items.filter(item => item.id.startsWith(set.set_id + "-TIU-"));
    assert.equal(items.filter(item => item.k === "fse").length, 2);
    assert.equal(items.filter(item => item.k === "fma").length, 1);
    const analogies = items.filter(item => item.k === "fan");
    assert.equal(analogies.length, 1);
    const [item] = analogies;
    const arrows = [...item.q].filter(c => compass.includes(c)).map(c => compass.indexOf(c));
    assert.equal(arrows.length, 5, item.id);
    const [a, b, c, d, start] = arrows;
    const turn = (b - a + 8) % 8;
    assert.notEqual(turn, 0);
    assert.equal(turn, (d - c + 8) % 8, item.id);
    const expected = compass[(start + turn) % 8];
    assert.equal(item.o.filter(o => o === expected).length, 1);
    assert.equal(item.o[item.a], expected, item.id);
  }
});
