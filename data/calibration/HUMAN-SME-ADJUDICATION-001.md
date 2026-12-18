# Human SME Review & Adjudication — 32 Draft Items, Revision 002

**Status:** both reviewer worksheets received and checked; first-pass adjudication recorded. Pilot remains blocked pending targeted revisions and reinspection.

## 1. Intake and completeness

Files received:
- `SME-REVIEWER-A-32-PACK-completed.csv`
- `SME-REVIEWER-B-32-PACK-completed.csv`

Validation:
- Reviewer A: 32 rows, 32 unique draft IDs, all 32 independent answers present, all 32 comment fields present, all five ratings present.
- Reviewer B: 32 rows, 32 unique draft IDs, all 32 independent answers present, all 32 comment fields present, all five ratings present.
- Both sheets contain the same 32 item IDs, source IDs, stems, and A–E option texts.
- Reviewer identifiers are consistently recorded as REVIEWER-A and REVIEWER-B.
- No alternative defensible answer was entered by either reviewer.
- No answer disagreement between reviewers.

The worksheets are complete as submitted. The CSVs do not provide reviewer names, qualifications, or conflict-of-interest declarations; those credentials and the reviewers' actual independence cannot be independently verified from these files alone.

## 2. Blind answer agreement

- Reviewer A vs Reviewer B: **32/32 agreement**.
- Reviewer A vs provisional authoring key: **32/32 match**.
- Reviewer B vs provisional authoring key: **32/32 match**.
- Alternative defensible answers: **0**.

This is strong evidence of answer consistency across the two submitted reviews, but not a statistical reliability estimate from a larger reviewer pool.

## 3. Rating summary

Both reviewers gave identical rating distributions:
- Stem clarity: mean 4.00/4 for each reviewer.
- Construct alignment: mean 4.00/4.
- Key uniqueness: mean 4.00/4.
- Language quality: mean 4.00/4.
- Distractor quality: mean 3.75/4; 8 items received 3/4 and the remaining 24 received 4/4.

No rating of 1 or 2 was recorded. The lower distractor ratings are accompanied by specific comments and are addressed below.

## 4. Adjudication decisions

### REVISE before pilot (2)

| Draft ID | Reviewer evidence | Adjudication |
|---|---|---|
| WORK-JOIN-002 | Both reviewers selected B and verified the calculation (36/7 ≈ 5.14 days), but both marked revision required because B alone is formatted as a fraction plus decimal approximation. | **REVISE** — normalize option format so the correct answer is not signaled by unique formatting. Preserve the verified mathematics and key unless the revised option set requires a documented change. |
| WORK-THREE-002 | Both reviewers selected E and verified 8/3 ≈ 2.67 days, but both marked revision required because E alone shows a fraction plus decimal approximation. | **REVISE** — normalize option format across all five choices. Preserve the verified mathematics and key unless the revised option set requires a documented change. |

### ACCEPT WITH MINOR EDIT (6)

Both reviewers independently noted the following distractor weaknesses or accidental cues. Neither marked these items as requiring substantial revision, and both selected the provisional key.

| Draft ID | Shared reviewer observation | Adjudication |
|---|---|---|
| PCT-INCREASE-002 | Option C is an absolute count while the other options are percentages; it can be eliminated by unit alone. | **ACCEPT_WITH_EDIT** — replace C with a plausible percentage distractor derived from a recognizable base/operation error. |
| PCT-DECREASE-002 | Option C is an absolute count while the other options are percentages. | **ACCEPT_WITH_EDIT** — replace C with a plausible percentage distractor, retaining one clear key. |
| PCT-POINTS-002 | Option A uses “%” for both quantities instead of distinguishing percentage points from relative percent. | **ACCEPT_WITH_EDIT** — make the option's unit language parallel and precise. |
| PCT-COMPARISON-002 | Option D says “16.67%” while the requested comparison is in percentage points. | **ACCEPT_WITH_EDIT** — label the relative-percent distractor explicitly or restate it in a parallel response format that does not reveal the key. |
| PCT-MIXED-BASE-002 | Option E is the only choice that states both computed percentages, making it visually distinctive. | **ACCEPT_WITH_EDIT** — normalize option structure/length and avoid making the correct choice uniquely explicit. |
| COMPASS-OPPOSITE-002 | Option D repeats the initial direction, making it a weak distractor. | **ACCEPT_WITH_EDIT** — replace D with a plausible direction resulting from a common angular error. |

### ACCEPT (24)

The remaining 24 items received no revision-required flag, no alternative defensible answer, no key disagreement, and no rating below 4. Both reviewers independently selected the provisional key. Retain as drafted for the pilot-ready candidate set, subject to the final integrated QA after the six minor edits and two required revisions.

## 5. Pilot gate decision

**Not yet approved for pilot.**

Required next steps:
1. Apply the two formatting revisions to WORK-JOIN-002 and WORK-THREE-002.
2. Apply the six targeted distractor/format edits listed above.
3. Reinspect all eight changed items, including answer uniqueness, option plausibility, key synchronization, and rationale accuracy.
4. Run a full 32-item regression check to ensure the 24 accepted items were not altered and all 32 retain five options and one key.
5. Freeze the pilot candidate and record its content hash.
6. Only then administer the pilot to real candidates and analyze item difficulty, discrimination, distractor selection/functioning, omissions, and response-time anomalies where available.

Do not use synthetic response data as evidence of empirical item performance.

## 6. Integrity guardrails

This adjudication concerns the staging draft set only. No canonical question bank, production answer keys/explanations, TKP scoring, database, migrations, or runtime data was changed. No merge or deployment was performed.
