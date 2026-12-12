import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { loadEditorialBatch02 } from "./audit-runtime-bank.mjs";

const root = new URL("../", import.meta.url);
const normalize = (value) => String(value ?? "")
  .normalize("NFKC")
  .toLocaleLowerCase("id-ID")
  .replace(/[’‘\`]/g, "'")
  .replace(/\s+/g, " ")
  .trim();

export function auditCanonicalTkp(sourceQuestions, alternativeQuestions = []) {
  const errors = [];
  const questions = sourceQuestions.filter((question) => question.section === "TKP");
  const alternativeById = new Map(alternativeQuestions.map((question) => [question.id, question]));
  const scoreDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const matchedOptions = [];
  let completeFiveLevelBreakdowns = 0;
  let invalidScoreMaps = 0;
  let exactNormalizedStems = 0;

  for (const question of questions) {
    const id = String(question.id || "(missing ID)");
    const options = Array.isArray(question.options) ? question.options : [];
    const scoring = question.scoring || {};
    if (options.length !== 5) {
      errors.push(id + ": expected five canonical options");
      continue;
    }
    const scores = ["A","B","C","D","E"].map((key) => Number(scoring[key]));
    if (scores.slice().sort((a,b)=>a-b).join(",") !== "1,2,3,4,5") {
      invalidScoreMaps += 1;
      errors.push(id + ": scoring must assign each value 1–5 exactly once");
      continue;
    }
    for (const score of scores) scoreDistribution[score] += 1;

    const breakdowns = [...String(question.explanation || "").matchAll(/Skor\s+([1-5])\s*\(([A-E])\)\s*:/g)];
    if (breakdowns.length === 5) {
      const map = new Map(breakdowns.map((match) => [match[2], Number(match[1])]));
      if (["A","B","C","D","E"].every((key) => map.get(key) === Number(scoring[key]))) {
        completeFiveLevelBreakdowns += 1;
      }
    }

    const alternative = alternativeById.get(id);
    if (!alternative || !Array.isArray(alternative.o)) continue;
    if (normalize(question.question) === normalize(alternative.q)) exactNormalizedStems += 1;
    for (const option of options) {
      const alternativeIndex = alternative.o.findIndex(
        (text) => normalize(text) === normalize(option.text)
      );
      if (alternativeIndex < 0) continue;
      const alternativeScore = Number(alternative.scores?.[alternativeIndex]);
      if (!Number.isInteger(alternativeScore) || alternativeScore < 1 || alternativeScore > 5) continue;
      const canonicalScore = Number(scoring[option.key]);
      matchedOptions.push({
        id,
        optionKey: option.key,
        optionText: option.text,
        canonicalScore,
        alternativeScore,
        agrees: canonicalScore === alternativeScore
      });
    }
  }

  const disagreements = matchedOptions.filter((item) => !item.agrees);
  const bySet = {};
  for (const item of matchedOptions) {
    const set = item.id.match(/SET\d+/)?.[0] || "unknown";
    if (!bySet[set]) bySet[set] = { matched: 0, agreed: 0, disagreed: 0 };
    bySet[set].matched += 1;
    if (item.agrees) bySet[set].agreed += 1;
    else bySet[set].disagreed += 1;
  }

  if (questions.length !== 450) errors.push("Expected 450 canonical TKP questions, found " + questions.length);
  if (invalidScoreMaps) errors.push(invalidScoreMaps + " canonical TKP questions have invalid score maps");
  if (Object.values(scoreDistribution).some((count) => count !== 450)) {
    errors.push("Expected exactly 450 occurrences of every score 1–5 across canonical TKP options");
  }

  return {
    questionCount: questions.length,
    scoreDistribution,
    completeFiveLevelBreakdowns,
    missingFiveLevelBreakdowns: questions.length - completeFiveLevelBreakdowns,
    normalizedStemMatchesWithAlternative: exactNormalizedStems,
    matchedOptionTextsWithAlternative: matchedOptions.length,
    scoreAgreementsOnMatchedTexts: matchedOptions.length - disagreements.length,
    scoreDisagreementsOnMatchedTexts: disagreements.length,
    agreementPercent: matchedOptions.length
      ? Number(((matchedOptions.length - disagreements.length) / matchedOptions.length * 100).toFixed(1))
      : 0,
    disagreementBySet: bySet,
    disagreements,
    errors
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const source = JSON.parse(readFileSync(new URL("../data/BelajarSKD_QuestionBank_v3_draft.json", import.meta.url), "utf8"));
  const sourceQuestions = source.sets.flatMap((set) => set.questions);
  const alternativeQuestions = loadEditorialBatch02();
  const report = auditCanonicalTkp(sourceQuestions, alternativeQuestions);

  console.log("Belajar SKD — Canonical v3 TKP Score Audit");
  console.log("========================================");
  console.log("Canonical TKP questions: " + report.questionCount);
  console.log("Score distribution: " + Object.entries(report.scoreDistribution).map(([score,count]) => score + "=" + count).join(" · "));
  console.log("Items with five-level source explanations: " + report.completeFiveLevelBreakdowns + "/" + report.questionCount);
  console.log("Items without five-level source explanations: " + report.missingFiveLevelBreakdowns);
  console.log("Normalized stem matches with alternative bank: " + report.normalizedStemMatchesWithAlternative);
  console.log("Exact normalized option texts compared: " + report.matchedOptionTextsWithAlternative);
  console.log("Score agreements on matched option text: " + report.scoreAgreementsOnMatchedTexts);
  console.log("Score disagreements on matched option text: " + report.scoreDisagreementsOnMatchedTexts);
  console.log("Agreement rate on matched options: " + report.agreementPercent + "%");
  for (const [set, counts] of Object.entries(report.disagreementBySet)) {
    console.log(set + ": " + counts.disagreed + " disagreements / " + counts.matched + " matching option texts");
  }
  for (const error of report.errors) console.error("ERROR: " + error);
  console.log("Comparison with the alternative bank is diagnostic only; neither score map is an official per-option key.");
  if (report.errors.length) process.exitCode = 1;
}
