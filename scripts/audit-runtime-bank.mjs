import { readFileSync } from "node:fs";
import vm from "node:vm";
import { pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url);
const readJson = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const readText = (path) => readFileSync(new URL(path, root), "utf8");
const LETTERS = "ABCDE".split("");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\n/g, "<br>");
}

export function loadEditorialBatch02() {
  const context = { window: {} };
  const paths = [
    "question-bank/batch-02.js",
    "question-bank/batch-02-editorial-explanations.js",
    "question-bank/batch-02-objective-option-explanations.js",
    "question-bank/batch-02-tkp-calibration.js",
    "question-bank/batch-02-tkp-calibration-rest.js"
  ];
  for (const path of paths) {
    vm.runInNewContext(readText(path), context, { filename: path });
  }
  return context.window.SKD_BATCH_02?.questions ?? [];
}

// Mirrors the application's defensive explanation-transfer rule. Notes from
// the alternative Batch 02 bank are reused only when ID, stem and all options
// match the canonical compact-bank item.
function transferNotes(oldItem, newItem, field) {
  const notes = oldItem?.[field];
  if (
    !notes ||
    newItem?.[field] ||
    oldItem.q !== newItem.q ||
    !Array.isArray(oldItem.o) ||
    !Array.isArray(newItem.o)
  ) return false;

  const used = new Set();
  const mapped = {};
  for (let index = 0; index < newItem.o.length; index += 1) {
    const oldIndex = oldItem.o.findIndex(
      (option, candidate) => !used.has(candidate) && option === newItem.o[index]
    );
    if (oldIndex < 0) return false;
    used.add(oldIndex);
    const note = notes[LETTERS[oldIndex]];
    if (typeof note === "string") mapped[LETTERS[index]] = note;
  }
  if (Object.keys(mapped).length !== 5) return false;
  newItem[field] = mapped;
  return true;
}

function expectedTkpMainExplanation(explanation) {
  return escapeHtml(String(explanation ?? "").replace(
    /(Skor\s+[1-5])\s*\([A-E]\)\s*:/gi,
    "$1:"
  ));
}

function getExpectedOptionOrder(question) {
  return LETTERS.slice().sort(
    (left, right) => Number(question.scoring[right]) - Number(question.scoring[left])
  );
}

export function auditRuntimeBank(source, compactBank, editorialQuestions = []) {
  const errors = [];
  const sourceQuestions = source.sets.flatMap((set) => set.questions);
  const sourceById = new Map(sourceQuestions.map((question) => [question.id, question]));
  const compactById = new Map();
  const sourceDistribution = { TWK: 0, TIU: 0, TKP: 0 };
  const compactDistribution = { TWK: 0, TIU: 0, TKP: 0 };
  let alignedObjectiveItems = 0;
  let alignedTkpItems = 0;
  let tkpItemsWithExplicitScores = 0;
  let tkpItemsWithCanonicalRationales = 0;
  let objectiveItemsWithCanonicalOptionExplanations = 0;
  let objectiveItemsWithRuntimeOptionExplanations = 0;
  let tkpItemsWithRuntimeScoreRationales = 0;
  let retainedAlternativeObjectiveExplanations = 0;
  let retainedAlternativeTkpRationales = 0;
  const alternativeById = new Map(editorialQuestions.map((question) => [question.id, question]));

  for (const question of sourceQuestions) {
    sourceDistribution[question.section] += 1;
  }

  for (const item of compactBank.items ?? []) {
    if (compactById.has(item.id)) errors.push(item.id + ": duplicate compact-bank ID");
    compactById.set(item.id, item);

    const sourceQuestion = sourceById.get(item.id);
    if (!sourceQuestion) {
      errors.push(item.id + ": compact record does not exist in canonical v3 source");
      continue;
    }

    const oldItem = alternativeById.get(item.id);
    const imported = { ...item };
    const objective = sourceQuestion.section !== "TKP";
    compactDistribution[sourceQuestion.section] += 1;
    if (item.q !== escapeHtml(sourceQuestion.question)) {
      errors.push(item.id + ": prompt does not match canonical source");
    }

    if (objective) {
      if (item.p !== escapeHtml(sourceQuestion.explanation)) {
        errors.push(item.id + ": main explanation does not match canonical source");
      }
      const expectedOptions = sourceQuestion.options.map((option) => escapeHtml(option.text));
      if (JSON.stringify(item.o) !== JSON.stringify(expectedOptions)) {
        errors.push(item.id + ": objective options do not match canonical source order/text");
      } else {
        alignedObjectiveItems += 1;
      }
      if (item.a !== LETTERS.indexOf(sourceQuestion.answer)) {
        errors.push(item.id + ": objective answer index does not match canonical answer key");
      }
      if (
        item.option_explanations &&
        Object.keys(item.option_explanations).sort().join("") === "ABCDE"
      ) {
        objectiveItemsWithCanonicalOptionExplanations += 1;
      }
      const transferred = oldItem
        ? transferNotes(oldItem, imported, "option_explanations")
        : false;
      if (transferred) retainedAlternativeObjectiveExplanations += 1;
      if (imported.option_explanations) objectiveItemsWithRuntimeOptionExplanations += 1;
    } else {
      if (item.p !== expectedTkpMainExplanation(sourceQuestion.explanation)) {
        errors.push(item.id + ": TKP main explanation does not match canonical source after option-label cleanup");
      }
      const order = getExpectedOptionOrder(sourceQuestion);
      const expectedOptions = order.map((key) => {
        const option = sourceQuestion.options.find((candidate) => candidate.key === key);
        return escapeHtml(option?.text);
      });
      const expectedScores = order.map((key) => Number(sourceQuestion.scoring[key]));
      if (JSON.stringify(item.o) !== JSON.stringify(expectedOptions)) {
        errors.push(item.id + ": TKP option order/text does not match canonical score order");
      } else {
        alignedTkpItems += 1;
      }
      if (JSON.stringify(item.scores) !== JSON.stringify(expectedScores)) {
        errors.push(item.id + ": explicit TKP score array is missing or misaligned");
      } else {
        tkpItemsWithExplicitScores += 1;
      }
      if (item.score_rationales) {
        const keys = Object.keys(item.score_rationales).sort().join("");
        if (keys !== "ABCDE") {
          errors.push(item.id + ": canonical TKP score rationales must contain A-E");
        } else {
          tkpItemsWithCanonicalRationales += 1;
          for (const letter of LETTERS) {
            const score = item.scores[LETTERS.indexOf(letter)];
            if (!String(item.score_rationales[letter]).startsWith("Skor " + score + " —")) {
              errors.push(item.id + ": " + letter + " score rationale is misaligned");
            }
          }
        }
      }
      if (/Skor\s+[1-5]\s*\([A-E]\)\s*:/i.test(item.p ?? "")) {
        errors.push(item.id + ": main TKP explanation still uses original source option letters");
      }
      const transferred = oldItem
        ? transferNotes(oldItem, imported, "score_rationales")
        : false;
      if (transferred) retainedAlternativeTkpRationales += 1;
      if (imported.score_rationales) tkpItemsWithRuntimeScoreRationales += 1;
    }
  }

  const objectiveCompactCount = compactBank.items.filter((item) => {
    const sourceQuestion = sourceById.get(item.id);
    return sourceQuestion && sourceQuestion.section !== "TKP";
  }).length;
  const tkpCompactCount = compactBank.items.filter((item) => {
    const sourceQuestion = sourceById.get(item.id);
    return sourceQuestion?.section === "TKP";
  }).length;
  const missingCompactIds = sourceQuestions.filter((question) =>
    !compactById.has(question.id)
  );
  const compactCategories = {};
  let topicMetadataMatches = 0;
  let difficultyMetadataMatches = 0;
  let allObjectiveExplanationsComplete = 0;
  for (const item of compactBank.items ?? []) {
    compactCategories[item.k] = (compactCategories[item.k] || 0) + 1;
    const question = sourceById.get(item.id);
    if (!question) continue;
    if (item.topic === question.topic) topicMetadataMatches += 1;
    else errors.push(item.id + ": topic metadata does not match canonical source");
    if (item.difficulty === question.difficulty) difficultyMetadataMatches += 1;
    else errors.push(item.id + ": difficulty metadata does not match canonical source");
    if (question.section !== "TKP") {
      const notes = item.option_explanations;
      if (notes && Object.keys(notes).sort().join("") === "ABCDE" &&
          LETTERS.every((letter) => String(notes[letter] || "").trim())) {
        allObjectiveExplanationsComplete += 1;
      } else {
        errors.push(item.id + ": canonical objective item must include complete A-E explanations");
      }
    }
  }

  if (missingCompactIds.length) {
    errors.push("Canonical source IDs missing from compact website bank: " + missingCompactIds.length);
  }
  if ((compactBank.items?.length ?? 0) !== sourceQuestions.length) {
    errors.push("Compact website bank item count must equal the 1,100 canonical source records");
  }

  return {
    sourceQuestionCount: sourceQuestions.length,
    sourceDistribution,
    compactQuestionCount: compactBank.items?.length ?? 0,
    compactDistribution,
    compactCategories,
    missingFromCompactCount: missingCompactIds.length,
    topicMetadataMatches,
    difficultyMetadataMatches,
    allObjectiveExplanationsComplete,
    objectiveCompactCount,
    tkpCompactCount,
    alignedObjectiveItems,
    alignedTkpItems,
    objectiveItemsWithCanonicalOptionExplanations,
    objectiveItemsWithRuntimeOptionExplanations,
    objectiveItemsWithoutRuntimeOptionExplanations: objectiveCompactCount - objectiveItemsWithRuntimeOptionExplanations,
    tkpItemsWithRuntimeScoreRationales,
    objectiveItemsWithoutCanonicalOptionExplanations:
      objectiveCompactCount - objectiveItemsWithCanonicalOptionExplanations,
    retainedAlternativeObjectiveExplanations,
    tkpItemsWithExplicitScores,
    tkpItemsWithCanonicalRationales,
    tkpItemsWithoutCanonicalRationales: tkpCompactCount - tkpItemsWithCanonicalRationales,
    retainedAlternativeTkpRationales,
    errors
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const source = readJson("data/BelajarSKD_QuestionBank_v3_draft.json");
  const compactBank = readJson("data/bank.json");
  const editorialQuestions = loadEditorialBatch02();
  const report = auditRuntimeBank(source, compactBank, editorialQuestions);
  const objectiveTotal = report.objectiveCompactCount;
  const objectiveCoverage = objectiveTotal
    ? (report.retainedAlternativeObjectiveExplanations / objectiveTotal) * 100
    : 0;
  
  console.log("Belajar SKD — Canonical Runtime Bank Audit");
  console.log("=========================================");
  console.log("Canonical source: " + report.sourceQuestionCount + " (" + Object.entries(report.sourceDistribution).map(([key, value]) => key + " " + value).join(" · ") + ")");
  console.log("Compact website bank: " + report.compactQuestionCount + " (" + Object.entries(report.compactDistribution).map(([key, value]) => key + " " + value).join(" · ") + ")");
  console.log("Website topic-category pools: " + Object.entries(report.compactCategories).map(([key, value]) => key + " " + value).join(" · "));
  console.log("Objective source-to-compact alignment: " + report.alignedObjectiveItems + "/" + objectiveTotal);
  console.log("TKP source-to-compact alignment: " + report.alignedTkpItems + "/" + report.tkpCompactCount);
  console.log("TKP explicit score arrays: " + report.tkpItemsWithExplicitScores + "/" + report.tkpCompactCount);
  console.log("Canonical TKP A-E score rationales: " + report.tkpItemsWithCanonicalRationales + "/" + report.tkpCompactCount);
  console.log("Canonical objective A-E explanations: " + report.objectiveItemsWithCanonicalOptionExplanations + "/" + objectiveTotal);
  console.log("Complete canonical objective A-E records in compact bank: " + report.allObjectiveExplanationsComplete + "/" + objectiveTotal);
  console.log("Canonical topic metadata aligned: " + report.topicMetadataMatches + "/" + report.compactQuestionCount);
  console.log("Canonical difficulty metadata aligned: " + report.difficultyMetadataMatches + "/" + report.compactQuestionCount);
  console.log("Runtime objective A-E explanations after exact-match transfer: " + report.objectiveItemsWithRuntimeOptionExplanations + "/" + objectiveTotal);
  console.log("Runtime TKP A-E score rationales: " + report.tkpItemsWithRuntimeScoreRationales + "/" + report.tkpCompactCount);
  console.log("Alternative-bank objective notes retained by exact-match import: " + report.retainedAlternativeObjectiveExplanations + "/" + objectiveTotal + " (" + objectiveCoverage.toFixed(1) + "%)");
  console.log("Alternative-bank TKP rationales retained by exact-match import: " + report.retainedAlternativeTkpRationales + "/" + report.tkpCompactCount);
  console.log("Canonical source items omitted from compact bank: " + report.missingFromCompactCount);
  console.log("Structural errors: " + report.errors.length);
  for (const error of report.errors) console.error("ERROR: " + error);
  console.log("Release blockers: " + report.tkpItemsWithoutCanonicalRationales + " canonical TKP items still lack five explicit score rationales; 59 same-text score conflicts, SME review, independent rubric review, and authenticated Preview gates remain open. The 70 fixed deret/figural items are included in generator pools while dynamic generation remains available.");
  if (report.errors.length) process.exitCode = 1;
  
}
