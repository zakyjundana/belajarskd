# Preliminary content provenance audit

**Audit scope:** repository content visible on the `main` branch at the time this audit was prepared.  
**Purpose:** identify which content may be considered for a future reusable-content release.  
**Important:** this is a preliminary file-level audit, not legal clearance and not item-by-item verification. No content is granted a new reuse license by this document.

## Classification rules

- `original`: created by Belajar SKD contributors; ownership and contributor permissions still need confirmation before licensing.
- `adapted`: transformed from an identifiable source; the source must permit adaptations and redistribution.
- `reproduced`: copied or substantially reproduced; redistribution permission must be explicit.
- `reference_only`: source used to verify facts or competency scope, while the protected expression is independently written.
- `pending`: evidence is insufficient to assign a reuse-cleared classification. Pending items must not be included in a reusable content release.

## Preliminary inventory

| Repository path / content group | Evidence found in repository | Provisional classification | Reuse decision |
|---|---|---|---|
| `question-bank/batch-01.js` | File header says question content was authored for Belajar SKD. Its `source_policy` says an uploaded PDF was used only for competency scope, reasoning patterns, and explanation detail; scenarios, wording, data, options, and explanations were newly written. The PDF identity, license, and item-level mapping are not recorded in the file. | `original` with `reference_only` source use, pending provenance evidence | `pending`; preserve the source note, identify the PDF and verify no protected expression was carried over. |
| `question-bank/batch-02.js` | File header calls it an original question bank/editorial batch. The header alone does not identify sources, source licenses, or item-level provenance. | `pending` | `pending`; add item-level source records or a contributor declaration and verify against source materials. |
| `index.html` legacy question bank | Existing legacy questions are referenced by `question-bank/legacy-tiu-rationales.js`, whose header describes them as original. The original source history and contributor/author evidence are not established by that note alone. | `pending` (claimed original; not independently verified) | `pending`; identify original author/source history before granting reuse. |
| `question-bank/batch-02-editorial-explanations.js` | Editorial documentation says explanations are internally drafted and AI-assisted; it explains existing questions and does not establish rights in the underlying questions. | `pending` pending confirmation of contributor/AI workflow and underlying question rights | `pending`; review separately from the question text. |
| `question-bank/legacy-tiu-rationales.js`, `question-bank/legacy-tkp-rationales.js` | Headers describe the rationales as authored for existing questions; this does not establish ownership of the underlying questions or complete contributor provenance. | `pending` | `pending`; verify authorship and rights separately from the question bank. |
| `question-bank/*TKP*CALIBRATION*.md`, `question-bank/TKP_SCORE_CONSISTENCY_AUDIT.md`, `question-bank/tkp-score-review.json` | Audit notes cite KepmenPANRB No. 674 Tahun 2026 for the competency framework and score range, and explicitly state that official item-level TKP weights are not published there; score ladders are editorial judgments. | `original` editorial analysis plus `reference_only` legal framework, pending source/license review | `pending`; retain official-source citation and do not describe editorial scores as official government keys. |
| `content/articles/*.md` | Articles are editorial learning content. At least the SKD overview article cites KepmenPANRB No. 674 Tahun 2026 for format and thresholds. Other article-level sources need individual inspection. | Mixed: likely original editorial text plus `reference_only` sources; item-level status pending | `pending` per article until each factual source, author, and any reused expression is recorded. |
| `migrations/*.sql`, application source, tests, scripts | Software/database implementation files, rather than educational learning content. | Software; apply root MIT only to project-owned work | MIT for project-owned code; third-party code and dependencies retain their own licenses. |
| Images, fonts, logos, illustrations, and other media | Not comprehensively inventoried in this pass. | `pending` | Do not include in a reusable asset bundle until each asset's license is recorded. |

## Findings

1. The repository already contains some useful provenance statements, especially the explicit source policy in Batch 01 and the note that TKP item-level weights are editorial judgments rather than official government answer keys.
2. These statements are useful evidence but are not, by themselves, complete legal clearance. The source PDF for Batch 01, author/contributor history for legacy questions, and item-level provenance for Batch 02 remain undocumented.
3. A government regulation or official publication may be used as a factual/legal reference, but that does not automatically permit copying the document's protected expression, layout, diagrams, or third-party attachments.
4. No blanket content license should be applied to the question bank, explanations, articles, or media at this stage.
5. Items with unknown or unverified rights must remain excluded from any content package advertised as reusable.

## Required next steps

- Record the identity and exact URL/title of the source PDF mentioned in Batch 01; verify its terms and confirm the questions are independently worded.
- Establish who authored/contributed Batch 02 and the legacy question bank, and inspect their source materials or creation records.
- Add item-level provenance metadata to questions and articles: `content_origin`, `source_name`, `source_url`, `source_type`, `license`, `attribution`, `reuse_allowed`, and `review_status`.
- Review every external source and media asset before marking `reuse_allowed: true`.
- Only after clearance, create a separately licensed reusable-content export. Keep uncleared items in the application if appropriate, but do not include them in that export.

## Status vocabulary

- `cleared`: source, license/permission, attribution, and reuse scope verified.
- `pending`: evidence or permission needs review; not reusable yet.
- `excluded`: reuse is prohibited, permission is unavailable, or rights are incompatible with the planned release.

This audit does not constitute legal advice or a guarantee that any item is free of third-party rights.
