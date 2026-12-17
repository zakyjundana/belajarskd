# V7 calibration dataset

## Purpose
This directory starts the calibration workflow without pretending that synthetic examples are gold-standard human judgments.

- `v7-gold-standard.seed.json` is explicitly a **synthetic smoke-test fixture**.
- Labels exercise positive near-duplicates, hard negatives sharing a numerical archetype, and unrelated pairs.
- The fixture is not copied from the canonical bank and must not be used to select the production threshold.

## Human-reviewed gold-standard protocol
Create a separate dataset version with:
- `provenance: "HUMAN_REVIEWED"`
- `reviewMetadata: { "reviewerCount": 2, "adjudicated": true, "protocolVersion": "1.0" }`
- At least two independent SME judgments per pair, followed by adjudication for disagreements.
- Pair-level source IDs and source stems, split by source-question family to reduce leakage.
- Explicit labels: 1 = same underlying question / materially redundant; 0 = distinct construct, changed numerical condition, changed logical relation, or otherwise non-duplicate.

Do not label two numerical problems as duplicates solely because they share a template. Preserve hard negatives as a dedicated stratum. Keep a held-out evaluation split that is not used to choose a threshold.

## Run
`npm run calibrate:bank`

The harness reports precision, recall, F1, false-positive rate, and false-negative rate across thresholds 0.700–0.950. It only marks threshold selection eligible when provenance is HUMAN_REVIEWED, at least two reviewers are recorded, and adjudication is complete. That metadata gate is a workflow guard, not proof that the labels are correct.
