import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { evaluateCalibration } from "../scripts/calibrate-bank.mjs";

const fixture = JSON.parse(readFileSync(new URL("../data/calibration/v7-gold-standard.seed.json", import.meta.url), "utf8"));

test("synthetic calibration fixture reports metrics without selecting a threshold", () => {
  const report = evaluateCalibration(fixture);
  assert.equal(report.pairCount, 18);
  assert.equal(report.positiveCount, 6);
  assert.equal(report.negativeCount, 12);
  assert.equal(report.thresholdResults.length, 11);
  assert.equal(report.thresholdSelectionAllowed, false);
  assert.equal(report.status, "SMOKE_TEST_ONLY_NO_THRESHOLD_SELECTION");
  assert.ok(report.thresholdResults.every((row) => row.tp + row.fp + row.tn + row.fn === 18));
});

test("calibration rejects duplicate IDs and invalid labels", () => {
  assert.throws(() => evaluateCalibration({ ...fixture, pairs: [fixture.pairs[0], fixture.pairs[0]] }), /unique/);
  assert.throws(() => evaluateCalibration({ ...fixture, pairs: [{ ...fixture.pairs[0], label: 2 }] }), /binary label/);
});

test("synthetic provenance can never authorize threshold selection", () => {
  const report = evaluateCalibration({ ...fixture, reviewMetadata: { reviewerCount: 5, adjudicated: true } });
  assert.equal(report.thresholdSelectionAllowed, false);
});
