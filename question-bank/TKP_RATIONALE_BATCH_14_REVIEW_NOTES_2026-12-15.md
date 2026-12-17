# TKP Rationale Batch 14 — Set 09 final and Set 10 (15 December 2026)

**Canonical source:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Runtime output:** `data/bank.json`  
**Status:** first-pass editorial rationale; not SME-certified or independently reviewed.  
**Score changes:** none.

## Completed coverage

- Set 09 items 021–045: 25 items × five item-specific explanations = 125 rationales.
- Set 10 items 001–045: 45 items × five item-specific explanations = 225 rationales.
- Total added in this batch: **70 items / 350 A–E rationales**.
- Canonical TKP rationale coverage increased from 380/450 to **450/450**.
- Runtime compact bank now exposes five score rationales for **450/450** TKP items.
- All 450 original score maps were preserved. Rationales follow the existing option-to-score mapping and do not certify that the mapping is correct.
- All items retain `review_status: perlu_tinjauan_SME`.

## Editorial approach

Each score explanation is tied to the actual option and scenario. The rationale distinguishes, where relevant:

- direct resolution from a partial or passive response;
- procedural compliance from shortcutting or unauthorized access;
- integrity, privacy, security, fairness, accessibility and accountability;
- constructive collaboration from transferring responsibility;
- protected belief, peaceful criticism and lawful political expression from concrete violence, threats or discriminatory incitement.

The anti-radicalism rationales explicitly avoid treating religion, ethnicity, clothing, peaceful criticism, private belief, lawful political advocacy, or merely viewing content as proof of radicalism. Escalation is framed around concrete conduct, credible threats, or evidence that warrants authorized review. No vigilante action, doxing, unauthorized surveillance, or public exposure is recommended.

## Calibration flags — review before treating scores as final

These are **questions for reviewer scrutiny**, not automatic score changes.

| Item / option | Existing score | Reason for scrutiny |
|---|---:|---|
| SET09-TKP-026 A | 4 | Asking the purpose of a personal flash drive does not establish data-access authority. |
| SET09-TKP-027 B | 4 | Creating a personal email account for official work may conflict with institutional account and records policy. |
| SET09-TKP-028 B | 4 | Sending raw data without format checks may cause invalid or misleading integration. |
| SET09-TKP-030 A | 1 | Criticism of an internal policy on social media should not be penalized automatically without checking confidentiality, conduct and context. |
| SET09-TKP-031 A | 4 | Cancelling a long-planned family event without first discussing delegation or written input may be an unnecessarily costly response. |
| SET09-TKP-034 B | 4 | Estimates in an incomplete report must be clearly identified; otherwise readers may mistake them for verified facts. |
| SET09-TKP-038 B | 5 | Reporting an account to law enforcement should depend on concrete threats, recruitment or support for violence, not merely a controversial opinion. |
| SET09-TKP-040 D | 2 | Verify the organization's official legal status and avoid engaging directly with recruiters. |
| SET09-TKP-044 D | 5 | The phrase “wajib diperangi” needs contextual review to distinguish a credible call to violence from rhetoric or religious/political expression. |
| SET09-TKP-045 B | 1 | Delaying a prevention program may be a planning weakness, but score 1 may be disproportionate without urgency or harm context. |
| SET10-TKP-004 E | 1 | Mandatory weekend training raises questions about work schedules, notice, compensation and lawful assignment. |
| SET10-TKP-008 E | 2 | Rejecting an NGO because it criticizes government risks conflating legitimate criticism with partner suitability. |
| SET10-TKP-016 B | 5 | Attendance and support at a religious event must remain voluntary and respectful of different beliefs. |
| SET10-TKP-018 C | 2 | A more urgent work assignment may justify not joining gotong royong; the stem lacks workload context. |
| SET10-TKP-021 E | 3 | Customary resolution can be appropriate; formal legal channels should not be treated as the only valid route for every minor dispute. |
| SET10-TKP-024 D | 3 | Reporting location spoofing may be justified, but a proportionate response and evidence threshold should be clarified. |
| SET10-TKP-030 A | 4 | Recording in a public service area is not automatically unlawful; privacy, confidential data, harassment and defamation must be distinguished. |
| SET10-TKP-038 E | 5 | A student's refusal to salute a flag requires a proportionate, educational response that respects dignity and religious freedom. |
| SET10-TKP-040 D | 5 | Fact-checking a false claim is appropriate, but criticism of government must not be conflated with hoaxes or violence. |
| SET10-TKP-041 A | 5 | The legal label “makar” requires context and legal elements; peaceful dissent or criticism must not be treated as an automatic threat. |
| SET10-TKP-045 D | 5 | Peaceful advocacy for political change must be distinguished from incitement to violence or unlawful conduct; do not overstate legal consequences. |

## Validation

Latest completed CI for the rationale and runtime synchronization pass:

- 203 automated tests passed; 0 failed.
- Canonical source and compact runtime bank: 1,100/1,100 aligned.
- TKP score maps: 450/450.
- Canonical TKP A–E rationales: 450/450.
- Runtime TKP A–E rationales: 450/450.
- Converter reproducibility: passed.
- Canonical and runtime audit steps: passed.

A later audit-script correction makes the remaining rationale gap count dynamic and records the other open release gates separately.

## Still open

1. SME review of all 450 TKP rationales and score ladders.
2. Blind independent review of 450 TKP items by at least two qualified reviewers.
3. Reconciliation of 59 canonical-versus-alternative score differences after blind responses are locked.
4. Human review of all 650 TWK/TIU option explanations.
5. Authenticated E2E Preview and real-response pilot with consent and privacy safeguards.

**Keep PR #37 Draft. Do not merge or deploy Production based only on automated coverage.**
