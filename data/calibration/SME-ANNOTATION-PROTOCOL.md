# SME Annotation Pack V7 — Pack 001

## Provenance and scope
This pack contains 44 **unlabeled candidate pairs** drawn from the canonical `data/bank.json` on branch `feat/question-bank-validator-v7` (1,100 source items; source blob SHA: `0bf3d0ac8f60b5f497a0b86f97997ab76c26ef38`). It does not copy the synthetic seed fixture. The pack is not a gold-standard dataset until independent human labels and adjudication are completed.

Question stems are reproduced from the canonical bank. Answer keys, options, and explanations are intentionally omitted during first-pass annotation to reduce anchoring.

## Refresh on #54 (2026-12-17)
Six stems changed in pairs 018, 024, 025 and 031. Similarity uses the displayed stems with normalized line breaks. Retain the original strata only as sampling history. Re-sample before estimating performance by stratum. Earlier AI reports and 32-pair exports describe previous revisions. Use the current 44-row blind CSV for a fresh review. Do not transfer judgments across revisions.

## Refresh on #61 (R4, 2026-12-17)
Both stems in SME-V7-030 changed. Set 10 now tests an affirmative inference about locations and an exclusion inference about buildings. The JSON and both CSV files use the updated stems. Reassess this pair from scratch. The other 43 pairs are unchanged. The machine similarity score is for retrieval only. Keep AI triage separate from human annotations.

## Original strata
- NUMERICAL_HARD_NEGATIVE: 12
- FIGURAL_HARD_NEGATIVE: 8
- POTENTIAL_NEAR_DUPLICATE: 12
- LOW_SIMILARITY_CONTROL: 12

- `POTENTIAL_NEAR_DUPLICATE`: lexical retrieval candidates; not pre-labeled duplicates.
- `NUMERICAL_HARD_NEGATIVE`: same numerical topic/archetype with changed values; reviewers decide whether the change materially changes the task.
- `FIGURAL_HARD_NEGATIVE`: shared symbol vocabulary/instruction pattern; compare the actual matrix/sequence rule.
- `LOW_SIMILARITY_CONTROL`: low lexical-overlap controls; still check semantic overlap.

## Files for review
- `sme-annotation-pack-001-blind.csv`: first-pass sheet. It deliberately omits machine similarity, retrieval stratum, and candidate rationale to reduce anchoring.
- `sme-annotation-pack-001.json` and `sme-annotation-pack-001.csv`: source-linked master with retrieval metadata; keep these with the data steward, not in the blind reviewer handoff.
- `sme-adjudication-sheet-001.csv`: records both independent judgments and the adjudicator's final decision after both reviews are locked.

## Reviewer protocol
1. Two SMEs annotate independently; do not discuss cases before submitting initial labels.
2. First pass should hide `machine_similarity` and candidate rationale if the review platform allows it. Source stems and IDs remain visible.
3. Allowed labels:
   - `DUPLICATE_OR_MATERIALLY_REDUNDANT`
   - `RELATED_BUT_DISTINCT`
   - `NOT_DUPLICATE`
   - `UNCERTAIN`
4. Record a concise rationale tied to the construct, solution path, constraints, and whether changed values/rules materially alter the task.
5. Preserve reviewer confidence and timestamp. Never overwrite an initial judgment.

## Adjudication
Adjudication is required for any disagreement, any `UNCERTAIN`, or low-confidence judgments. An adjudicator records final label, reason, identity, and decision date. Do not resolve disagreement by averaging labels.

## Gold-standard eligibility
This pack is candidate material only. It becomes eligible for a calibration dataset only after:
- both independent labels are complete;
- all disagreements/uncertain cases are adjudicated;
- source IDs and stems are unchanged from the cited source revision;
- the dataset is split by question family/set into calibration and held-out evaluation partitions;
- a reviewer lead approves the label policy and sample coverage.

Machine similarity is a retrieval score, not a label. Stratum membership is not a label. No production threshold is recommended by this pack.

---
# SME Annotation Form — V7

**Pair ID:**
**Reviewer ID:**
**Date:**

## Independent decision
- [ ] DUPLICATE_OR_MATERIALLY_REDUNDANT
- [ ] RELATED_BUT_DISTINCT
- [ ] NOT_DUPLICATE
- [ ] UNCERTAIN

**Confidence:** High / Medium / Low

**Rationale (required):**
- Same/different construct:
- Same/different reasoning or solution path:
- Material effect of changed values, conditions, symbols, or constraints:
- Why the decision follows:

## Adjudication (complete only when required)
**Adjudicator ID:**
**Final label:**
**Reason for resolving disagreement:**
**Decision date:**
