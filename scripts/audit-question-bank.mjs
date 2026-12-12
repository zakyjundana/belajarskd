import { readFileSync } from "node:fs";
import vm from "node:vm";

const BANK_FILES = [
  "question-bank/batch-01.js",
  "question-bank/batch-02.js",
  "question-bank/anti-radicalism-practice.js"
];

const SUBTEST_BY_CODE = {
  nas: "TWK", int: "TWK", bel: "TWK", kon: "TWK", bhs: "TWK",
  sil: "TIU", ana: "TIU", ind: "TIU", hit: "TIU", der: "TIU",
  kec: "TIU", cer: "TIU", fan: "TIU", fse: "TIU", fma: "TIU",
  pel: "TKP", jej: "TKP", sos: "TKP", tik: "TKP", pro: "TKP", rad: "TKP"
};

const REQUIRED_OPTIONS = ["A", "B", "C", "D", "E"];

export function loadBank(path) {
  const context = { window: {} };
  const source = readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  vm.runInNewContext(source, context, { filename: path });
  const globalName = path.endsWith("batch-01.js")
    ? "SKD_BATCH_01"
    : path.endsWith("anti-radicalism-practice.js")
      ? "SKD_ANTI_RAD_PRACTICE"
      : "SKD_BATCH_02";
  const bank = context.window[globalName];

  if (!bank || !Array.isArray(bank.questions)) {
    throw new Error(`Question bank did not expose a valid payload: ${path}`);
  }

  if (path.endsWith("batch-02.js")) {
    const editorialSource = readFileSync(
      new URL("../question-bank/batch-02-editorial-explanations.js", import.meta.url),
      "utf8"
    );
    vm.runInNewContext(editorialSource, context, {
      filename: "question-bank/batch-02-editorial-explanations.js"
    });
    const objectiveExplanationSource = readFileSync(
      new URL("../question-bank/batch-02-objective-option-explanations.js", import.meta.url),
      "utf8"
    );
    vm.runInNewContext(objectiveExplanationSource, context, {
      filename: "question-bank/batch-02-objective-option-explanations.js"
    });
    const calibrationSource = readFileSync(
      new URL("../question-bank/batch-02-tkp-calibration.js", import.meta.url),
      "utf8"
    );
    vm.runInNewContext(calibrationSource, context, {
      filename: "question-bank/batch-02-tkp-calibration.js"
    });
    const remainingCalibrationSource = readFileSync(
      new URL("../question-bank/batch-02-tkp-calibration-rest.js", import.meta.url),
      "utf8"
    );
    vm.runInNewContext(remainingCalibrationSource, context, {
      filename: "question-bank/batch-02-tkp-calibration-rest.js"
    });
  }

  return bank;
}

function normalizeText(value) {
  return String(value ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");
}

function countBy(items, keyOf) {
  const result = {};
  for (const item of items) {
    const key = keyOf(item);
    result[key] = (result[key] || 0) + 1;
  }
  return result;
}

export function auditBank(bank, sourceName = bank.batch_id || bank.title || "unknown") {
  const errors = [];
  const warnings = [];
  const questions = bank.questions;
  const ids = new Set();
  const prompts = new Map();
  const rationales = new Map();
  const actualDistribution = { TWK: 0, TIU: 0, TKP: 0 };
  const answerPositions = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  const tkpPositionScores = Array.from({ length: 5 }, () => ({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }));
  let optionExplanationCount = 0;
  let implicitTkpScoringCount = 0;
  let missingTopicCount = 0;
  let missingDifficultyCount = 0;
  const supportsImplicitTkpScoring = Array.isArray(bank.integration_notes) &&
    bank.integration_notes.some(note => /TKP.*skor 5 ke skor 1/i.test(note));

  if (Number(bank.question_count) !== questions.length) {
    errors.push(`declared count ${bank.question_count} does not match ${questions.length} records`);
  }

  for (const question of questions) {
    const id = String(question.id || "");
    if (!id) errors.push("question with missing id");
    else if (ids.has(id)) errors.push(`duplicate question id: ${id}`);
    else ids.add(id);

    const subtest = SUBTEST_BY_CODE[question.k];
    if (!subtest) {
      errors.push(`${id || "(no id)"} has unknown topic code: ${question.k}`);
    } else {
      actualDistribution[subtest] += 1;
    }

    if (!normalizeText(question.q)) errors.push(`${id} has an empty question prompt`);
    else {
      const prompt = normalizeText(question.q);
      const first = prompts.get(prompt);
      if (first) errors.push(`duplicate question prompt: ${first} and ${id}`);
      else prompts.set(prompt, id);
    }

    if (!Array.isArray(question.o) || question.o.length !== 5) {
      errors.push(`${id} must contain exactly five options`);
    } else {
      const options = question.o.map(normalizeText);
      if (options.some(option => !option) || new Set(options).size !== 5) {
        errors.push(`${id} has empty or duplicate answer options`);
      }
    }

    if (!normalizeText(question.p)) errors.push(`${id} has no explanation/rationale`);

    if (!normalizeText(question.topic)) missingTopicCount += 1;
    if (!normalizeText(question.difficulty)) missingDifficultyCount += 1;

    const isTkp = Boolean(question.tkp);
    if (isTkp) {
      const scores = question.scores;
      if (Array.isArray(scores)) {
        const normalizedScores = scores.slice().sort((a, b) => Number(a) - Number(b));
        if (
          normalizedScores.length !== 5 ||
          normalizedScores.some((score, index) => score !== index + 1)
        ) {
          errors.push(`${id} must score the five TKP options exactly 1–5`);
        } else {
          scores.forEach((score, index) => {
            tkpPositionScores[index][score] += 1;
          });
        }
      } else if (supportsImplicitTkpScoring && Array.isArray(question.o) && question.o.length === 5) {
        // Batch 01 stores TKP options in descending score order (5, 4, 3, 2, 1).
        implicitTkpScoringCount += 1;
      } else {
        errors.push(`${id} has no explicit TKP scores or documented 5-to-1 option ordering`);
      }
    } else if (
      !Number.isInteger(question.a) ||
      question.a < 0 ||
      question.a >= 5
    ) {
      errors.push(`${id} has an invalid objective answer index`);
    } else {
      answerPositions[REQUIRED_OPTIONS[question.a]] += 1;
    }

    const notes = isTkp ? question.score_rationales : question.option_explanations;
    if (notes !== undefined && notes !== null) {
      const keys = Object.keys(notes).sort();
      if (keys.join("") !== "ABCDE" || REQUIRED_OPTIONS.some(key => !normalizeText(notes[key]))) {
        errors.push(`${id} has incomplete option-by-option explanations`);
      } else {
        optionExplanationCount += 1;
      }
    }

    const rationale = normalizeText(question.p);
    if (rationale) rationales.set(rationale, (rationales.get(rationale) || 0) + 1);
  }

  for (const subtest of ["TWK", "TIU", "TKP"]) {
    if (Number(bank.distribution?.[subtest] || 0) !== actualDistribution[subtest]) {
      errors.push(
        `${subtest} distribution mismatch: declared ${bank.distribution?.[subtest] || 0}, actual ${actualDistribution[subtest]}`
      );
    }
  }

  const repeatedRationaleGroups = [...rationales.values()].filter(count => count > 1);
  const repeatedRationaleRecords = repeatedRationaleGroups.reduce((sum, count) => sum + count, 0);

  if (implicitTkpScoringCount) {
    warnings.push(
      `${implicitTkpScoringCount} TKP questions use the documented legacy 5-to-1 option order instead of an explicit scores array`
    );
  }
  if (optionExplanationCount < questions.length) {
    warnings.push(
      `${questions.length - optionExplanationCount}/${questions.length} questions do not yet have five item-specific option explanations`
    );
  }
  if (repeatedRationaleGroups.length) {
    warnings.push(
      `${repeatedRationaleGroups.length} rationale texts are reused across ${repeatedRationaleRecords} question records; review whether each explanation is sufficiently item-specific`
    );
  }
  if (missingTopicCount) warnings.push(`${missingTopicCount} questions are missing topic labels`);
  if (missingDifficultyCount) warnings.push(`${missingDifficultyCount} questions are missing difficulty labels`);

  return {
    sourceName,
    title: bank.title || sourceName,
    questionCount: questions.length,
    actualDistribution,
    optionExplanationCount,
    optionExplanationCoveragePercent: questions.length
      ? Math.round(optionExplanationCount / questions.length * 100)
      : 0,
    implicitTkpScoringCount,
    uniquePromptCount: prompts.size,
    uniqueRationaleCount: rationales.size,
    repeatedRationaleGroups: repeatedRationaleGroups.length,
    repeatedRationaleRecords,
    answerPositions,
    tkpPositionScores,
    missingTopicCount,
    missingDifficultyCount,
    errors,
    warnings
  };
}

function printAudit(reports) {
  const totalQuestions = reports.reduce((sum, report) => sum + report.questionCount, 0);
  const totalErrors = reports.reduce((sum, report) => sum + report.errors.length, 0);

  console.log("Belajar SKD — Question Bank Quality Audit");
  console.log("========================================");
  console.log(`Total records: ${totalQuestions}`);
  console.log("");

  for (const report of reports) {
    console.log(`${report.sourceName}: ${report.questionCount} questions`);
    console.log(
      `  Distribution: TWK ${report.actualDistribution.TWK} · TIU ${report.actualDistribution.TIU} · TKP ${report.actualDistribution.TKP}`
    );
    console.log(
      `  Unique prompts: ${report.uniquePromptCount}/${report.questionCount}`
    );
    console.log(
      `  Option-by-option explanations: ${report.optionExplanationCount}/${report.questionCount} (${report.optionExplanationCoveragePercent}%)`
    );
    console.log(`  Legacy implicit TKP scoring: ${report.implicitTkpScoringCount}`);
    console.log(
      `  Reused rationale groups: ${report.repeatedRationaleGroups} (${report.repeatedRationaleRecords} records)`
    );
    console.log(
      `  Missing topic/difficulty labels: ${report.missingTopicCount}/${report.missingDifficultyCount}`
    );
    console.log(`  Structural errors: ${report.errors.length}`);

    for (const error of report.errors) console.error(`  ERROR: ${error}`);
    for (const warning of report.warnings) console.warn(`  REVIEW: ${warning}`);
    console.log("");
  }

  console.log(`Structural errors: ${totalErrors}`);
  console.log("Editorial observations are non-blocking and should be reviewed before marking the bank final.");
  return totalErrors;
}

const reports = BANK_FILES.map(path => auditBank(loadBank(path), path));
const errors = printAudit(reports);
if (errors > 0) process.exitCode = 1;
