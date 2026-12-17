# Post-Adjudication Revision & Regression — Revision 003

**Source artifact SHA-1:** `fe5d17c76768f16c797c0f495610f521da81530c`

## Scope
Applied the eight actions recorded in `HUMAN-SME-ADJUDICATION-001.md`. Only the eight adjudicated items were edited; the other 24 ACCEPT items are unchanged from Revision 002.

## Item-level disposition and changes

| Draft ID | Adjudication action | Implemented change |
|---|---|---|
| WORK-JOIN-002 | REVISE | Converted all five options to a consistent decimal-day format (two decimal places where needed). The correct value remains 5.14 days; exact fraction remains in the solution rationale. |
| WORK-THREE-002 | REVISE | Converted all five options to a consistent two-decimal-day format. The correct value remains 2.67 days; exact fraction remains in the solution rationale. |
| PCT-INCREASE-002 | ACCEPT_WITH_EDIT | Replaced the unit-mismatched absolute-count distractor with 40%, representing the misconception that the absolute increase itself is the percentage increase. |
| PCT-DECREASE-002 | ACCEPT_WITH_EDIT | Replaced the absolute-count distractor with 18%, representing use of the final value as denominator (17.65%) followed by rounding to a whole percent. |
| PCT-POINTS-002 | ACCEPT_WITH_EDIT | Option A now explicitly says “12 poin persentase dan 12%”, separating the units while retaining the incorrect relative increase. |
| PCT-COMPARISON-002 | ACCEPT_WITH_EDIT | Option D now explicitly labels 16.67% as relative change against Unit A's proportion, not percentage-point difference. |
| PCT-MIXED-BASE-002 | ACCEPT_WITH_EDIT | All five options now use a parallel “A naik …%; B naik …%; [conclusion]” structure. The key remains E. |
| COMPASS-OPPOSITE-002 | ACCEPT_WITH_EDIT | Replaced the repeated initial direction with north, representing projection onto the vertical axis rather than a 180° reversal. |

## Reinspection
Second-pass AI key-blind reinspection of all eight edited items:
- 8/8 independently selected answers match the provisional keys.
- All calculations and direction transforms checked.
- No unresolved key or stem ambiguity found in this pass.

This is an AI reinspection, not an additional human SME review.

## Full 32-item regression
- 32 unique draft IDs retained.
- 160 options total; exactly five distinct A–E options per item.
- Exactly one stored answer key per item.
- Every option has nonempty text and rationale.
- Each solution field matches the rationale for its stored key.
- All items retain `canonical_status: UNCHANGED`.
- The 24 ACCEPT items are byte-equivalent at the item-object level to Revision 002.
- No structural regression found.

## Pilot readiness
The content is structurally consistent and the eight adjudication actions have been applied. The pilot candidate should be frozen using this exact source hash. Pilot administration and empirical analysis are still pending; no candidate response data exists yet. Do not use synthetic responses as evidence of item quality.

Before fielding, prepare the administration copy without keys/rationales, define the target population, administration conditions, and minimum response-data requirements. Preserve the answer key separately for scoring. Analyze item difficulty, discrimination, distractor selection/functioning, omissions, and response-time anomalies where available.

## Integrity guardrails
All 32 items remain staging drafts. No canonical bank, production keys/explanations, TKP scoring, database, migrations, or runtime data was changed. No merge or deployment was performed.
