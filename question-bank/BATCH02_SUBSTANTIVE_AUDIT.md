# Batch 02 — substantive audit report

**Audit date:** 12 December 2026  
**Scope:** all 1,100 records in `question-bank/batch-02.js`  
**Status:** interim audit; `review_required`  
**Purpose:** improve editorial correctness and alignment with the official SKD competency framework. This is not a government publication, BKN answer key, independent SME sign-off, or psychometric validation.

## 1. Official reference basis

The content mapping in this pass uses **Keputusan Menteri PANRB Nomor 674 Tahun 2026**, especially Lampiran II (SKD competency domains) and Lampiran I (test composition, time and scoring rules).

- [Official KepmenPANRB No. 674/2026 PDF](https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf)
- [JDIH Kementerian PANRB document record](https://jdih.menpan.go.id/dokumen-hukum/keputusan-menteri-pendayagunaan-aparatur-negara-dan-reformasi-birokrasi-nomor-674-tahun-2026-tentang-2140)
- [BKN — planned CASN 2026/2027 schedule information](https://www.bkn.go.id/dimulai-27-november-bkn-siapkan-proses-pendaftaran-casn-2026-2027-yang-lebih-sederhana-mudah-dan-transparan/)

The government source establishes the competency framework and scoring range. It does **not** certify these editorial questions or publish per-option TKP answer scores.

## 2. Full-bank structural audit

| Check | Result |
|---|---:|
| Total Batch 02 records | 1,100 |
| TWK / TIU / TKP | 300 / 350 / 450 |
| Exact duplicate prompts | 0 |
| Missing topic or difficulty labels | 0 |
| Structural errors in automated audit | 0 |
| Full A–E option explanations at app load order | 1,100 / 1,100 (100%; includes the 645-item first-pass sidecar) |
| Objective explanations pending human content review | 650 questions / 3,250 option notes |
| Reused rationale texts | 91 rationale groups across 802 records |

The duplicate-prompt issue in TIU percentage items was corrected by changing the underlying data and rechecking the keyed answer, not by weakening the duplicate detector.

The repeated-rationale observation is an editorial warning: contextual variations often reuse the same rationale text. A correct shared principle can be useful, but an explanation should still address the actual facts and options in each question.

## 3. Substantive corrections completed

### TWK — 50 items revised

Five ten-item archetypes had been placed under subject labels that did not describe their actual content. They were rewritten and remapped:

| Item family | Revised competency focus |
|---|---|
| TWK-020 | Bahasa Indonesia — standard language and clear official digital communication |
| TWK-021 | Integritas — honesty and trustworthiness in records and work processes |
| TWK-022 | Integritas — personal accountability and correction of one's own errors |
| TWK-023 | Nasionalisme — national/public interest above narrow organisational interests |
| TWK-024 | Bela Negara — public preparedness and responsible participation |

The rest of the TWK bank still requires a question-by-question explanation and factual review. The five revisions improve domain mapping; they do not amount to legal or constitutional certification of all 300 TWK questions.

### TIU — 200 items revised or specifically checked

- **40 Analitis items** were rewritten as constraint-based reasoning problems (precedence, schedules, valid combinations and one-to-one assignments). They are no longer verbal word-analogy questions under the Analitis label.
- **40 Penalaran Induktif items** were rewritten around observable patterns and generalisation. Each item now states a reproducible numeric pattern, and its key is checked against that rule.
- **10 Analogi Figural items** were rewritten as visual-direction transformation analogies: the transformation from the first arrow pair must be applied to a second arrow.
- **10 Matriks Figural items** were diversified into multiple rules (shape cycles, direction rotations, row/column relationships and element-count progressions), rather than ten repetitions of one checkerboard rule.
- **60 percentage items** were checked for whole-count arithmetic. 51 prompts had totals adjusted so the stated percentage yields an exact integer; nine were already exact. Distractors and keys were recalculated, and explanations were standardised with units.
- **50 ratio items** were checked and normalised for consistent units in the stem, key and explanation.
- **40 work-rate items** were checked against the combined-rate formula.
- **30 numeric-series items** were checked for constant-difference, geometric and alternating-difference patterns.
- **50 syllogism items** use five recurring logical forms. Ten conditional items had awkward wording about a report being issued corrected; their explanation states the modus-tollens inference explicitly.

The numerical, series, ratio, work-rate and revised domain checks are protected by automated tests. Automated arithmetic checks do not replace an independent review of wording, ambiguity or difficulty.

### TKP — all 450 items internally calibrated

- 45 archetypes × 10 contextual variants.
- Each option set has exactly one instance of each editorial score from 1 to 5.
- Five A–E score explanations are attached to every Batch 02 TKP item.
- The audit reports 450 items with calibrated mappings and no repeated option text with conflicting scores.

These are **internal editorial judgments**. KepmenPANRB establishes that TKP options are weighted from 1 to 5; it does not provide the official score for each option in this privately authored bank. The 450 mappings are not official BKN keys and have not been psychometrically calibrated or approved by an independent subject-matter panel.

## 4. Automated validation

The current CI workflow runs:

1. `npm test`
2. `npm run audit:questions`
3. `npm run audit:tkp-scores`

The latest completed run on the audit branch passed. The audit reports 1,100 unique prompts, zero structural errors, and complete topic/difficulty labels; the TKP audit reports 45 calibrated archetypes and 450 aligned score/rationale records.

## 5. Open review requirements — do not mark final

1. **The 645 previously missing objective questions now have A–E explanation fields.** The explanations are first-pass editorial text attached by immutable question ID; human reviewers must still confirm each distractor-specific explanation is accurate, sufficiently contextual, and not templated or overgeneralised.
2. **91 repeated rationale groups across 802 records need an editorial pass.** Confirm that each scenario variation is actually addressed and not merely receiving a copied generic explanation.
3. **Independent subject-matter review remains outstanding** for TWK legal/constitutional references, TIU reasoning and edge cases, and TKP option ordering.
4. **Psychometric review has not yet been performed.** A CSV template and analysis script are now present (`data/pilot-response-template.csv`, `scripts/analyze-pilot-responses.mjs`), but no real participant-response file has been supplied; therefore no empirical difficulty, distractor functioning, or discrimination results can yet be reported.
5. **Authenticated browser testing of the learning/tryout flows remains a separate release gate.**

Keep `content_review_status: "review_required"`. Do not describe Batch 02 as final, official, government-endorsed or expert-validated.

## 6. Editorial disclosure

All Batch 02 questions are independently authored practice material mapped to the official competency framework. They are not official BKN/PANRB questions, leaked CAT questions or government-endorsed answer keys. For actual selection rules, eligibility and personal exam schedules, users must follow the latest government and recruiting-agency announcements.


---

## 7. Follow-up audit pass — 12 December 2026

This addendum records the latest review of the current Preview branch after option-bias correction.

### 7.1 Structural checks re-run on the current 1,100-question file

| Check | Result |
|---|---:|
| Records | 1,100 |
| Unique IDs | 1,100 |
| Exact duplicate prompts | 0 |
| Empty prompts | 0 |
| Objective keys outside A–E / missing | 0 |
| TKP score arrays not containing five integers from 1–5 | 0 |
| TWK / TIU / TKP | 300 / 350 / 450 |

These checks establish data integrity, not factual or pedagogical correctness.

### 7.2 TWK option-bias correction

Before this pass, all 300 TWK items had their keyed answer as the uniquely longest option. This created a systematic test-taking clue independent of understanding the subject.

- Rewrote all four distractors for each of the 30 TWK archetypes and propagated those distractors across their 10 contextual variants: 1,200 distractor positions revised.
- Preserved all 300 answer-key indices and the intended keyed-answer text.
- Rechecked all 300 prompts: the keyed answer is no longer the uniquely longest option in any of them.
- The 10 variants under each archetype still reuse the same option set and score/key logic. This remains a memorisation and item-diversity risk; balanced option length alone does not resolve it.

The revised distractors should still receive an editorial plausibility pass: some deliberately incorrect alternatives may be too obviously unreasonable, even though the length clue has been removed.

### 7.3 TIU audit findings

The 350 TIU questions were reviewed by question family. Independent recalculation and rule-based checks matched the keyed answers in the reviewed numerical and reasoning families:

| Family | Count | Audit outcome |
|---|---:|---|
| Number series | 30 | Key matches the stated pattern |
| Percentage / arithmetic | 60 | Key matches recalculation |
| Quantitative ratio | 50 | Key matches ratio calculation |
| Combined work-rate story problems | 40 | Key matches combined-rate calculation |
| Inductive reasoning | 40 | Key matches the stated pattern |
| Syllogism | 50 | Key follows the stated premises |
| Analytical constraints / ordering | 40 | Key follows the stated constraints |
| Figural analogy / serial / matrix | 40 | Key checked against the displayed transformation or matrix rule |

Known quality notes:
- SKD26-SET07-TIU-032 previously repeated the same arrow as the source and target input, making the analogy trivial. It has been changed to use a different second input and the keyed rotation result was recalculated.
- Serial-pattern items use a small number of recurring, relatively simple archetypes. Their answer keys match the patterns, but variety and discrimination should be improved in a later editorial pass.
- The figural checks are editorial rule checks, not psychometric evidence.

### 7.4 TKP audit findings and limits

- The 450 Batch 02 TKP items use 45 archetypes × 10 contextual variants.
- The two calibration sidecars cover 27 and 18 archetypes respectively: all 450 records receive an internal five-option score ladder and A–E score rationales when the files are loaded in application order.
- The internal ladders are consistent score assignments from 1 to 5. They are not per-option government keys. KepmenPANRB No. 674/2026 specifies the score scale; it does not provide the official option-level answers for this independently authored bank.
- 19 archetypes are tagged high priority and 26 medium priority for independent review.

Priority cases that should remain on the independent-review list include teamwork and taking over work without coordination (TKP-003), leader-preference versus evidence-based decisions (TKP-008), favoritism and recusal (TKP-015), handling an unsafe electrical cable (TKP-036), data and personal information in public AI services (TKP-040), allegations of unofficial payments (TKP-041), resource allocation (TKP-033), and the other high-priority cases listed in tkp-score-review.json.

### 7.5 TKP coverage gap: anti-radicalism

The official TKP framework includes six domains: public service, work networking, socio-cultural relations, ICT adaptation, professionalism and anti-radicalism.

- The 1,100-question Batch 02 core remains at 0 items mapped to anti-radicalism.
- Batch 01 contains 2 explicitly mapped anti-radicalism items.
- A separate supplementary module `question-bank/anti-radicalism-practice.js` now adds 20 original TKP practice items across 20 scenario formats.
- The current application pool therefore has 22 explicit anti-radicalism practice items (2 in Batch 01 + 20 in the separate supplementary module); the core Batch 02 distribution remains unchanged.

The decree does not establish a required quota for each subdomain, so this is recorded as a coverage and variety gap, not a formal claim of regulatory non-compliance. The supplementary 20-item set improves variety but is an editorial draft. Independent subject-matter review is still required before describing coverage or score ordering as validated.

### 7.6 Explanation coverage

At application load order, all 650 objective items (300 TWK and 350 TIU) now have five A–E explanation fields: five were already covered by the earlier editorial sidecar and the remaining 645 (295 TWK + 350 TIU) are supplied by `batch-02-objective-option-explanations.js`. Together with the 450 TKP A–E score-rationale records, the structural option-explanation coverage is 1,100/1,100 (100%). The new 645-item sidecar is explicitly a first-pass editorial draft and remains pending item-by-item human review.

The main explanation field contains 389 distinct texts. 91 texts are reused across 802 records, generally across contextual variants of a shared archetype. This may be acceptable for a shared concept only where the explanation still addresses the facts of the particular scenario. A contextualisation pass remains required.

### 7.7 Specific TWK source-review holds

The TWK bank is scenario-based and mostly applies broad constitutional and civic principles. The following themes should not be treated as legally certified until their source notes and wording are checked against the current law text:

- limits on constitutional rights and emergency restrictions (TWK-026 family);
- public information disclosure versus protected personal data (TWK-027 family);
- regional authority and division of government affairs (TWK-008 family);
- gratification and reporting mechanisms (TWK-013 family);
- Bahasa Indonesia requirements in official correspondence (TWK-015, TWK-020 families).

Do not add an article number or legal deadline to these rationales unless it has been checked against the exact applicable government source.

## 8. Revised release decision

Batch 02 remains review_required.

**Suitable to continue internal Preview testing:** structural checks, the reviewed TIU calculations and logic families, TWK distractor-bias correction, and internal TKP score-array consistency.

**Not ready to describe as final:** independent legal/factual review of all TWK claims, human acceptance of the 645 first-pass A–E explanation sets, a plausibility/context pass on distractors, independent TKP score-rubric review, and real-participant psychometric validation. A supplementary 20-item anti-radicalism module is available in Preview but still requires independent review.

No government body has endorsed this bank. The questions and editorial score ladders are independently authored learning material mapped to the official framework.


## 9. Addendum — Preview updates on 12 December 2026

This section records changes made after the original audit. It supersedes any earlier count in this report where the original count described the pre-sidecar state.

- Added `question-bank/batch-02-objective-option-explanations.js` with five option explanations for each of the 645 previously uncovered objective records (3,225 A–E notes). It does not alter stems, options, answer-key indices or main explanations.
- Completed a second specificity pass for all 595 initially generic TWK distractor notes. Replaced them with concept-specific explanations; regression tests now reject the generic fallback. These remain editorially drafted and require human review.
- Updated `index.html` to load the sidecar before `assets/app.js` and updated `scripts/audit-question-bank.mjs` to load the same sidecar. The audit must measure the app load order, not only the source base file.
- Added a structural regression test for explanation coverage and source integrity. The test asserts 650 objective records are covered by the pre-existing and new sidecars, 645 new records receive five notes each, and the original question fields remain unchanged.
- Added a separate 20-item anti-radicalism TKP practice module and expanded the in-app study notes. It is not part of the 1,100 core Batch 02 records and does not change the 300/350/450 core distribution. The question-bank audit now checks this module separately.
- Added `question-bank/TWK_PRIMARY_SOURCE_AUDIT.md` to link current government primary sources and reconcile stale question-ID mappings from earlier review notes.
- Added `question-bank/TKP_INDEPENDENT_REVIEW_BRIEF.md` and `question-bank/tkp-independent-review-matrix.csv` for the 45-archetype independent review request. No reviewer has completed or signed off the matrix yet.
- Added a pilot-response template, analysis script and protocol plus an opt-in fixed-bank pilot mode in the website. Participants can choose to download a CSV locally after completing a session; no response is uploaded automatically. The export uses canonical pre-shuffle option indices and retains omissions. No empirical pilot statistics are available until real participant responses are collected.

### CI run for the Preview branch

The GitHub Actions run on the current Preview head completed successfully: **126 tests passed, 0 failed**. The question-bank audit processed 1,150 records (30 Batch 01 + 1,100 Batch 02 + 20 anti-radicalism supplementary items), reported 100% A–E explanation coverage in all three groups, and found 0 structural errors. The TKP consistency audit reported 45 archetypes, 450 Batch 02 records, 19 high-priority and 26 medium-priority internal flags calibrated, and 450 aligned A–E score rationales. This verifies structural/data consistency, not independent subject-matter approval or psychometric validity.

## 10. Final Preview verification — 12 December 2026

This verification is tied to the current Preview branch head and must not be treated as Production release or independent content approval.

- **Current tested commit:** `0535e7f764d958360a5d071de3b0c7c10fd4d996`.
- **GitHub Actions run:** [Test run 48975162374](https://github.com/zakyjundana/belajarskd/actions/runs/48975162374) completed successfully: **127 tests passed, 0 failed**.
- The question-bank audit processed 1,150 records across three loaded pools: 30 Batch 01, 1,100 Batch 02, and 20 supplemental anti-radicalism items. All three pools reported 100% A–E field coverage and 0 structural errors.
- The TKP consistency audit found 450 Batch 02 questions with aligned A–E score rationales across 45 archetypes (19 high-priority and 26 medium-priority). This verifies internal mapping consistency only; it is not independent scoring approval.
- The 450-item blind-review packet has shuffled options and excludes internal scores, rationales, difficulty labels and priority flags. The response template contains one row per item. **No independent reviewer assessment has been submitted**; status remains `pending_external_review`.
- The canonical pilot analyzer now loads the same TKP calibration sidecars as the website. A regression test verifies the actual calibrated scores and rationale fields are included in the pilot registry.
- The anonymous pilot mode exports a fixed 110-item sample locally (30 TWK, 35 TIU, 45 TKP) only after the participant chooses to download the CSV. It does not send responses to the server. **No real participant response file has been supplied**, so no empirical difficulty, distractor, or discrimination findings are available.
- `TWK_PRIMARY_SOURCE_AUDIT.md` contains government primary-source links and current-branch ID reconciliation. It explicitly does not certify every legal/factual claim in all 300 TWK items; targeted source checks and the remaining expert review holds must stay visible.

### Release gate after this verification

The branch is structurally ready for continued Preview testing. It is **not** ready to be called final, government-endorsed, independently reviewed, or psychometrically validated. Keep the PR in Draft and keep Production unchanged until independent subject-matter review, real pilot data analysis, and authenticated Preview/browser checks have been completed.



## 8. Repeated summary-text review — clarification, 15 December 2026

The automated audit's 91 repeated-rationale groups are in the **alternative editorial bank** `question-bank/batch-02.js`, not a count of missing A–E explanation fields in the canonical website runtime. All 1,100 Batch 02 records have five option-by-option explanation notes at app load order (100% coverage); structural errors remain zero.

A breakdown of the repeated main-summary field (`p`) shows:

- 77 groups are shared across all 10 set variants of the same archetype. These are high-level principle summaries (for example, a Pancasila or integrity principle); the actual stems differ, and the A–E option notes are present for every item.
- 14 groups occur across two or three TIU work-rate variants with the same numerical inputs but different actor labels/context (team, machine, unit, operator). The arithmetic explanation is consistent with those values, but these variants offer limited numerical diversity and should be diversified in a future item-writing pass.
- Total repeated main-summary occurrences: 802 records. This is a **summary-level editorial/context-diversity flag**, not a missing option-by-option explanation defect and not a structural test failure.

The 650 canonical website objective explanations (TWK 300 + TIU 350) and 450 canonical TKP A–E rationales are all present in source and runtime, but remain drafts pending human content review. The 645 figure above refers to the new sidecar records added at the time; five objective records already had A–E notes before that sidecar.

Do not use the repeated-summary count to claim that 802 questions lack explanations. Do retain the contextualisation and numerical-diversity review as non-blocking editorial work before calling the alternative bank final.

## 9. Batch 02 main explanations revisited on 17 December 2026

The counts in sections 2 and 8 describe the earlier snapshot. Starting from PR #61 at `6b95d1f`, the standard audit found 389 distinct main explanations. This pass revised the `p` field of every record in the 91 repeated groups.

| Section | Original groups | Revised records | Editorial focus |
| --- | ---: | ---: | --- |
| TWK | 30 | 300 | Apply the principle to the decision and consequence in each stem |
| TIU | 14 | 32 | Derive the duration using rates, equal work units or a time equation |
| TIU | 2 | 20 | Identify the premises, infer the conclusion and explain the limits of the inference |
| TKP | 45 | 450 | Explain the preferred action with a workplace-specific example or risk |

The same normalization in `npm run audit:questions` now yields 1,100 distinct summaries and zero repeated groups. The raw records and the records after loading all editorial scripts were compared by ID. The other 298 summaries, prompts, option order, keys, TKP weights and A–E notes were unchanged. Only the two repetition counters were updated in the embedded audit summary. The canonical bank and its compact browser export are unchanged.

Shared principles and reasoning patterns remain intentional. The 14 work-rate groups still reuse numerical inputs. Distinct wording does not establish independent item difficulty or validate the TKP rubric. Independent review and empirical validation remain pending.

## 11. Batch 02 work-rate redesign, 17 December 2026

At 426cf4e, 32 of 40 work-rate items fell into 14 repeated ordered pairs. Counting (6, 4) with (4, 6) and (6, 3) with (3, 6) left 20 distinct unordered pairs. Both (4, 4) and (3, 6) yield 2.00 days. With only 19 different rounded durations, at least 21 records needed to change to give each item a distinct result.

The revision retains 19 items intact. The 21 below specify simultaneous starts, separate work and final rounding. For solo times A and B in days, the combined daily rate is 1/A + 1/B. The key uses AB/(A+B) rounded once to hundredths. Distractors model errors such as assuming equal rates, double-counting a contribution or giving one worker a head start. Each option has its own explanation.

| ID | Old A / B (days) | New A / B (days) | Retained key | Days |
| --- | --- | --- | --- | ---: |
| SKD26-SET01-TIU-018 | 6 / 4 | 6 / 17 | B | 4.43 |
| SKD26-SET02-TIU-017 | 6 / 3 | 6 / 11 | D | 3.88 |
| SKD26-SET03-TIU-018 | 3 / 6 | 8 / 13 | E | 4.95 |
| SKD26-SET05-TIU-016 | 3 / 4 | 7 / 15 | B | 4.77 |
| SKD26-SET05-TIU-017 | 4 / 6 | 11 / 14 | D | 6.16 |
| SKD26-SET05-TIU-018 | 5 / 8 | 3 / 13 | A | 2.44 |
| SKD26-SET06-TIU-016 | 4 / 5 | 3 / 16 | C | 2.53 |
| SKD26-SET06-TIU-017 | 5 / 7 | 9 / 14 | C | 5.48 |
| SKD26-SET06-TIU-018 | 6 / 3 | 4 / 8 | D | 2.67 |
| SKD26-SET07-TIU-016 | 5 / 6 | 7 / 11 | C | 4.28 |
| SKD26-SET07-TIU-017 | 6 / 8 | 10 / 12 | D | 5.45 |
| SKD26-SET07-TIU-018 | 2 / 4 | 3 / 14 | C | 2.47 |
| SKD26-SET08-TIU-016 | 6 / 7 | 9 / 10 | C | 4.74 |
| SKD26-SET08-TIU-017 | 2 / 3 | 5 / 13 | D | 3.61 |
| SKD26-SET08-TIU-018 | 3 / 5 | 3 / 11 | E | 2.36 |
| SKD26-SET09-TIU-016 | 2 / 8 | 3 / 18 | B | 2.57 |
| SKD26-SET09-TIU-017 | 3 / 4 | 8 / 10 | A | 4.44 |
| SKD26-SET09-TIU-018 | 4 / 6 | 12 / 17 | A | 7.03 |
| SKD26-SET10-TIU-016 | 3 / 3 | 7 / 9 | E | 3.94 |
| SKD26-SET10-TIU-017 | 4 / 5 | 5 / 16 | E | 3.81 |
| SKD26-SET10-TIU-018 | 5 / 7 | 9 / 16 | C | 5.76 |

All 40 unordered pairs and all 40 rounded results are now distinct. The key letters match the previous Batch 02 revision and the corresponding canonical IDs. The editorial fallback and the canonical v3 bank have separate content. No canonical data, compact export, TKP weights or review status changed. Distinct values do not establish independent difficulty or SME approval.
