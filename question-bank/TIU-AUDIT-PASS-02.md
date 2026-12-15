# TIU Audit — Pass 02 (Ratio and Combined Work Rate)

**Status:** automated arithmetic verification; pending independent editorial/SME review  
**Source:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Source blob inspected:** `2c421cc91c9768713581af9b7d4cc0bd2a397133`  
**Branch:** `qa/tiu-audit-pass-01` (extends PR #46)

## Scope

Verified all TIU questions tagged `Numerik – Perbandingan` and `Numerik – Kecepatan kerja` across the 10 tryout sets.

## Results

### Ratio — 50 items

For each item, recalculated the requested group quantity using:

`total × requested ratio part ÷ sum of ratio parts`

- 50/50 question statements parsed.
- 50/50 keyed answers matched the recalculated value.
- Every item had exactly one option matching the expected answer.
- No key mismatch or multiple-correct-option issue was detected.

### Combined work rate — 40 items

For each item, recalculated combined completion time assuming both teams/operators/machines work simultaneously at constant rates on the same job:

`time = 1 ÷ (1/A + 1/B)`

- 40/40 question statements parsed.
- Rounded to two decimal places where the question requests it; integer/one-decimal answer formats were normalized numerically.
- 40/40 keyed answers matched the recalculated value.
- Every item had exactly one option matching the expected answer.
- No key mismatch or multiple-correct-option issue was detected.

## Findings / limitations

1. No arithmetic/key discrepancy was found in these 90 items.
2. The work-rate model depends on the explicit assumption in each question that both parties work together at a constant rate on the same job. The current items state this assumption.
3. This pass does not validate whether distractors are pedagogically strong, whether the difficulty labels are calibrated, or whether item wording is optimal.
4. All 90 items remain `perlu_tinjauan_SME`; automated arithmetic agreement is not SME approval.
5. No canonical question, answer key, explanation, or production payload was changed.

## Next audit steps

- Pass 03: verify syllogism, three-premise syllogism, inductive reasoning, and analytical reasoning for valid inference, uniqueness, and hidden assumptions.
- Pass 04: verify data sufficiency and data interpretation.
- Pass 05: inspect number-series and figural items, including generator/runtime behavior.

**Release decision:** keep the question bank in draft. This pass is not authorization to merge or deploy the question bank.
