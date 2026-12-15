# TIU Audit — Pass 03 (Syllogism, Induction & Analytical Reasoning)

**Status:** logic-screening and editorial review; pending independent SME review  
**Source:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Source blob inspected:** `2c421cc91c9768713581af9b7d4cc0bd2a397133`  
**Branch:** `qa/tiu-audit-pass-01` (extends PR #46)

## Scope and inventory

Reviewed 80 TIU items:
- Verbal syllogism: 50
- Three-premise syllogism: 10
- Inductive reasoning: 10
- Analytical reasoning: 10

The review checked whether the selected answer follows from the stated premises/data, whether the explanation supports the keyed option, and whether any alternative option is also defensible.

## Findings

### 1. Verbal syllogism — 50 items

The 50 items use five recurring inference patterns across the ten sets:
- universal inclusion + partial membership;
- universal exclusion + universal membership;
- conditional rule + denial of consequent (modus tollens);
- partial membership passed through a universal rule;
- universal inclusion + partial non-membership.

The keyed conclusions and explanations follow the stated formal patterns in the inspected bank. No direct answer-key contradiction was identified in this logic screen.

**Editorial quality note:** the same five logical templates recur across sets with mostly contextual noun substitutions. Although the inference is valid, this creates low structural variety and may allow learners to recognize templates rather than demonstrate broad reasoning. Recommend varying premise order, predicate relationships, quantifiers, and distractor logic while preserving one defensible answer.

### 2. Three-premise syllogism — 10 items

The answer chains were checked against the stated premises. Nine items have a sufficiently explicit chain or direct rule application. One item needs wording clarification:

- `SKD26-SET06-TIU-026`: “Rapat koordinasi dipimpin oleh Kepala Bagian atau Sekretaris.” The keyed inference that the meeting was led by the Head of Division after ruling out the Secretary is valid only if “atau” is exclusive (exactly one of the two). In ordinary Indonesian, “atau” can be inclusive. **Flag: REVISE wording** to state “dipimpin tepat oleh salah satu dari dua pihak tersebut” / “salah satu, bukan keduanya,” or otherwise add an explicit exclusivity premise. Do not treat this as a confirmed wrong key until wording is resolved.

The other nine keyed conclusions are supported by their premises; no additional direct key contradiction was identified.

### 3. Inductive reasoning — 10 items

The keyed responses generally preserve uncertainty and avoid overgeneralizing from small samples or observational data. The items appropriately test sample bias, analogy, recurring patterns, confounding variables, and cautious prediction.

Editorial follow-up:
- For `SKD26-SET01-TIU-024`, the difference between 18% and 4% is observational. “Kemungkinan berkontribusi” is appropriately cautious, but the explanation should emphasize that the comparison alone does not establish causation and may be affected by differences between districts.
- For `SKD26-SET07-TIU-024`, 12 plots provide limited evidence. Retain the cautious “cenderung” and “kondisi serupa” wording; avoid presenting it as a universal causal result.
- For `SKD26-SET08-TIU-024`, the staffing recommendation is directionally supported by the eight-week pattern, but actual visitor counts, service-level targets, and staffing capacity would strengthen the decision. Treat as a “most supported by the data” inference, not a complete operational staffing analysis.

No clear answer-key contradiction was identified in this screen.

### 4. Analytical reasoning — 10 items

The reviewed items cover argument strengthening/weakening, sequencing, scheduling, propositional negation/equivalence, and route counting.

- The strengthening/weakening items use relevant comparison or alternative-cause evidence.
- The sequencing and scheduling constraints yield the keyed arrangements.
- The negation of (p 	o q) is correctly represented as (p land 
eg q).
- The equivalent form of (p 	o q) is correctly represented as (
eg p lor q).
- The route-count item enumerates the four simple A-to-D path shapes and totals 30.

No direct answer-key contradiction was identified in this screen.

## Consolidated outcome

- Items screened: **80/80**
- Direct answer-key contradictions identified: **0**
- Wording issue requiring revision: **1** (`SKD26-SET06-TIU-026`, exclusive/inclusive “atau”)
- Editorial diversity/follow-up notes: repeated syllogism templates; cautious interpretation and data sufficiency notes for selected inductive items.
- No canonical question, answer key, explanation, or production payload was changed.
- All items remain `perlu_tinjauan_SME`; this is not independent expert sign-off.

## Next audit steps

- Pass 04: data sufficiency and data interpretation.
- Pass 05: number series and figural patterns, including runtime/rendering checks.
- Resolve the flagged disjunction wording before any release candidate is prepared.
- Conduct independent SME review and item-quality calibration before release.

**Release decision:** keep the bank in draft. Do not merge or deploy this report as approval for public use.
