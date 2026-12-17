# Human SME Review Handoff — Revision 002 (32 Items)

## Status
The two independent reviewer packets and the adjudication template are prepared. **No human SME has completed a review yet.** Do not mark this gate complete until two actual reviewers return their sheets.

## Assignments
- Reviewer A: `SME-REVIEWER-A-32-PACK.csv`
- Reviewer B: `SME-REVIEWER-B-32-PACK.csv`
- Adjudicator: `SME-ADJUDICATION-32-TEMPLATE.csv`

The A and B packets contain the same stems and five options, with no answer keys, authored rationales, AI review notes, or reviewer counterpart responses. They are separate working copies.

## Reviewer eligibility
Assign two different people with demonstrated competence in SKD/TIU item writing or assessment review. Ideally, at least one has formal assessment/measurement experience and both have subject-matter competence across the assigned item families. Record reviewer qualifications and conflicts of interest outside the blind item sheet.

## Instructions to each reviewer
1. Work independently. Do not discuss items or share answers with the other reviewer before both sheets are submitted and locked.
2. For every item, independently select A–E. If no option is defensible, write that explicitly.
3. Record any alternative defensible answer and explain the reasoning.
4. Rate each of the five dimensions from 1 to 4: stem clarity, construct alignment, key uniqueness, distractor quality, and language quality.
   - 1 = poor/material defect
   - 2 = weak/substantial revision
   - 3 = good/minor edit at most
   - 4 = strong
5. Explain ambiguous wording, hidden assumptions, unit issues, implausible distractors, accidental clues, or multiple defensible answers.
6. Mark whether revision is required.
7. Return the completed CSV without viewing the canonical answer key, authored rationales, AI reinspection, or other reviewer's answers.

## Lock and adjudication sequence
1. Receive both completed sheets and preserve immutable copies with reviewer IDs and submission timestamps.
2. Confirm both reviewers completed all 32 items independently.
3. Only after both sheets are locked, compare answer selections and ratings.
4. Any answer disagreement, alternative defensible answer, or rating of 1–2 for clarity/key uniqueness triggers item-level adjudication.
5. Adjudicator reviews the underlying reasoning, then may inspect the provisional key and author rationale. Do not decide by majority vote alone; document the logical basis.
6. Record one disposition per item: ACCEPT, ACCEPT_WITH_EDIT, REVISE, or REJECT/REDESIGN. Include rationale and exact required changes.
7. If an item is revised, issue a new version and repeat blind review for the affected item(s) before pilot.

## Pilot gate
Do not pilot until:
- both human review sheets are received and locked;
- adjudication is complete for all flagged items;
- no unresolved key ambiguity remains;
- all required revisions are made and rechecked;
- a pilot-ready version is frozen with a content hash.

Pilot analysis should then examine item difficulty, discrimination, distractor selection/functioning, omitted responses, and response-time anomalies where available. Pilot data must be real candidate responses; synthetic data cannot establish psychometric validity.

## Scope and data protection
All items remain staging drafts. Do not change `data/bank.json`, production keys/explanations, TKP scoring, DB, migrations, or runtime. No merge or deployment is authorized by this handoff.
