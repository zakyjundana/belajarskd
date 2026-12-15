# TKP Set 08 — SME, Psychometric, and Runtime QA Readiness

Date: 15 December 2026
Scope: `SKD26-SET08-TKP-001`–`SKD26-SET08-TKP-045` (45 items / 225 options)
Related PR: #54
Status: **BLOCKED — preparation only; no SME approval, empirical calibration, or production QA claimed**

## 1. Current source-of-truth finding — BLOCKER

The revised Set 08 exists in the v3 editorial source and compact `data/bank.json`. However, the website's `index.html` loads `/question-bank/batch-02.js` (and the associated editorial/calibration sidecars). It does not directly load `data/bank.json`.

A spot-check of `SKD26-SET08-TKP-001` confirms that the item text/options in `question-bank/batch-02.js` differ materially from the revised item in `data/BelajarSKD_QuestionBank_v3_draft.json`. Therefore, the earlier exact-match statement applies only to the editorial source and compact bank, **not yet to the browser-delivered question bank**.

Required before SME review:
- Establish one canonical source and a deterministic build/conversion path to the exact browser-loaded artifact.
- Sync all 45 Set 08 items, option ordering, score arrays, answer keys, and rationales into the actual frontend runtime path.
- Add an automated parity test that compares all 45 canonical records with the browser-loaded records, including the rendered option-to-score association after any option shuffling.
- Do not deploy this content to production until parity and preview QA pass.

## 2. Empirical pilot data — BLOCKED pending dataset

No `data/pilot-responses.csv` or `data/pilot-analysis.json` was found on the Set 08 branch during readiness inspection. The existing pilot analyzer on `main` reads legacy Batch 01/02 banks and sidecars; it is not yet an approved analyzer for the v3 Set 08 source.

Do not run that analyzer against Set 08 until its question registry and option-index mapping are adapted and tested against the canonical v3 source.

### Minimum input contract to validate

Proposed CSV fields:
- `participant_id`: pseudonymous stable ID; no name, email, phone, or account ID.
- `session_id`: pseudonymous attempt/session identifier.
- `question_id`: exact canonical question ID.
- `option_index`: canonical option index 0–4 before display shuffling; blank means omitted.
- Optional `served_at`, `elapsed_ms`, and `bank_version` only if collected consistently and without identifying the participant.

Before analysis:
- Verify consent/appropriate basis for using pilot responses.
- Remove direct identifiers and unnecessary metadata.
- Validate unique participant/session/question rows, known question IDs, option indices 0–4, and bank-version consistency.
- Preserve omissions in the denominator; never silently drop them.
- Check whether repeat attempts are clustered by participant; do not treat them as independent observations.

### Analysis plan

For each Set 08 item:
- Response count, answered count, omission rate, and option-selection distribution.
- TKP mean assigned score and score standard deviation.
- Item-rest correlation using same-subtest total excluding the item.
- Upper/lower group descriptive comparison, with small-sample warnings.
- Option-level chooser profile and whether low/high score options behave in the intended direction.
- Review flags for near-zero variation, weak/negative item-rest relationship, unused options, and score patterns inconsistent with the intended behavioral hierarchy.

Interpretation safeguards:
- Fewer than 30 independent participants: do not interpret item statistics; descriptive counts only.
- 30–99: exploratory only, explicitly unstable.
- 100+ per item: minimum working pilot target, not proof of validity.
- Do not automatically rewrite the 1–5 score ladder from frequencies alone. Empirical evidence informs, but does not replace, SME judgment and construct validity.
- Any item with anomalous indicators returns to editorial/SME review; retain the audit trail and version the decision.

## 3. Independent SME review — not yet requested

Review all 45 stems and 225 options independently, preferably by at least two qualified reviewers with relevant public-service/behavioral assessment experience.

For each item, reviewers should independently assess:
- Construct relevance and situational realism.
- Clarity, ambiguity, cultural/contextual fairness, and reading burden.
- Whether all five options are plausible and distinct.
- Whether the 1–5 order is defensible, behaviorally progressive, and not merely a moralized wording hierarchy.
- Whether the highest-scored response is effective, lawful, proportionate, within authority, and operationally feasible.
- Whether each explanation accurately distinguishes the five options.

Record reviewer identity/qualification outside the public repository if privacy requires; record anonymized reviewer codes, item ID, decision, rationale, severity, and resolution in the review log. Disagreements require adjudication; do not mark an item approved by averaging scores.

## 4. Preview/browser QA — BLOCKED pending runtime parity

Cloudflare Pages preview deployment exists for the current Set 08 branch:
- Preview: `https://2813b039.belajarskd.pages.dev`
- Branch: `qa/tkp-set08-deep-audit-20261215`
- Commit: `ef97524a6c9f3a782f1b24125d6f62301621b7aa`
- Pages build/deploy stages: success.

This confirms deployment completion only; it does not prove UI correctness or that the preview renders the revised canonical Set 08.

After runtime parity is fixed, manually verify:
- Set 08 appears in the intended tryout/navigation location.
- Exactly 45 TKP items load, with no missing/duplicate IDs.
- Every item renders the correct stem, five options, and explanation.
- Display-order shuffling preserves option-to-score and option-to-rationale associations.
- Selecting each option records the expected score; changing an answer updates the score correctly.
- Submit, review, back/next, unanswered state, refresh/resume, and history behavior.
- Desktop, tablet, and mobile layouts; keyboard navigation, visible focus, and readable contrast.
- No console errors, failed asset/API requests, or unexpected auth/session failures.
- Use a disposable preview account and preview database; do not run test mutations against production user records.

## 5. Production QA — not run

The latest production deployment inspected is on `main`, commit `3974069e2d66b781795bdccf885493b38d2b5000`; it is not the Set 08 PR commit. Production is therefore not evidence that this PR's Set 08 content is live or correct.

Production verification must happen only after SME decisions, canonical/runtime parity, CI, and preview QA are all complete. Use read-only smoke checks first; any write-path test must use a designated test account and be approved.

## 6. Exit criteria

Do not request SME approval as a release sign-off, mark the set final, or merge until:
1. Browser runtime is proven identical to canonical Set 08 for all 45 items.
2. Pilot analyzer is adapted to the v3 source and passes synthetic fixtures, then real de-identified pilot data is analyzed.
3. All empirical flags are reviewed and documented; no statistic is misrepresented as psychometric validation.
4. Independent SME reviews and adjudication are recorded.
5. Preview browser/UI QA passes on desktop and mobile.
6. Production smoke QA passes after a controlled release decision.

**Current decision: HOLD.** Editorial pass and CI success remain valid for their stated scope, but they do not clear the runtime-parity, SME, empirical, or UI/production gates.
