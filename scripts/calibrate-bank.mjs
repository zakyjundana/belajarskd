#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { lexicalSimilarity } from "./validate-bank.mjs";

const DEFAULT_THRESHOLDS = Array.from({ length: 11 }, (_, index) => Number((0.70 + index * 0.025).toFixed(3)));

export function evaluateCalibration(dataset, thresholds = DEFAULT_THRESHOLDS) {
  if (dataset?.schemaVersion !== 1 || !Array.isArray(dataset.pairs) || !dataset.pairs.length) {
    throw new Error("Calibration dataset must use schemaVersion 1 and contain pairs.");
  }
  if (dataset.provenance !== "SYNTHETIC_FIXTURE" && dataset.provenance !== "HUMAN_REVIEWED") {
    throw new Error("Dataset provenance must be SYNTHETIC_FIXTURE or HUMAN_REVIEWED.");
  }
  const ids = new Set();
  for (const pair of dataset.pairs) {
    if (!pair.id || ids.has(pair.id)) throw new Error("Pair IDs must be present and unique.");
    ids.add(pair.id);
    if (![0, 1].includes(pair.label) || !pair.left?.trim() || !pair.right?.trim()) {
      throw new Error("Each pair requires non-empty stems and binary label 0 or 1: " + pair.id);
    }
  }
  const scored = dataset.pairs.map((pair) => ({ ...pair, similarity: lexicalSimilarity(pair.left, pair.right) }));
  const rows = thresholds.map((threshold) => {
    if (!(threshold > 0 && threshold <= 1)) throw new RangeError("Thresholds must be in (0, 1].");
    let tp=0,fp=0,tn=0,fn=0;
    for (const pair of scored) {
      const predicted = pair.similarity >= threshold ? 1 : 0;
      if (predicted && pair.label) tp++;
      else if (predicted && !pair.label) fp++;
      else if (!predicted && !pair.label) tn++;
      else fn++;
    }
    const precision = tp + fp ? tp / (tp + fp) : 0;
    const recall = tp + fn ? tp / (tp + fn) : 0;
    const f1 = precision + recall ? 2 * precision * recall / (precision + recall) : 0;
    return { threshold, tp, fp, tn, fn, precision, recall, f1,
      falsePositiveRate: fp + tn ? fp / (fp + tn) : 0,
      falseNegativeRate: fn + tp ? fn / (fn + tp) : 0 };
  });
  const groups = [...new Set(dataset.pairs.map((pair) => pair.group ?? "unspecified"))].map((group) => ({
    group, count: dataset.pairs.filter((pair) => (pair.group ?? "unspecified") === group).length
  }));
  return {
    datasetId: dataset.datasetId ?? "unnamed",
    provenance: dataset.provenance,
    status: dataset.provenance === "SYNTHETIC_FIXTURE" ? "SMOKE_TEST_ONLY_NO_THRESHOLD_SELECTION" : "HUMAN_REVIEWED_CALIBRATION_CANDIDATE",
    pairCount: scored.length, positiveCount: scored.filter((pair) => pair.label === 1).length,
    negativeCount: scored.filter((pair) => pair.label === 0).length, groups,
    thresholdResults: rows,
    bestF1: rows.reduce((best, row) => row.f1 > best.f1 ? row : best, rows[0]),
    thresholdSelectionAllowed: dataset.provenance === "HUMAN_REVIEWED" && dataset.reviewMetadata?.reviewerCount >= 2
      && dataset.reviewMetadata?.adjudicated === true
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = process.argv[2] ?? "data/calibration/v7-gold-standard.seed.json";
  const report = evaluateCalibration(JSON.parse(readFileSync(path, "utf8")));
  console.log(JSON.stringify(report, null, 2));
}
