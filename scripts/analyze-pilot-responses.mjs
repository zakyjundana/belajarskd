import { pilotSourceIndex } from "./pilot-option-index.mjs";
import { auditRuntimeBank } from "./audit-runtime-bank.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";

const LETTERS = ["A", "B", "C", "D", "E"];

export function parseCsv(input) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"' && input[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field.length === 0) quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && input[i + 1] === "\n") i += 1;
      row.push(field); field = "";
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (quoted) throw new Error("CSV contains an unterminated quoted field");
  if (field.length || row.length) { row.push(field); if (row.some((value) => value.trim() !== "")) rows.push(row); }
  if (!rows.length) return [];
  const headers = rows.shift().map((header) => header.trim());
  if (new Set(headers).size !== headers.length) throw new Error("CSV contains duplicate headers");
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])));
}

function pearson(xs, ys) {
  if (xs.length !== ys.length || xs.length < 3) return null;
  const mx = xs.reduce((sum, x) => sum + x, 0) / xs.length;
  const my = ys.reduce((sum, y) => sum + y, 0) / ys.length;
  let numerator = 0, dx = 0, dy = 0;
  for (let i = 0; i < xs.length; i += 1) {
    const a = xs[i] - mx, b = ys[i] - my;
    numerator += a * b; dx += a * a; dy += b * b;
  }
  const denominator = Math.sqrt(dx * dy);
  return denominator === 0 ? null : Number((numerator / denominator).toFixed(4));
}

function mean(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

function standardDeviation(values) {
  if (values.length < 2) return 0;
  const m = mean(values);
  return Math.sqrt(values.reduce((sum, value) => sum + (value - m) ** 2, 0) / (values.length - 1));
}

export function loadQuestionBanks(root = process.cwd()) {
  const context = { window: {} };
  const files = [
    ["question-bank/batch-01.js", "SKD_BATCH_01"],
    ["question-bank/batch-02.js", "SKD_BATCH_02"],
    ["question-bank/anti-radicalism-practice.js", "SKD_ANTI_RAD_PRACTICE"]
  ];
  const questions = [];
  for (const [file, globalName] of files) {
    const source = readFileSync(resolve(root, file), "utf8");
    vm.runInNewContext(source, context, { filename: file });
    const bank = context.window[globalName];
    if (bank?.questions && globalName === "SKD_BATCH_02") {
      // Apply the same TKP calibration layers as the website before reading pilot scores.
      const sidecars = [
        "question-bank/batch-02-editorial-explanations.js",
        "question-bank/batch-02-tkp-calibration.js",
        "question-bank/batch-02-tkp-calibration-rest.js"
      ];
      for (const sidecar of sidecars) {
        const sidecarSource = readFileSync(resolve(root, sidecar), "utf8");
        vm.runInNewContext(sidecarSource, context, { filename: sidecar });
      }
    }
    if (bank?.questions) questions.push(...bank.questions);
  }
  const registry = new Map();
  for (const q of questions) {
    if (registry.has(q.id)) throw new Error("Duplicate question ID in bank registry: " + q.id);
    const subtest = q.subtest || (q.id.includes("-TWK-") ? "TWK" : q.id.includes("-TIU-") ? "TIU" : "TKP");
    if (!Array.isArray(q.o) || q.o.length !== 5) continue;
    registry.set(q.id, {
      id: q.id, subtest, topic: q.topic || "", options: q.o,
      keyIndex: Number.isInteger(q.a) ? q.a : null,
      scores: Array.isArray(q.scores) ? q.scores.map(Number) : (q.tkp ? [5, 4, 3, 2, 1] : null),
      scoreRationales: q.score_rationales || null,
      difficultyLabel: q.difficulty || null
    });
  }
  // Keep supplemental IDs, but never let Batch 02 shadow the deployed v3 bank.
  const source = JSON.parse(readFileSync(resolve(root, "data/BelajarSKD_QuestionBank_v3_draft.json"), "utf8"));
  const compact = JSON.parse(readFileSync(resolve(root, "data/bank.json"), "utf8"));
  const { errors } = auditRuntimeBank(source, compact);
  if (errors.length) throw new Error(errors.join("\n"));
  const byId = new Map(compact.items.map(item => [item.id, item]));
  for (const q of source.sets.flatMap(set => set.questions)) {
    const raw = byId.get(q.id);
    const scores = raw.tkp ? LETTERS.map(key => q.scoring[key]) : null;
    const compactToSource = raw.tkp ? raw.scores.map(score => scores.indexOf(score)) : [0, 1, 2, 3, 4];
    const scoreRationales = raw.tkp ? Object.fromEntries(compactToSource.map((sourceIndex, i) =>
      [LETTERS[sourceIndex], raw.score_rationales[LETTERS[i]]])) : null;
    registry.set(q.id, {
      id: q.id, subtest: q.section, topic: q.topic, difficultyLabel: q.difficulty,
      options: q.options.map(option => option.text), keyIndex: raw.tkp ? null : raw.a,
      scores, scoreRationales, compactToSource
    });
  }
  return registry;
}

export function analyzePilot(questions, rawRows, options = {}) {
  const minSample = Number(options.minSample ?? 100);
  const rows = Array.isArray(rawRows) ? rawRows : [];
  const warnings = [], errors = [];
  const responsesByKey = new Map();
  let invalidRows = 0, unknownIds = 0, duplicateRows = 0;

  for (const row of rows) {
    const participantId = String(row.participant_id || "").trim();
    const sessionId = String(row.session_id || "pilot-1").trim();
    const questionId = String(row.question_id || "").trim();
    const rawOptionIndex = String(row.option_index ?? "").trim();
    let optionIndex = rawOptionIndex === "" ? null : Number(rawOptionIndex);
    if (!participantId || !questionId ||
        (optionIndex !== null && (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex > 4))) {
      invalidRows += 1; continue;
    }
    const q = questions.get(questionId);
    if (!q) { unknownIds += 1; continue; }
    optionIndex = pilotSourceIndex(row, q, optionIndex);
    const key = participantId + "::" + sessionId + "::" + questionId;
    if (responsesByKey.has(key)) duplicateRows += 1;
    const earned = optionIndex === null ? 0 : q.subtest === "TKP"
      ? Number(q.scores?.[optionIndex] ?? (5 - optionIndex))
      : (q.keyIndex === optionIndex ? 1 : 0);
    responsesByKey.set(key, { participantId, sessionId, questionId, optionIndex, responded: optionIndex !== null, earned, q });
  }

  if (invalidRows) warnings.push(`Ignored ${invalidRows} malformed response row(s).`);
  if (unknownIds) warnings.push(`Ignored ${unknownIds} response row(s) with unknown question IDs.`);
  if (duplicateRows) warnings.push(`Found ${duplicateRows} duplicate participant/session/question row(s); the last row was retained.`);

  const responses = [...responsesByKey.values()];
  const totals = new Map();
  for (const response of responses) {
    const sessionKey = response.participantId + "::" + response.sessionId;
    if (!totals.has(sessionKey)) totals.set(sessionKey, { TWK: 0, TIU: 0, TKP: 0 });
    totals.get(sessionKey)[response.q.subtest] += response.earned;
  }

  const byQuestion = new Map();
  for (const response of responses) {
    if (!byQuestion.has(response.questionId)) byQuestion.set(response.questionId, []);
    byQuestion.get(response.questionId).push(response);
  }

  const itemReports = [];
  for (const [questionId, itemResponses] of byQuestion) {
    const q = itemResponses[0].q;
    const n = itemResponses.length;
    const restValues = itemResponses.map((response) => {
      const sessionKey = response.participantId + "::" + response.sessionId;
      return totals.get(sessionKey)[q.subtest] - response.earned;
    });
    const responseValues = itemResponses.map((response) => response.earned);
    const order = itemResponses.map((response, index) => index).sort((a, b) => restValues[b] - restValues[a]);
    const groupSize = Math.max(1, Math.floor(n * 0.27));
    const upper = order.slice(0, groupSize);
    const lower = order.slice(Math.max(0, n - groupSize));
    const upperMean = mean(upper.map((index) => responseValues[index]));
    const lowerMean = mean(lower.map((index) => responseValues[index]));
    const discrimination = n >= 8 && upper.length && lower.length
      ? Number((upperMean - lowerMean).toFixed(4)) : null;
    const itemRestCorrelation = pearson(responseValues, restValues);
    const optionReports = LETTERS.map((letter, optionIndex) => {
      const selected = itemResponses.filter((response) => response.optionIndex === optionIndex);
      const answeredCount = itemResponses.filter((response) => response.responded).length;
      const percentage = n ? Number((selected.length / n * 100).toFixed(1)) : 0;
      const answeredPercentage = answeredCount ? Number((selected.length / answeredCount * 100).toFixed(1)) : 0;
      const restForOption = selected.map((response) => totals.get(response.participantId + "::" + response.sessionId)[q.subtest] - response.earned);
      const optionIndicator = itemResponses.map((response) => response.optionIndex === optionIndex ? 1 : 0);
      const optionRpb = pearson(optionIndicator, restValues);
      const report = {
        option: letter, canonicalOptionIndex: optionIndex,
        optionText: q.options[optionIndex], selectedCount: selected.length,
        selectedPercent: percentage,
        selectedPercentOfAnswered: answeredPercentage,
        optionRestCorrelation: optionRpb
      };
      if (q.subtest === "TKP") {
        report.assignedEditorialScore = Number(q.scores?.[optionIndex] ?? (5 - optionIndex));
        report.meanRestScoreOfChoosers = restForOption.length ? Number(mean(restForOption).toFixed(3)) : null;
      } else {
        report.isKey = optionIndex === q.keyIndex;
        report.nonFunctioningDistractor = !report.isKey && answeredCount > 0 && answeredPercentage < 5;
        report.suspectPositiveDistractorCorrelation = !report.isKey && optionRpb !== null && optionRpb > 0.1;
      }
      return report;
    });

    const report = {
      questionId, subtest: q.subtest, topic: q.topic, difficultyLabel: q.difficultyLabel,
      responseCount: n,
      answeredCount: itemResponses.filter((response) => response.responded).length,
      omittedCount: itemResponses.filter((response) => !response.responded).length,
      omissionPercent: n ? Number((itemResponses.filter((response) => !response.responded).length / n * 100).toFixed(1)) : 0,
      itemRestCorrelation,
      upperLowerDiscrimination: discrimination,
      upperGroupMean: upperMean === null ? null : Number(upperMean.toFixed(3)),
      lowerGroupMean: lowerMean === null ? null : Number(lowerMean.toFixed(3)),
      options: optionReports,
      flags: []
    };
    if (n < minSample) report.flags.push("sample_below_recommended_pilot_size");
    if (n < 30) report.flags.push("very_small_sample_do_not_interpret_item_statistics");
    if (q.subtest !== "TKP") {
      const p = mean(responseValues);
      report.proportionCorrect = Number(p.toFixed(4));
      report.empiricalDifficulty = p >= 0.8 ? "easy" : p < 0.3 ? "difficult" : "moderate";
      report.difficultyDenominator = "all administered participants, including omissions scored as 0";
      if (discrimination !== null && discrimination < 0) report.flags.push("negative_discrimination_review_key_or_item");
      else if (discrimination !== null && discrimination < 0.2) report.flags.push("weak_discrimination");
      for (const option of optionReports) {
        if (!option.isKey && option.nonFunctioningDistractor) report.flags.push("non_functioning_distractor_" + option.option);
        if (!option.isKey && option.suspectPositiveDistractorCorrelation) report.flags.push("distractor_positive_correlation_" + option.option);
      }
    } else {
      report.meanEditorialScore = Number(mean(responseValues).toFixed(3));
      report.scoreStandardDeviation = Number(standardDeviation(responseValues).toFixed(3));
      if (report.scoreStandardDeviation < 0.3) report.flags.push("low_tkp_score_variation");
      if (itemRestCorrelation !== null && itemRestCorrelation < 0.1) report.flags.push("weak_tkp_item_rest_correlation");
    }
    itemReports.push(report);
  }

  const sessions = new Set(responses.map((response) => response.participantId + "::" + response.sessionId));
  const participants = new Set(responses.map((response) => response.participantId));
  const sessionsPerParticipant = new Map();
  for (const response of responses) {
    sessionsPerParticipant.set(
      response.participantId,
      (sessionsPerParticipant.get(response.participantId) || 0) + 1
    );
  }
  const repeatedParticipants = [...sessionsPerParticipant.values()].filter((count) => count > 1).length;
  const summary = {};
  for (const subtest of ["TWK", "TIU", "TKP"]) {
    const itemList = itemReports.filter((item) => item.subtest === subtest);
    const discriminationValues = itemList
      .map((item) => item.upperLowerDiscrimination)
      .filter((value) => value !== null);
    summary[subtest] = {
      itemsWithResponses: itemList.length,
      responses: itemList.reduce((sum, item) => sum + item.responseCount, 0),
      answeredResponses: itemList.reduce((sum, item) => sum + item.answeredCount, 0),
      omissions: itemList.reduce((sum, item) => sum + item.omittedCount, 0),
      meanObjectiveProportionCorrect: subtest === "TKP" ? null : (itemList.length
        ? Number(mean(itemList.map((item) => item.proportionCorrect)).toFixed(4)) : null),
      meanTkpEditorialScore: subtest === "TKP" && itemList.length
        ? Number(mean(itemList.map((item) => item.meanEditorialScore)).toFixed(3)) : null,
      meanDiscrimination: discriminationValues.length
        ? Number(mean(discriminationValues).toFixed(4))
        : null
    };
  }

  if (!responses.length) errors.push("No valid response rows were found.");
  if (responses.length && participants.size < 30) warnings.push("Fewer than 30 unique participants are available; discrimination statistics are unstable.");
  if (repeatedParticipants > 0) warnings.push(`${repeatedParticipants} participant ID(s) have multiple sessions; treat these observations as clustered rather than independent participants.`);
  return {
    generatedAt: new Date().toISOString(),
    method: {
      objectiveDifficulty: "proportion correct; higher values indicate easier items",
      objectiveDiscrimination: "upper 27% minus lower 27% correct rate, grouped by subtest total excluding the item",
      itemRestCorrelation: "Pearson correlation between item score and same-subtest rest score",
      tkp: "descriptive distribution of editorial 1–5 scores; this does not validate the score rubric as an official key",
      optionMapping: "Compact browser indexes are converted to source A–E (0–4) before scoring; blank option_index means omitted and contributes 0 to the subtest score",
      omissionHandling: "each exported question row represents an administered item; a blank option_index is an omission, retained in the denominator and scored as 0"
    },
    sample: {
      participants: participants.size,
      participantSessions: sessions.size,
      repeatedParticipants,
      validResponses: responses.length,
      invalidRows, unknownIds, duplicateRows
    },
    summary, itemReports, warnings, errors
  };
}

function cliArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith("--")) args[argv[i].slice(2)] = argv[i + 1], i += 1;
  }
  return args;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = cliArgs(process.argv.slice(2));
  if (!args.input) {
    console.error("Usage: node scripts/analyze-pilot-responses.mjs --input data/pilot-responses.csv [--output data/pilot-analysis.json] [--min-sample 100]");
    process.exitCode = 1;
  } else {
    const root = process.cwd();
    const questions = loadQuestionBanks(root);
    const rows = parseCsv(readFileSync(resolve(root, args.input), "utf8"));
    const report = analyzePilot(questions, rows, { minSample: Number(args["min-sample"] ?? 100) });
    const output = resolve(root, args.output || "data/pilot-analysis.json");
    writeFileSync(output, JSON.stringify(report, null, 2) + "\n");
    console.log(`Analysed ${report.sample.validResponses} responses from ${report.sample.participantSessions} participant-sessions.`);
    console.log(`Item reports: ${report.itemReports.length}. Output: ${output}`);
    for (const warning of report.warnings) console.warn("WARNING: " + warning);
    for (const error of report.errors) console.error("ERROR: " + error);
    if (report.errors.length) process.exitCode = 1;
  }
}
