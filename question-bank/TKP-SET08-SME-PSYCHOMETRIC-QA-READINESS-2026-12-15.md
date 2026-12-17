# TKP Set 08 — SME, Psychometric, and Runtime QA Readiness

Date: 15 December 2026
Scope: `SKD26-SET08-TKP-001`–`SKD26-SET08-TKP-045` (45 items / 225 options)
Related PR: #54
Status: **BLOCKED — preparation only; no SME approval, empirical calibration, or production QA claimed**

## 1. Canonical-to-browser runtime parity — implementation completed; QA pending

The browser loads the legacy Batch 02 bank as a fallback, then `assets/app.js` dynamically fetches `/data/bank.json` and replaces matching records by immutable question ID. The legacy `question-bank/batch-02.js` is therefore not the sole browser source.

The deeper inspection found a real Set 08 defect in the v3 runtime payload: `data/bank.json` contained the updated stems/options/answer positions and combined explanation, but omitted the explicit per-option TKP `scores` array and `score_rationales` object. The browser's TKP renderer then defaulted to positional scores 5,4,3,2,1, which is incorrect for many Set 08 items.

Implemented on the Set 08 branch:
- Added explicit option-indexed `scores` and A–E `score_rationales` to all 45 Set 08 records in `data/bank.json`, derived from the canonical v3 scoring map and explanation.
- Added fail-closed browser-import validation for all Set 08 TKP records: each must have scores 1–5 exactly once and five non-empty rationales.
- Added a runtime guard so a Set 08 TKP item cannot be instantiated without an explicit score array.
- Added automated parity and shuffle-association tests covering all 45 items, including stem, option order, answer index, score mapping, and rationales.

The browser import contract now preserves canonical option-to-score mapping when options are shuffled. CI and preview deployment still need to confirm the latest commit; this is not yet a manual browser/UI sign-off.

## 2. Empirical pilot data — analyzer prepared; real dataset pending

No de-identified pilot response dataset is present. A dedicated `scripts/analyze-tkp-set08-pilot.mjs` now reads the canonical v3 source and verifies exact parity with the browser-import payload before analyzing responses. Synthetic fixtures are covered by `tests/tkp-set08-pilot-analysis.test.mjs`. The legacy analyzer is not used for this Set 08 workflow.

### Minimum input contract to validate

Proposed CSV fields:
- `participant_id`: pseudonymous stable ID; no name, email, phone, or account ID.
- `session_id`: pseudonymous attempt/session identifier.
- `question_id`: exact canonical question ID.
- `option_index`: canonical option index 0–4 before display shuffling; blank means omitted.
- Optional `bank_version`; if present it must equal `3.0.0-draft`. The canonical option index must be recorded before display-order shuffling.

Before analysis:
- Verify consent/appropriate basis for using pilot responses.
- Remove direct identifiers and unnecessary metadata.
- Validate unique participant/session/question rows, known question IDs, option indices 0–4, and bank-version consistency.
- Preserve omissions in the denominator; never silently drop them.
- The Set 08 analyzer flags multiple sessions from the same participant; select one pre-specified attempt per participant for primary calibration.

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

## 4. Preview/browser QA — deployment PASS; authenticated UI inspection pending

Latest Set 08 preview deployment:
- URL: `https://ee5538e5.belajarskd.pages.dev`
- Stable branch alias: `https://qa-tkp-set08-deep-audit-2026.belajarskd.pages.dev`
- Commit: `c31ba4891a4295d3eb7c73ee637e69828cef4a7a`
- Cloudflare Pages queued, initialize, clone, build, and deploy stages: success.
- Deployment manifest includes `/assets/app.js`, `/data/bank.json`, and the canonical v3 source.

A live unauthenticated browser check of the preview returned HTTP 200 but redirected the root and direct bank asset request to `/account?next=...`. The question-bank UI and `window.SKD_BANK_V3_STATUS` are behind the login flow. No disposable test account/session was available to the browser QA session, so the protected learning UI could not be inspected. Do not mark manual UI QA as passed based only on the successful deployment.

After an authorized disposable preview account is used, manually verify:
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
1. Automated canonical-to-browser parity tests pass for all 45 items, followed by manual preview verification.
2. The v3 Set 08 pilot analyzer passes synthetic fixtures; real de-identified pilot data is analyzed when collected.
3. All empirical flags are reviewed and documented; no statistic is misrepresented as psychometric validation.
4. Independent SME reviews and adjudication are recorded.
5. Preview browser/UI QA passes on desktop and mobile.
6. Production smoke QA passes after a controlled release decision.

**Current decision: HOLD.** Runtime score/rationale parity, automated tests, and the dedicated analyzer have been implemented. CI and preview deployment pass on the latest verified code head. Authenticated manual UI QA, real-data calibration, and independent SME review remain release gates.
