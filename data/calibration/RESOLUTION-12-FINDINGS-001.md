# Resolution of 12 Blind-Review Findings — Revision 002

**Status:** all 12 AI-review findings have a documented staging revision and a second key-blind AI reinspection. Human SME review and pilot validation remain pending.

## Scope
This revision resolves the 11 `REVISE` findings and the 1 `REJECT` finding in `blind-review-32-ai-001.json`. The other 20 drafts were carried forward unchanged.

## Item-by-item resolution

| Draft ID | Finding | Resolution |
|---|---|---|
| PCT-DECREASE-002 | Distractor 20% had no traceable derivation. | Replaced with 0.15%, representing the ratio 0.15 incorrectly written as a percent without ×100. |
| PCT-REVERSE-DECREASE-002 | 400/360 were weak or arbitrary. | Changed the stem to a 25% decrease ending at 360; key is 480. Distractors represent applying 75% to the post-value, adding 20% to post-value, or using 10%/20% as the reduction rate. |
| PCT-REMAINING-002 | 600 was a no-operation distractor. | Replaced with 420, representing rounding 35% to 30% before taking the complement; rationale states that rounding was not requested. |
| PCT-COMPARISON-002 | Combined denominator and compound-error distractors. | Replaced with direct misconceptions: raw-count difference, reversed ranking, relative percentage increase instead of percentage-point difference, and copying B's rate as the difference. |
| PCT-TARGET-002 | 10,080% was implausible. | Replaced with 84%, a numerator-as-percent error; retained 0.7% for omitted ×100, 7% for one-place decimal shift, 30% remaining share, and inverse ratio. |
| PCT-REMAINING-TARGET-002 | 106.25 had incorrect rationale arithmetic. | Replaced with 108.8, explicitly derived from applying 68% to the remainder 160 (wrong base). |
| COMPASS-ALTERNATE-002 | Rotation cycle wording ambiguous. | Rewrote as four successive rotations with the +45° clockwise, −90° counterclockwise sequence repeating. Explicit trace: ↑→↗→↖→↑→←. |
| COMPASS-REFLECT-002 | Weak eastward distractor. | Replaced with north as a projection-to-axis error; remaining options model horizontal reflection, 180° rotation, and no transformation. |
| COMPASS-TWO-STEP-002 | Second transform was effectively identity for the original cardinal input. | Rebuilt with ↑, +45° clockwise, then reflection over the east–west axis; result is ↘. Axes and operation order are explicit. |
| COMPASS-REFLECT-PAIR-002 | Mirror-line wording/geometry unclear. | Defined x east, y north, and mirror line y=x. Reflection maps west vector (−1,0) to south (0,−1). Distractors are other-axis reflections, no change, and rotation instead of reflection. |
| LOGIC-MP-002 | Premise subject linkage was implicit. | Rewrote both premises to refer explicitly to application R submitted with its complete file. Modus ponens now applies without a hidden identity assumption. |
| MATRIX-COUNT-002 | Count rule was trivial and options violated the symbol set. | Replaced with a 3×3 cyclic-permutation matrix. The rule is implicit in rows/columns, not stated in the stem. All five answer options are permutations of the same three symbols; key is ○△●. |

## Reinspection results
- 12/12 revised items rechecked in a second AI key-blind pass.
- 12/12 independently selected options match the separately stored provisional keys.
- 0 unresolved findings in this AI reinspection.
- Each revised item retains five distinct A–E options and a rationale for every option.

This second AI pass is only a consistency and content check. It is not an independent human SME review and does not establish empirical distractor functioning.

## Files
- `full-option-authoring-002.json` — revised complete 32-item staging set.
- `reinspection-12-001.json` — item-level second-pass check, tied to the final source blob hash.
- `blind-sme-review-32-pack-002.csv` — refreshed key-blind human review worksheet reflecting revision 002.
- `BLIND-SME-REVIEW-PROTOCOL-001.md` — reviewer independence and adjudication protocol.

## Remaining gate
Two independent human SMEs must complete separate copies of the refreshed worksheet before seeing answer keys, rationales, AI findings, or each other's ratings. Adjudicate disagreements and any alternative defensible answer. Then pilot the items and analyze distractor selection, difficulty, discrimination, and response patterns.

## Integrity guardrails
All 32 items remain staging drafts. No canonical bank, production answer keys, explanations, TKP scoring, database, migrations, or runtime data were changed. No merge or deployment was performed.
