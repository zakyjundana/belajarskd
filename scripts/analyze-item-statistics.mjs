import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
export const DEFAULT_THRESHOLDS = Object.freeze({
  minimumN: 100,
  veryHardP: 0.20,
  veryEasyP: 0.90,
  lowDiscrimination: 0.20,
  rareDistractor: 0.05
});
const LETTERS = ["A", "B", "C", "D", "E"];

export function parseCsv(source) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") {
      row.push(cell.replace(/\r$/, ""));
      if (row.some(value => value.trim())) rows.push(row);
      row = []; cell = "";
    } else cell += ch;
  }
  row.push(cell.replace(/\r$/, ""));
  if (row.some(value => value.trim())) rows.push(row);
  if (rows.length < 2) return [];
  const headers = rows[0].map(value => value.trim());
  return rows.slice(1).map(values =>
    Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]))
  );
}

export function pearson(x, y) {
  if (x.length !== y.length || x.length < 3) return null;
  const meanX = x.reduce((sum, value) => sum + value, 0) / x.length;
  const meanY = y.reduce((sum, value) => sum + value, 0) / y.length;
  let covariance = 0, varianceX = 0, varianceY = 0;
  for (let i = 0; i < x.length; i += 1) {
    const dx = x[i] - meanX, dy = y[i] - meanY;
    covariance += dx * dy;
    varianceX += dx * dx;
    varianceY += dy * dy;
  }
  if (!varianceX || !varianceY) return null;
  return covariance / Math.sqrt(varianceX * varianceY);
}

export function loadQuestionMap(root = ROOT) {
  const context = { window: {} };
  const banks = [
    ["question-bank/batch-01.js", "SKD_BATCH_01"],
    ["question-bank/batch-02.js", "SKD_BATCH_02"],
    ["question-bank/anti-radicalism-practice.js", "SKD_ANTI_RAD_PRACTICE"]
  ];
  const questions = new Map();
  for (const [relativePath, globalName] of banks) {
    const sourcePath = resolve(root, relativePath);
    vm.runInNewContext(readFileSync(sourcePath, "utf8"), context, { filename: relativePath });
    const bank = context.window[globalName];
    if (!bank || !Array.isArray(bank.questions)) {
      throw new Error("Invalid question-bank payload: " + relativePath);
    }
    if (globalName === "SKD_BATCH_02") {
      const sidecars = [
        "question-bank/batch-02-editorial-explanations.js",
        "question-bank/batch-02-objective-option-explanations.js",
        "question-bank/batch-02-tkp-calibration.js",
        "question-bank/batch-02-tkp-calibration-rest.js"
      ];
      for (const sidecar of sidecars) {
        vm.runInNewContext(readFileSync(resolve(root, sidecar), "utf8"), context, { filename: sidecar });
      }
    }
    for (const question of bank.questions) {
      if (question?.id) questions.set(question.id, question);
    }
  }
  return questions;
}

function questionSubtest(question) {
  if (question.id.includes("-TWK-")) return "TWK";
  if (question.id.includes("-TIU-")) return "TIU";
  if (question.k === "rad" || question.tkp) return "TKP";
  return question.subtest || "unknown";
}

function optionScore(question, selectedIndex) {
  if (question.tkp) {
    const score = Array.isArray(question.scores)
      ? Number(question.scores[selectedIndex])
      : 5 - selectedIndex;
    if (!Number.isInteger(score) || score < 1 || score > 5) {
      throw new Error("Invalid TKP score mapping for " + question.id);
    }
    return score;
  }
  if (!Number.isInteger(question.a) || question.a < 0 || question.a > 4) {
    throw new Error("Invalid objective answer key for " + question.id);
  }
  return selectedIndex === question.a ? 5 : 0;
}

export function analyzeResponses(rows, questions, thresholds = DEFAULT_THRESHOLDS) {
  const errors = [];
  const grouped = new Map();
  const seen = new Set();

  for (const row of rows) {
    const responseId = String(row.response_id || "").trim();
    const questionId = String(row.question_id || "").trim();
    const selectedIndex = Number(row.selected_option_index);
    const total = Number(row.total_subtest_score);
    const key = responseId + "::" + questionId;

    if (!responseId || !questionId) {
      errors.push("Each row requires response_id and question_id.");
      continue;
    }
    if (seen.has(key)) {
      errors.push("Duplicate participant/item response: " + key);
      continue;
    }
    seen.add(key);
    const question = questions.get(questionId);
    if (!question) {
      errors.push("Unknown question_id: " + questionId);
      continue;
    }
    if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex > 4) {
      errors.push("selected_option_index must be an integer from 0 to 4 for " + key);
      continue;
    }
    if (!Number.isFinite(total) || total < 0) {
      errors.push("total_subtest_score must be a non-negative number for " + key);
      continue;
    }

    let score;
    try { score = optionScore(question, selectedIndex); }
    catch (error) { errors.push(error.message); continue; }
    const restScore = total - score;
    if (restScore < 0) {
      errors.push("total_subtest_score is smaller than the item score for " + key);
      continue;
    }
    if (!grouped.has(questionId)) grouped.set(questionId, []);
    grouped.get(questionId).push({
      responseId, selectedIndex, itemScore: score, restScore, total
    });
  }

  const items = [];
  for (const [questionId, responses] of grouped) {
    const question = questions.get(questionId);
    const n = responses.length;
    const isTkp = Boolean(question.tkp);
    const scores = responses.map(response => response.itemScore);
    const restScores = responses.map(response => response.restScore);
    const mean = values => values.length
      ? values.reduce((sum, value) => sum + value, 0) / values.length
      : null;
    const sorted = responses.slice().sort((a, b) => a.restScore - b.restScore);
    const groupSize = Math.max(1, Math.floor(n * 0.27));
    const lower = sorted.slice(0, groupSize);
    const upper = sorted.slice(Math.max(0, n - groupSize));
    const upperMean = mean(upper.map(response => response.itemScore));
    const lowerMean = mean(lower.map(response => response.itemScore));
    const itemRest = pearson(scores, restScores);
    const optionStats = question.o.map((option, index) => {
      const selected = responses.filter(response => response.selectedIndex === index).length;
      return {
        index,
        letter: LETTERS[index],
        selected,
        proportion: Number((selected / n).toFixed(4)),
        score: isTkp
          ? (Array.isArray(question.scores) ? Number(question.scores[index]) : 5 - index)
          : undefined
      };
    });
    const correctCount = isTkp ? null : responses.filter(response => response.itemScore === 5).length;
    const p = isTkp ? null : correctCount / n;
    const distractors = isTkp
      ? []
      : optionStats.filter(option => option.index !== Number(question.a));
    const rareDistractors = distractors
      .filter(option => option.proportion < thresholds.rareDistractor)
      .map(option => option.letter);
    const flags = [];
    if (n < thresholds.minimumN) flags.push("small_sample");
    if (!isTkp && p < thresholds.veryHardP) flags.push("very_hard_review");
    if (!isTkp && p > thresholds.veryEasyP) flags.push("very_easy_review");
    if (itemRest !== null && itemRest < thresholds.lowDiscrimination) {
      flags.push("low_or_negative_item_rest");
    }
    if (rareDistractors.length) flags.push("rare_distractor_review");

    items.push({
      question_id: questionId,
      subtest: questionSubtest(question),
      topic: question.topic || "",
      n,
      difficulty_p: p === null ? null : Number(p.toFixed(4)),
      tkp_mean_score: isTkp ? Number(mean(scores).toFixed(4)) : null,
      tkp_mean_proportion: isTkp ? Number((mean(scores) / 5).toFixed(4)) : null,
      item_rest_point_biserial: itemRest === null ? null : Number(itemRest.toFixed(4)),
      upper_27_mean: Number(upperMean.toFixed(4)),
      lower_27_mean: Number(lowerMean.toFixed(4)),
      upper_lower_gap: Number((upperMean - lowerMean).toFixed(4)),
      option_stats: optionStats,
      rare_distractors: rareDistractors,
      flags
    });
  }

  const participantIds = new Set(rows.map(row => String(row.response_id || "").trim()).filter(Boolean));
  return {
    generated_at: new Date().toISOString(),
    response_rows: rows.length,
    analyzed_question_count: items.length,
    unique_participant_codes: participantIds.size,
    thresholds,
    input_errors: errors,
    items
  };
}

function usage() {
  console.error("Usage: node scripts/analyze-item-statistics.mjs <responses.csv> [report.json]");
  console.error("Required columns: response_id,question_id,selected_option_index,total_subtest_score");
  console.error("selected_option_index must refer to the original bank option index (0–4), not the shuffled display letter.");
}

const invoked = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invoked) {
  const inputPath = process.argv[2];
  if (!inputPath) {
    usage();
    process.exitCode = 2;
  } else {
    try {
      const rows = parseCsv(readFileSync(resolve(inputPath), "utf8"));
      const questions = loadQuestionMap();
      const report = analyzeResponses(rows, questions);
      const outputPath = resolve(process.argv[3] || "audits/item-statistics-report.json");
      mkdirSync(dirname(outputPath), { recursive: true });
      writeFileSync(outputPath, JSON.stringify(report, null, 2) + "\n");
      console.log("Belajar SKD — pilot item statistics");
      console.log("Responses: " + report.response_rows +
        " · Items analyzed: " + report.analyzed_question_count);
      console.log("Unique participant codes: " + report.unique_participant_codes);
      console.log("Input errors: " + report.input_errors.length);
      console.log("Report: " + outputPath);
      console.log("Flags are editorial review prompts, not automatic pass/fail decisions.");
      if (report.input_errors.length) process.exitCode = 1;
    } catch (error) {
      console.error(error?.stack || String(error));
      process.exitCode = 1;
    }
  }
}