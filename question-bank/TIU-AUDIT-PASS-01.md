# TIU Audit — Pass 01 (Structural + Percentage Arithmetic)

**Status:** preliminary automated/editorial screening; not SME sign-off  
**Source:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Source blob inspected:** `2c421cc91c9768713581af9b7d4cc0bd2a397133`  
**Branch:** `qa/tiu-audit-pass-01`

## Scope

This pass inspected all TIU records in the canonical 1,100-item master. It is deliberately limited to structural integrity and the percentage-arithmetic family. It does not claim a complete verification of all TIU answer keys, verbal reasoning, number series, data interpretation, figural generators, or SME quality.

## Inventory

- TIU records: **350**
- Topic groups: number series 30; percentage 60; comparison 50; work-rate/speed 40; syllogism 50; inductive reasoning 10; data sufficiency 10; three-premise syllogism 10; analytical reasoning 10; data interpretation 40; figural 40.
- Every TIU item has a non-empty question and explanation.
- Every TIU item has exactly five options with unique A–E keys.
- No duplicate TIU IDs were found in this pass.
- All 350 have `review_status: perlu_tinjauan_SME`; none is represented as SME-approved.
- Difficulty metadata: 260 Sedang, 50 Sulit, 40 Belum dikalibrasi.

## Percentage arithmetic check

All **60** percentage questions were checked against their keyed option.

- 55 items had an explicit percentage multiplication expression in the explanation; the computed result matched the keyed option in all 55.
- 5 items ask for the complement (percentage already complete) and use a different explanation pattern; their stated calculation and keyed option were manually cross-checked. All 5 matched.
- **No answer-key mismatch was detected** in this limited 60-item percentage check.

## Findings / limitations

1. This is a structural and arithmetic screen, not a full pedagogical audit. Passing these checks does not establish that distractors are uniquely wrong, wording is unambiguous, difficulty is calibrated, or the question measures the intended competency.
2. All 350 TIU questions remain pending independent human/SME review.
3. The 40 figural questions and 30 number-series questions require visual/pattern-specific review; a text-only arithmetic check cannot validate them.
4. The remaining 260 non-percentage TIU items still need dedicated checks: comparison, work-rate/speed, syllogism, induction, data sufficiency, analytical reasoning, and data interpretation.
5. No question content, key, explanation, or production payload was changed in this pass.

## Next audit steps

- Pass 02: verify numerical comparison and work-rate/speed items with independent calculations.
- Pass 03: blind-check syllogism, three-premise syllogism, induction, and analytical reasoning for validity and uniqueness.
- Pass 04: verify data sufficiency and data interpretation calculations, tables, units, and assumptions.
- Pass 05: review number-series and figural patterns, including generator/runtime rendering.
- Then run a full item-level editorial review and independent SME sign-off before release.

**Release decision:** keep the question bank in draft. Do not merge/deploy this audit as approval for public release.
