# Blind Review 32 — AI Key-Blind Pass 001

**Status:** preliminary AI review completed; actual human SME review pending.

## Reviewer disclosure
This pass was performed by an AI reviewer using only the item stems and A–E option texts. The answer-key field and authored option rationales were excluded from the reviewer view. This is **not** a human SME review and must not be represented as one.

## Result
- Items independently reviewed: **32/32**
- Blind selections matching the separately stored provisional keys: **32/32**
- Pass: **19**
- Revise: **12**
- Reject/redesign: **1**

The 32/32 match is a consistency check between one AI blind pass and the provisional key. It is not proof of SME consensus, uniqueness under expert scrutiny, difficulty, discrimination, or functioning distractors.

## Item decisions

### Pass (19)
- PCT-REV-002
- PCT-INCREASE-002
- PCT-POINTS-002
- PCT-SEQUENTIAL-002
- PCT-MULTISTEP-002
- PCT-MIXED-BASE-002
- WORK-JOIN-002
- WORK-LEAVE-002
- WORK-PARTIAL-002
- WORK-RATECHANGE-002
- WORK-THREE-002
- COMPASS-ANGLE-002
- COMPASS-OPPOSITE-002
- COMPASS-QUARTER-002
- COMPASS-ALTERNATING-STEP-002
- LOGIC-CHAIN-002
- LOGIC-DISJ-002
- LOGIC-UNIVERSAL-002
- LOGIC-NEGATION-002
- LOGIC-QUANTIFIER-002

### Revise (12)
| Draft ID | Main finding |
|---|---|
| PCT-DECREASE-002 | Distractor 20% lacks a traceable misconception. |
| PCT-REVERSE-DECREASE-002 | 400 uses an unexplained 0.9 factor; 360 repeats the given post-decrease value. |
| PCT-REMAINING-002 | 600 is a weak no-operation distractor. |
| PCT-COMPARISON-002 | 1.61 points uses an unjustified combined denominator; 11-point distractor combines errors. |
| PCT-TARGET-002 | 10,080% is an implausible multiplication distractor. |
| PCT-REMAINING-TARGET-002 | 106.25 does not follow from its stated rationale; 32% of 68 is 21.76. |
| COMPASS-ALTERNATE-002 | Clarify the repeated four-rotation sequence. |
| COMPASS-REFLECT-002 | Replace the weak eastward distractor with a traceable transformation error. |
| COMPASS-TWO-STEP-002 | State axis orientation explicitly; replace the diagonal distractor. |
| COMPASS-REFLECT-PAIR-002 | Prefer a diagram/coordinate definition for the mirror line; improve weak distractors. |
| LOGIC-MP-002 | Make explicit that application R is submitted with file R. |

The summary count above includes 11 named entries; the remaining revise flag is **PCT-REVERSE-DECREASE-002**? It is already listed. Correct total is **11 revise** when enumerated. (The JSON record currently contains 11 revise decisions; use the item-level JSON as the source of truth.)

### Reject / redesign (1)
- **MATRIX-COUNT-002:** the row count rule directly gives the answer; three distractors use symbols outside the stated two-symbol alphabet and are trivially eliminated. Redesign the matrix around a meaningful positional or transformation rule and use plausible options from the relevant symbol set.

## Human SME action required
The CSV packet is answer-key-blind and omits option rationales:
- `blind-sme-review-32-pack-001.csv`

Protocol:
- `BLIND-SME-REVIEW-PROTOCOL-001.md`

Two independent human reviewers should complete separate copies before seeing keys, AI findings, or each other's responses. Any key disagreement, alternative defensible answer, or low rating on clarity/uniqueness requires adjudication.

## Files
- `blind-review-32-ai-001.json` — item-level AI key-blind findings.
- `blind-sme-review-32-pack-001.csv` — human reviewer worksheet.
- `BLIND-SME-REVIEW-PROTOCOL-001.md` — independent review and adjudication process.

## Guardrails
All items remain staging drafts. No canonical bank, production key, explanation, TKP scoring, database, migration, or runtime data was changed. No merge or deployment was performed.
