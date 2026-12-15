# TKP score consistency audit — Alternative Batch 02 bank

## Scope and standard

This document audits only the alternative editorial bank in `question-bank/batch-02.js` (450 explicit-score items) and the 10 legacy items in `question-bank/batch-01.js`. It does **not** audit the canonical website source `data/BelajarSKD_QuestionBank_v3_draft.json`. Use `TKP_CANONICAL_V3_SCORE_RECONCILIATION.md` and the canonical blind-review packet for website-bank decisions.

The official 2026 SKD framework defines six TKP competency domains: public service, work networking, socio-cultural relations, adaptation to information and communication technology, professionalism, and anti-radicalism. It states that a TKP answer is weighted from 1 to 5, while a blank response receives 0. The decree does not publish an answer-level scoring key for these original practice options. Therefore, the findings below are editorial calibration concerns, not claims about an official BKN score.

Reference: KepmenPANRB No. 674 Tahun 2026, Lampiran I, F.1.c and F.4.b:
https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf

## Structural findings

- Batch 02 contains 450 TKP records, each with five options and a score array containing each integer from 1 through 5 exactly once.
- The dataset has 45 topic archetypes, with 10 contextual variants per archetype.
- Each topic's 10 records repeat the same five option texts and the same option-to-score mapping; only the scenario setting/context is varied.
- Across the 2,250 option-score assignments, each score appears exactly 450 times (20%). The mean of each five-option set is therefore 15 points, or 3 points per option.
- The repeated option text is internally consistent: no identical option phrase receives different weights elsewhere in the 450-item bank.
- Batch 01 contains 10 legacy TKP questions with individual A–E score rationales. The rationale labels align with the documented descending 5-to-1 option order.

The balanced score distribution is structurally valid, but does not prove that each option has been calibrated according to the quality of the behavior it describes. Because each option set is repeated 10 times, a disputed score can affect 10 contextual variants at once.

## Candidate review flags

The attached `tkp-score-review.json` now records all 45 TKP archetypes: 19 high-priority and 26 medium-priority. Each archetype has 10 contextual variants, so all 450 TKP records are covered by the internal editorial calibration.

The original flags identified cases where an option with score 4 appeared to normalize or reward conduct that may conflict with the intended competency. favoritism, unsupported exceptions, mishandling personal data, undocumented corrections, ignoring risk controls, coercive decisions, unsafe workarounds, deliberate data selection, or overpromising.

All 45 patterns (19 high-priority and 26 medium-priority) have now been calibrated across all 10 contextual variants each. Scores and A–E explanations are aligned as a complete five-option ladder for 450 questions, with 2,250 option explanations in total. The revised weights are internal editorial judgments, not official BKN per-option keys. The remaining 18 patterns and their rationales are documented in `TKP_SCORE_CALIBRATION_REST_18.md`.

## Decision and safeguards

- The Batch 02 TKP score mappings and some incomplete option phrasings were revised through sidecar-based editorial calibration. These changes are recorded in `batch-02-tkp-calibration.js` and `batch-02-tkp-calibration-rest.js`.
- No question is marked as expert-validated or final.
- The CI audit checks score permutations, topic variant consistency, duplicate-option score consistency, legacy rationale ordering, all 450 calibrated items and the review manifest showing all 45 archetypes covered.
- Score changes are applied through an editorial sidecar that verifies original option text; each score change must update the explanation text and be recorded separately from prompt edits.

## Recommended next pass

Obtain independent subject-matter review of the 45 editorial score ladders and inspect psychometric quality, option plausibility and difficulty. The 45 patterns are internally calibrated, but ambiguous items should remain open and the bank must not be described as officially validated or final.
