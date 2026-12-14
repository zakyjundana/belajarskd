import { readFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);

function loadBank(path, globalName) {
  const context = { window: {} };
  const source = readFileSync(new URL(path, root), "utf8");
  vm.runInNewContext(source, context, { filename: path });
  const bank = context.window[globalName];
  if (!bank || !Array.isArray(bank.questions)) {
    throw new Error(`Invalid question bank: ${path}`);
  }
  if (path.endsWith("batch-02.js")) {
    for (const editorialPath of [
      "question-bank/batch-02-editorial-explanations.js",
      "question-bank/batch-02-tkp-calibration.js",
      "question-bank/batch-02-tkp-calibration-rest.js"
    ]) {
      vm.runInNewContext(readFileSync(new URL("../" + editorialPath, import.meta.url), "utf8"), context, {
        filename: editorialPath
      });
    }
  }

  return bank;
}

function normalizeText(value) {
  return String(value ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");
}

function optionScoreSignature(question) {
  return question.o
    .map((option, index) => [normalizeText(option), Number(question.scores[index])])
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([option, score]) => `${option}=${score}`)
    .join("\n");
}

export function auditTkpScores(batch01, batch02, reviewManifest) {
  const errors = [];
  const warnings = [];
  const tkp02 = batch02.questions.filter((question) => Array.isArray(question.scores));
  const legacyTkp = batch01.questions.filter((question) => question.tkp);
  const byTopic = new Map();
  const scoreDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const optionTextScores = new Map();
  const promptIds = new Set();

  for (const question of tkp02) {
    const id = String(question.id || "(missing id)");
    if (!Array.isArray(question.o) || question.o.length !== 5) {
      errors.push(`${id}: expected five options`);
      continue;
    }
    if (!Array.isArray(question.scores) || question.scores.length !== 5) {
      errors.push(`${id}: expected five TKP scores`);
      continue;
    }

    const sorted = question.scores.slice().sort((a, b) => Number(a) - Number(b));
    if (sorted.some((score, index) => score !== index + 1)) {
      errors.push(`${id}: scores must contain each integer 1–5 exactly once`);
    }

    for (const score of question.scores) {
      if (Number.isInteger(score) && scoreDistribution[score] !== undefined) {
        scoreDistribution[score] += 1;
      }
    }

    const prompt = normalizeText(question.q);
    if (promptIds.has(prompt)) errors.push(`${id}: duplicate TKP question prompt`);
    promptIds.add(prompt);

    const topic = String(question.topic || "(missing topic)");
    if (!byTopic.has(topic)) byTopic.set(topic, []);
    byTopic.get(topic).push(question);

    question.o.forEach((option, index) => {
      const text = normalizeText(option);
      const score = Number(question.scores[index]);
      if (!optionTextScores.has(text)) optionTextScores.set(text, new Set());
      optionTextScores.get(text).add(score);
    });
  }

  const topicReports = [];
  for (const [topic, questions] of byTopic) {
    const signatures = new Set(questions.map(optionScoreSignature));
    topicReports.push({
      topic,
      count: questions.length,
      uniqueOptionScoreMappings: signatures.size
    });
    if (questions.length !== 10) {
      errors.push(`${topic}: expected 10 contextual variants, found ${questions.length}`);
    }
    if (signatures.size !== 1) {
      errors.push(`${topic}: option-to-score mapping differs across contextual variants`);
    }
  }

  for (const [option, scores] of optionTextScores) {
    if (scores.size > 1) {
      errors.push(`Repeated option text has conflicting TKP scores: ${option}`);
    }
  }

  const legacyScoreRationaleErrors = [];
  const scoreLabels = ["A", "B", "C", "D", "E"];
  for (const question of legacyTkp) {
    const notes = question.score_rationales;
    if (!notes || scoreLabels.some((label) => !String(notes[label] || "").trim())) {
      legacyScoreRationaleErrors.push(`${question.id}: missing one or more score rationales`);
      continue;
    }
    scoreLabels.forEach((label, index) => {
      const expected = 5 - index;
      if (!String(notes[label]).startsWith(`Skor ${expected} —`)) {
        legacyScoreRationaleErrors.push(
          `${question.id}: option ${label} explanation does not match legacy score ${expected}`
        );
      }
    });
  }
  errors.push(...legacyScoreRationaleErrors);

  const calibratedItems = reviewManifest.items.filter((item) =>
    item.review_status === "calibrated"
  );
  const calibratedHighItems = calibratedItems.filter((item) => item.severity === "high");
  const calibratedMediumItems = calibratedItems.filter((item) => item.severity === "medium");
  const pendingMediumItems = reviewManifest.items.filter((item) =>
    item.severity === "medium" && item.review_status === "pending"
  );
  const calibratedPatterns = new Set(calibratedItems.map((item) => item.question_id.slice(-7)));
  const calibratedQuestionCount = tkp02.filter((question) =>
    calibratedPatterns.has(question.id.slice(-7))
  ).length;
  let calibrationRationaleErrors = 0;
  for (const question of tkp02.filter((item) => calibratedPatterns.has(item.id.slice(-7)))) {
    const notes = question.score_rationales;
    if (!notes || ["A","B","C","D","E"].some((label) => !String(notes[label] || "").trim())) {
      errors.push(`${question.id}: calibrated item is missing A–E score rationales`);
      calibrationRationaleErrors += 1;
      continue;
    }
    ["A","B","C","D","E"].forEach((label, index) => {
      if (!String(notes[label]).startsWith(`Skor ${question.scores[index]} —`)) {
        errors.push(`${question.id}: option ${label} rationale does not match its calibrated score`);
        calibrationRationaleErrors += 1;
      }
    });
  }

  const flaggedIds = new Set(reviewManifest.items.map((item) => item.question_id));
  const missingFlags = [...flaggedIds].filter(
    (id) => !tkp02.some((question) => question.id === id)
  );
  if (missingFlags.length) {
    errors.push(`Review manifest references missing questions: ${missingFlags.join(", ")}`);
  }

  const highPriorityFlags = reviewManifest.items.filter((item) => item.severity === "high").length;
  const mediumPriorityFlags = reviewManifest.items.filter((item) => item.severity === "medium").length;
  const report = {
    batch02QuestionCount: tkp02.length,
    legacyTkpQuestionCount: legacyTkp.length,
    topicCount: byTopic.size,
    distinctOptionScoreMappings: topicReports.reduce((sum, item) => sum + item.uniqueOptionScoreMappings, 0),
    scoreDistribution,
    averageScorePerAnsweredItem: tkp02.length
      ? Number((Object.values(scoreDistribution).reduce((sum, count, scoreIndex) =>
          sum + count * (scoreIndex + 1), 0) / (tkp02.length * 5)).toFixed(2))
      : 0,
    conflictingRepeatedOptionTexts: [...optionTextScores.values()].filter((scores) => scores.size > 1).length,
    uniquePromptCount: promptIds.size,
    highPriorityReviewFlags: highPriorityFlags,
    mediumPriorityReviewFlags: mediumPriorityFlags,
    reviewFlagCount: reviewManifest.items.length,
    calibratedHighPriorityPatterns: calibratedHighItems.length,
    calibratedMediumPriorityPatterns: calibratedMediumItems.length,
    pendingMediumPriorityPatterns: pendingMediumItems.length,
    calibratedQuestionCount,
    calibrationRationaleErrors,
    topicReports,
    errors,
    warnings
  };

  if (tkp02.length !== 450) errors.push(`Expected 450 Batch 02 TKP questions, found ${tkp02.length}`);
  if (byTopic.size !== 45) errors.push(`Expected 45 TKP topics, found ${byTopic.size}`);
  if (Object.values(scoreDistribution).some((count) => count !== 450)) {
    errors.push("Expected exactly 450 occurrences of each score 1–5 across Batch 02 TKP options");
  }
  if (reviewManifest.status !== "all_45_archetypes_editorially_calibrated") {
    errors.push("Review manifest must report all 45 archetypes as editorially calibrated");
  }
  if (calibratedHighItems.length !== 19) {
    errors.push(`Expected 19 calibrated high-priority archetypes, found ${calibratedHighItems.length}`);
  }
  if (calibratedMediumItems.length !== 26 || pendingMediumItems.length !== 0) {
    errors.push(`Expected 26 calibrated and 0 pending medium-priority archetypes, found ${calibratedMediumItems.length} calibrated and ${pendingMediumItems.length} pending`);
  }
  if (calibratedPatterns.size !== 45 || calibratedQuestionCount !== 450) {
    errors.push(`Expected 45 calibrated archetypes / 450 contextual items, found ${calibratedPatterns.size} / ${calibratedQuestionCount}`);
  }
  if (calibrationRationaleErrors !== 0) {
    errors.push(`Expected all A–E calibrated rationales to align; found ${calibrationRationaleErrors} errors`);
  }

  return { ...report, errors };
}

const batch01 = loadBank("question-bank/batch-01.js", "SKD_BATCH_01");
const batch02 = loadBank("question-bank/batch-02.js", "SKD_BATCH_02");
const reviewManifest = JSON.parse(
  readFileSync(new URL("../question-bank/tkp-score-review.json", import.meta.url), "utf8")
);
const report = auditTkpScores(batch01, batch02, reviewManifest);

console.log("Belajar SKD — TKP Score Consistency Audit");
console.log("========================================");
console.log(`Batch 02 TKP items: ${report.batch02QuestionCount}`);
console.log(`Legacy Batch 01 TKP items with A–E rationales: ${report.legacyTkpQuestionCount}`);
console.log(`Distinct topic archetypes: ${report.topicCount}`);
console.log(`Option-to-score mappings across archetypes: ${report.distinctOptionScoreMappings}`);
console.log(`Score distribution: ${Object.entries(report.scoreDistribution).map(([score, count]) => `${score}=${count}`).join(" · ")}`);
console.log(`Average score per answered item: ${report.averageScorePerAnsweredItem}`);
console.log(`Repeated option texts with conflicting scores: ${report.conflictingRepeatedOptionTexts}`);
console.log(`Unique prompts: ${report.uniquePromptCount}`);
console.log(`Editorial flags: ${report.reviewFlagCount} (${report.highPriorityReviewFlags} high · ${report.mediumPriorityReviewFlags} medium)`);
console.log(`Calibrated high-priority patterns: ${report.calibratedHighPriorityPatterns}`);
console.log(`Calibrated medium-priority patterns: ${report.calibratedMediumPriorityPatterns}`);
console.log(`Batch 02 sidecar questions with A–E rationales (fallback pool, not the canonical v3 items shown when the bank loads): ${report.calibratedQuestionCount}`);
console.log(`Medium-priority patterns still pending: ${report.pendingMediumPriorityPatterns}`);
for (const error of report.errors) console.error(`ERROR: ${error}`);
console.log("Calibration is applied by editorial sidecars; this audit verifies all 45 archetypes (450 variants) and their score/rationale alignment.");
console.log("Canonical v3 TKP rationale coverage is reported by `npm run audit:runtime-bank`; a score map is not a rationale.");
if (report.errors.length) process.exitCode = 1;
