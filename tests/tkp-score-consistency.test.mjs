import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { auditTkpScores } from "../scripts/audit-tkp-scores.mjs";

function loadBank(path, globalName, withEditorial = false) {
  const context = { window: {} };
  vm.runInNewContext(readFileSync(new URL(path, import.meta.url), "utf8"), context, { filename: path });
  if (withEditorial) {
    for (const editorialPath of [
      "../question-bank/batch-02-editorial-explanations.js",
      "../question-bank/batch-02-tkp-calibration.js",
      "../question-bank/batch-02-tkp-calibration-rest.js"
    ]) {
      vm.runInNewContext(
        readFileSync(new URL(editorialPath, import.meta.url), "utf8"),
        context,
        { filename: editorialPath }
      );
    }
  }
  return { bank: context.window[globalName], window: context.window };
}

const batch01 = loadBank("../question-bank/batch-01.js", "SKD_BATCH_01").bank;
const loaded02 = loadBank("../question-bank/batch-02.js", "SKD_BATCH_02", true);
const batch02 = loaded02.bank;
const reviewManifest = JSON.parse(
  readFileSync(new URL("../question-bank/tkp-score-review.json", import.meta.url), "utf8")
);
const report = auditTkpScores(batch01, batch02, reviewManifest);
const highPatterns = reviewManifest.items.filter((item) => item.severity === "high");
const calibratedPatterns = reviewManifest.items.filter((item) => item.review_status === "calibrated");
const highSuffixes = new Set(highPatterns.map((item) => item.question_id.slice(-7)));
const calibratedSuffixes = new Set(calibratedPatterns.map((item) => item.question_id.slice(-7)));
const calibrated = batch02.questions.filter((question) => calibratedSuffixes.has(question.id.slice(-7)));
const calibratedHigh = batch02.questions.filter((question) => highSuffixes.has(question.id.slice(-7)));
const byId = new Map(batch02.questions.map((question) => [question.id, question]));

test("all Batch 02 TKP items use each score from 1 to 5 exactly once", () => {
  assert.equal(report.batch02QuestionCount, 450);
  assert.deepEqual(report.scoreDistribution, { 1: 450, 2: 450, 3: 450, 4: 450, 5: 450 });
  assert.equal(report.averageScorePerAnsweredItem, 3);
});

test("the original 19 high-priority archetypes remain calibrated across ten variants each", () => {
  assert.equal(loaded02.window.SKD_BATCH_02_TKP_CALIBRATION.patternCount, 27);
  assert.equal(loaded02.window.SKD_BATCH_02_TKP_CALIBRATION.questionCount, 270);
  assert.equal(loaded02.window.SKD_BATCH_02_TKP_CALIBRATION.revisedOptionCount, 27);
  assert.equal(highPatterns.length, 19);
  assert.equal(calibratedHigh.length, 190);
  for (const item of highPatterns) {
    const suffix = item.question_id.slice(-7);
    const variants = calibratedHigh.filter((question) => question.id.endsWith("-" + suffix));
    assert.equal(variants.length, 10, `${suffix} must include ten contextual variants`);
  }
});

test("all 26 medium-priority archetypes are calibrated across ten variants each", () => {
  const medium = reviewManifest.items.filter((item) => item.severity === "medium");
  assert.equal(medium.length, 26);
  assert.equal(medium.filter((item) => item.review_status === "calibrated").length, 26);
  for (const item of medium) {
    const suffix = item.question_id.slice(-7);
    const variants = calibrated.filter((question) => question.id.endsWith("-" + suffix));
    assert.equal(variants.length, 10, `${suffix} must include ten contextual variants`);
    assert.ok(variants.every((question) => question.score_rationales),
      `${suffix} must include A–E score explanations`);
  }
});

test("the remaining 18 archetypes receive 180 calibrated variants and 900 A–E rationales", () => {
  assert.equal(loaded02.window.SKD_BATCH_02_TKP_CALIBRATION_REST.patternCount, 18);
  assert.equal(loaded02.window.SKD_BATCH_02_TKP_CALIBRATION_REST.questionCount, 180);
  assert.equal(loaded02.window.SKD_BATCH_02_TKP_CALIBRATION_REST.rationaleCount, 900);
  const suffixes = [
    "001","002","004","005","007","009","011","012","016",
    "017","019","021","023","026","027","029","034","037"
  ];
  for (const suffix of suffixes) {
    const variants = batch02.questions.filter(question => question.id.endsWith("-TKP-"+suffix));
    assert.equal(variants.length, 10, "TKP-"+suffix+" must have ten contextual variants");
    for (const question of variants) {
      assert.deepEqual(Array.from(question.scores).sort((a,b)=>a-b), [1,2,3,4,5]);
      assert.deepEqual(Object.keys(question.score_rationales).sort(), ["A","B","C","D","E"]);
      question.scores.forEach((score,index) => {
        assert.ok(question.score_rationales["ABCDE"[index]].startsWith("Skor "+score+" —"));
      });
    }
  }
});

test("every calibrated A–E explanation follows the score of its original option", () => {
  for (const question of calibrated) {
    assert.deepEqual(Object.keys(question.score_rationales).sort(), ["A","B","C","D","E"]);
    question.scores.forEach((score, index) => {
      const label = "ABCDE"[index];
      assert.ok(
        question.score_rationales[label].startsWith(`Skor ${score} —`),
        `${question.id} option ${label} rationale is out of sync`
      );
      assert.ok(question.score_rationales[label].length >= 95,
        `${question.id} option ${label} rationale needs a meaningful explanation`);
    });
  }
});

test("all context variants preserve identical option-to-score and explanation mappings", () => {
  for (const item of calibratedPatterns) {
    const suffix = item.question_id.slice(-7);
    const variants = calibrated.filter((question) => question.id.endsWith("-" + suffix));
    const signatures = variants.map((question) =>
      question.o.map((option, index) => [
        option.trim().toLocaleLowerCase("id-ID"),
        question.scores[index],
        question.score_rationales["ABCDE"[index]]
      ]).sort((a,b)=>a[0].localeCompare(b[0]))
        .map((entry)=>entry.join("|")).join("\n")
    );
    assert.equal(new Set(signatures).size, 1, `${suffix} variants must remain aligned`);
  }
});

test("the two clarified partial-response options are applied to all ten variants", () => {
  const updatedAccountability = batch02.questions.filter((question) =>
    question.id.endsWith("-TKP-014")
  );
  const updatedProfessionalism = batch02.questions.filter((question) =>
    question.id.endsWith("-TKP-030")
  );
  assert.equal(updatedAccountability.length, 10);
  assert.equal(updatedProfessionalism.length, 10);
  for (const question of updatedAccountability) {
    assert.ok(question.o.includes("Memeriksa ulang sumber angka dan mencatat temuan, tetapi menunda pemberitahuan kepada penerima laporan sampai rapat berlangsung."));
  }
  for (const question of updatedProfessionalism) {
    assert.ok(question.o.includes("Mengingatkan rekan secara pribadi bahwa kesalahan perlu diperbaiki, tetapi belum memastikan koreksi dilakukan atau risiko dieskalasi."));
  }
});

test("calibrated rationales remain attached after the application shuffles answer options", () => {
  const permutation = [4, 1, 3, 0, 2];
  for (const question of calibrated.filter((item) => item.id.startsWith("SKD26-SET01-"))) {
    const displayed = permutation.map((originalIndex, displayIndex) => ({
      visibleLetter: "ABCDE"[displayIndex],
      originalLetter: "ABCDE"[originalIndex],
      score: question.scores[originalIndex],
      rationale: question.score_rationales["ABCDE"[originalIndex]]
    }));
    for (const option of displayed) {
      assert.ok(option.rationale.startsWith(`Skor ${option.score} —`),
        `${question.id} displayed option ${option.visibleLetter} lost its original rationale`);
    }
  }
});

test("the eight medium-priority score-4 phrases are constructive but incomplete", () => {
  const replacements = {
    "006": "Menjaga nada tetap tenang dan menyampaikan inti perubahan sesuai aturan, tetapi belum memeriksa pemahaman warga atau menunjukkan kanal klarifikasi.",
    "010": "Tidak membagikan kata sandi dan mengarahkan rekan ke prosedur pemulihan akun resmi, tetapi belum membantu menghubungi dukungan TI atau memastikan akses kembali pulih.",
    "013": "Memberi waktu kepada pemohon untuk menyampaikan masalahnya dan mendengarkan, tetapi belum mengajukan pertanyaan klarifikasi untuk memastikan kebutuhan yang sebenarnya.",
    "024": "Menawarkan bantuan langsung untuk menyelesaikan kebutuhan pengguna saat ini, tetapi belum memastikan alternatif akses yang setara atau melaporkan kebutuhan perbaikan sistem.",
    "032": "Mencatat waktu gangguan dan meminta petugas teknis memeriksa perangkat, tetapi belum mengumpulkan kronologi penyebab atau memantau efektivitas perbaikan.",
    "035": "Membahas usulan dengan pemilik proses dan meminta persetujuan awal, tetapi belum menyiapkan uji terbatas atau ukuran keberhasilan.",
    "038": "Mencatat pengalaman satu pengguna sebagai sinyal awal dan mempertimbangkan penyesuaian, tetapi belum membandingkannya dengan pengalaman kelompok terdampak lain.",
    "042": "Mendata kebutuhan dan ketersediaan peralatan di unit sendiri, tetapi belum mengatur peminjaman bersama atau berkoordinasi dengan unit lain."
  };
  for (const [suffix, replacement] of Object.entries(replacements)) {
    const variants = calibrated.filter((question) => question.id.endsWith("-TKP-" + suffix));
    assert.equal(variants.length, 10);
    assert.ok(variants.every((question) => question.o.includes(replacement)),
      `${suffix} must apply its revised score-4 wording to all variants`);
    for (const question of variants) {
      const index = question.o.indexOf(replacement);
      assert.equal(question.scores[index], 4, `${question.id} revised option must score 4`);
    }
  }
});

test("all 45 TKP archetypes are calibrated and no review flags remain pending", () => {
  assert.equal(report.reviewFlagCount, 45);
  assert.equal(report.highPriorityReviewFlags, 19);
  assert.equal(report.mediumPriorityReviewFlags, 26);
  assert.equal(report.calibratedHighPriorityPatterns, 19);
  assert.equal(report.calibratedMediumPriorityPatterns, 26);
  assert.equal(report.calibratedQuestionCount, 450);
  assert.equal(report.pendingMediumPriorityPatterns, 0);
  assert.equal(reviewManifest.status, "all_45_archetypes_editorially_calibrated");
  assert.ok(highPatterns.every((item) => item.review_status === "calibrated"));
  assert.ok(reviewManifest.items.every((item) => item.review_status === "calibrated"));
  assert.equal(report.errors.length, 0);
});
