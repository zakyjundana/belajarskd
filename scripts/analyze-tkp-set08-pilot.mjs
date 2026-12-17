import { pilotSourceIndex } from "./pilot-option-index.mjs";
import { auditRuntimeBank } from "./audit-runtime-bank.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const LETTERS = ["A", "B", "C", "D", "E"];
const SET08_PREFIX = "SKD26-SET08-TKP-";
const BANK_VERSION = "3.0.0-draft";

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

function mean(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}
function sampleSd(values) {
  if (values.length < 2) return 0;
  const average = mean(values);
  return Math.sqrt(values.reduce((sum, value) => sum + (value - average) ** 2, 0) / (values.length - 1));
}
function pearson(xs, ys) {
  if (xs.length !== ys.length || xs.length < 3) return null;
  const mx = mean(xs), my = mean(ys);
  let numerator = 0, dx = 0, dy = 0;
  for (let i = 0; i < xs.length; i += 1) {
    const a = xs[i] - mx, b = ys[i] - my;
    numerator += a * b; dx += a * a; dy += b * b;
  }
  const denominator = Math.sqrt(dx * dy);
  return denominator ? Number((numerator / denominator).toFixed(4)) : null;
}
function round(value, digits = 3) {
  return value === null ? null : Number(value.toFixed(digits));
}

export function loadSet08Registry(root = process.cwd()) {
  const canonical = JSON.parse(readFileSync(resolve(root, "data/BelajarSKD_QuestionBank_v3_draft.json"), "utf8"));
  const runtime = JSON.parse(readFileSync(resolve(root, "data/bank.json"), "utf8"));
  if (runtime.version !== BANK_VERSION) throw new Error("Unexpected runtime bank version: " + runtime.version);
  const canonicalItems = canonical.sets.flatMap((set) => set.questions).filter((item) => item.id.startsWith(SET08_PREFIX));
  const runtimeItems = runtime.items.filter((item) => item.id.startsWith(SET08_PREFIX));
  if (canonicalItems.length !== 45 || runtimeItems.length !== 45) {
    throw new Error("Expected exactly 45 canonical and runtime Set 08 TKP items");
  }
  const runtimeById = new Map(runtimeItems.map((item) => [item.id, item]));
  if (runtimeById.size !== 45) throw new Error("Duplicate Set 08 runtime question IDs");
  const { errors } = auditRuntimeBank({ sets: [{ questions: canonicalItems }] }, { items: runtimeItems });
  if (errors.length) throw new Error("Canonical/runtime mismatch: " + errors.join(", "));
  const registry = new Map();
  for (const source of canonicalItems) {
    const item = runtimeById.get(source.id);
    if (!item) throw new Error("Runtime bank missing " + source.id);
    // The report uses canonical A-E even when the CSV uses compact score order.
    const scores = LETTERS.map(key => source.scoring[key]);
    if (item.tkp !== 1 || registry.has(source.id) || source.scoring[source.answer] !== 5 ||
        !LETTERS.every((key, index) => source.options[index]?.key === key && scores.includes(index + 1))) {
      throw new Error("Invalid canonical mapping for " + source.id);
    }
    const scoreRationales = {};
    const pattern = /Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*([\s\S]*?)(?=Skor\s+[1-5]\s*\([A-E]\)\s*:|$)/gi;
    for (const [, digit, letter, text] of source.explanation.matchAll(pattern)) {
      const key = letter.toUpperCase();
      const index = item.scores.indexOf(Number(digit));
      const body = text.replace(/^[ ;\n\t]+|[ ;\n\t]+$/g, "");
      const note = "Skor " + digit + " — " + body;
      if (!body || scoreRationales[key] || source.scoring[key] !== Number(digit) ||
          item.score_rationales?.[LETTERS[index]] !== note) {
        throw new Error("Score rationale mismatch for " + source.id + " " + key);
      }
      scoreRationales[key] = note;
    }
    if (Object.keys(scoreRationales).length !== 5) throw new Error("Missing rationales for " + source.id);
    registry.set(source.id, {
      id: source.id, subtest: "TKP", topic: source.topic, difficultyLabel: source.difficulty,
      options: source.options.map(option => option.text), scores, scoreRationales,
      compactToSource: item.scores.map(score => scores.indexOf(score))
    });
  }
  return registry;
}

export function analyzeSet08Pilot(registry, rawRows, options = {}) {
  const minSample = Number(options.minSample ?? 100);
  const rows = Array.isArray(rawRows) ? rawRows : [];
  const errors = [], warnings = [];
  const responses = new Map();
  let invalidRows = 0, unknownIds = 0, duplicateRows = 0, versionMismatches = 0;
  const required = ["participant_id", "session_id", "question_id", "option_index"];
  for (const row of rows) {
    if (required.some((field) => !(field in row))) { invalidRows += 1; continue; }
    const participantId = String(row.participant_id || "").trim();
    const sessionId = String(row.session_id || "").trim();
    const questionId = String(row.question_id || "").trim();
    const rawIndex = String(row.option_index ?? "").trim();
    let optionIndex = rawIndex === "" ? null : Number(rawIndex);
    if (!participantId || !sessionId || !questionId ||
        (optionIndex !== null && (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex > 4))) {
      invalidRows += 1; continue;
    }
    if (row.bank_version && row.bank_version !== BANK_VERSION) { versionMismatches += 1; continue; }
    const question = registry.get(questionId);
    if (!question) { unknownIds += 1; continue; }
    optionIndex = pilotSourceIndex(row, question, optionIndex);
    const key = participantId + "::" + sessionId + "::" + questionId;
    if (responses.has(key)) { duplicateRows += 1; continue; }
    responses.set(key, {
      participantId, sessionId, questionId, optionIndex,
      responded: optionIndex !== null,
      earned: optionIndex === null ? 0 : Number(question.scores[optionIndex]),
      question
    });
  }
  if (invalidRows) errors.push("Malformed response rows: " + invalidRows);
  if (duplicateRows) errors.push("Duplicate participant/session/question rows: " + duplicateRows);
  if (unknownIds) errors.push("Unknown or non-Set-08 question IDs: " + unknownIds);
  if (versionMismatches) errors.push("Rows with bank_version other than " + BANK_VERSION + ": " + versionMismatches);
  if (rows.length && responses.size === 0) errors.push("No valid response rows remain");

  const valid = [...responses.values()];
  const sessions = new Map();
  for (const response of valid) {
    const key = response.participantId + "::" + response.sessionId;
    if (!sessions.has(key)) sessions.set(key, { participantId: response.participantId, sessionId: response.sessionId, total: 0, items: new Map() });
    const session = sessions.get(key);
    session.total += response.earned;
    session.items.set(response.questionId, response);
  }
  const participantSessions = new Map();
  for (const session of sessions.values()) {
    participantSessions.set(session.participantId, (participantSessions.get(session.participantId) || 0) + 1);
  }
  const repeatedParticipants = [...participantSessions.values()].filter((count) => count > 1).length;
  if (repeatedParticipants) errors.push("Participants with more than one session: " + repeatedParticipants + "; select one pre-specified attempt per participant before calibration.");
  const participantCount = participantSessions.size;
  const itemReports = [];
  for (const question of registry.values()) {
    const itemRows = [];
    for (const session of sessions.values()) {
      const response = session.items.get(question.id);
      if (response) itemRows.push({ ...response, rest: session.total - response.earned });
    }
    const n = itemRows.length;
    const answered = itemRows.filter((row) => row.responded);
    const scoresAll = itemRows.map((row) => row.earned);
    const scoresAnswered = answered.map((row) => row.earned);
    const restScores = itemRows.map((row) => row.rest);
    const itemRest = pearson(scoresAll, restScores);
    const sorted = itemRows.map((row, index) => index).sort((a, b) => restScores[b] - restScores[a]);
    const groupSize = Math.max(1, Math.floor(n * 0.27));
    const upper = sorted.slice(0, groupSize).map((index) => scoresAll[index]);
    const lower = sorted.slice(Math.max(0, n - groupSize)).map((index) => scoresAll[index]);
    const optionReports = LETTERS.map((letter, optionIndex) => {
      const selected = answered.filter((row) => row.optionIndex === optionIndex);
      const optionRest = selected.map((row) => row.rest);
      return {
        option: letter, canonicalOptionIndex: optionIndex,
        optionText: question.options[optionIndex],
        assignedEditorialScore: question.scores[optionIndex],
        selectedCount: selected.length,
        selectedPercentOfAll: n ? round(selected.length / n * 100, 1) : 0,
        selectedPercentOfAnswered: answered.length ? round(selected.length / answered.length * 100, 1) : 0,
        meanRestScoreOfChoosers: round(mean(optionRest))
      };
    });
    const report = {
      questionId: question.id, topic: question.topic, difficultyLabel: question.difficultyLabel,
      responseCount: n, answeredCount: answered.length, omittedCount: n - answered.length,
      omissionPercent: n ? round((n - answered.length) / n * 100, 1) : 0,
      meanScoreIncludingOmissions: round(mean(scoresAll)),
      meanScoreAmongAnswered: round(mean(scoresAnswered)),
      scoreStandardDeviation: round(sampleSd(scoresAll)),
      itemRestCorrelation: itemRest,
      upperLowerDiscrimination: n >= 8 ? round(mean(upper) - mean(lower), 4) : null,
      upperGroupMean: round(mean(upper)), lowerGroupMean: round(mean(lower)),
      options: optionReports, flags: []
    };
    if (n < 30) report.flags.push("very_small_sample_descriptive_only");
    else if (n < minSample) report.flags.push("exploratory_sample_below_recommended_target");
    if (n >= 30 && itemRest !== null && itemRest < 0.1) report.flags.push("weak_tkp_item_rest_correlation");
    if (n >= 30 && report.upperLowerDiscrimination !== null && report.upperLowerDiscrimination < 0) {
      report.flags.push("negative_upper_lower_discrimination");
    }
    if (n >= 30 && report.scoreStandardDeviation < 0.3) report.flags.push("low_score_variation");
    if (answered.length && optionReports.some((option) => option.selectedPercentOfAnswered < 2)) {
      report.flags.push("rarely_selected_option");
    }
    itemReports.push(report);
  }
  const completeSessions = [...sessions.values()].filter((session) => session.items.size === registry.size).length;
  const summary = {
    bankVersion: BANK_VERSION, questionCount: registry.size,
    participantCount, sessionCount: sessions.size, completeSessions,
    responseRowsAccepted: valid.length, minSample,
    interpretation: participantCount < 30 ? "descriptive_only_do_not_interpret_item_statistics"
      : participantCount < minSample ? "exploratory_unstable" : "pilot_target_reached_not_proof_of_validity",
    warnings
  };
  if (participantCount < minSample) warnings.push("Participant count is below the recommended pilot target; interpret item statistics cautiously.");
  if (completeSessions !== sessions.size) warnings.push("Some sessions do not contain all 45 Set 08 rows; response counts vary by item.");
  return { summary, items: itemReports, errors, warnings };
}

if (process.argv[1] && process.argv[1].endsWith("analyze-tkp-set08-pilot.mjs")) {
  const inputPath = process.argv[2];
  const outputPath = process.argv[3];
  if (!inputPath) {
    console.error("Usage: node scripts/analyze-tkp-set08-pilot.mjs <deidentified-responses.csv> [report.json]");
    process.exitCode = 2;
  } else {
    try {
      const registry = loadSet08Registry(process.cwd());
      const rows = parseCsv(readFileSync(resolve(inputPath), "utf8"));
      const report = analyzeSet08Pilot(registry, rows);
      if (outputPath) writeFileSync(resolve(outputPath), JSON.stringify(report, null, 2) + "\n");
      console.log(JSON.stringify(report, null, 2));
      if (report.errors.length) process.exitCode = 1;
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
