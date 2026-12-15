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


## Additional source files located in the project Library

The earlier generic reference to an uploaded PDF can now be narrowed to these available source documents:

- `soal TWK CPNS.pdf` — 31 pages.
- `soal TKP CPNS PDF.pdf` — 48 pages.

A sample read of the opening pages confirms that these are not merely syllabus documents: they contain complete questions, answer options, answer keys, and explanations. Some TWK items also contain news/article excerpts attributed in the PDF to third-party publishers such as Kompas, CNN Indonesia, and Kumparan. Therefore, the PDFs must be treated as source material with rights that require separate review, not as automatically reusable content.

The Batch 01 source-policy statement says the uploaded PDF was used only for competency coverage, reasoning patterns, and explanation detail, with new wording, scenarios, data, options, and explanations. That statement is consistent with a possible `reference_only` workflow, but a full comparison against the PDF pages is still required before clearing any item.

A search for several sampled exact phrases from the opening pages of the PDFs did not find those phrases in the GitHub default-branch code search results. This is only a narrow sample check; it is not a complete similarity or plagiarism audit and does not establish clearance for the full bank.

The repository itself contains the canonical master at `data/BelajarSKD_QuestionBank_v3_draft.json` (1,100 questions) and the generated website payload at `data/bank.json` (1,030 items); `tools/convert_bank.py` documents the conversion path. These tracked files are available for structural and editorial inspection. What remains unavailable or undocumented is the complete source history and item-level mapping to the original external materials behind the 1,100-question bank, including any separate ZIP/source artifacts mentioned in earlier workflow notes. The presence of the tracked dataset does not establish whether its content is original, adapted, or reproduced. The dataset therefore remains **pending provenance review** and must not be treated as reusable/open content until its source history and rights are established.

## Source-document handling decision

- Do not copy the source PDFs, their question text, answer keys, or explanations into an open content bundle unless redistribution rights are confirmed.
- Use source PDFs for factual/competency reference only where the work is independently authored and does not reproduce protected expression.
- If a question is substantially copied or adapted from a source with unclear permissions, exclude it from the reusable release or obtain permission.
- Keep attribution to the original news publisher when a factual excerpt is used, and verify whether the excerpt itself may be reproduced.
- The current audit has not yet completed an item-by-item comparison of all 1,100 master questions against the located source PDFs or established rights for the tracked 1,100-question master and its 1,030-item `bank.json` payload.


## Direct sample inspection — source PDFs vs. Batch 01

A direct read of the source PDFs confirms the following:

- `soal TWK CPNS.pdf` contains full TWK items with five answer choices, keyed answers, and lengthy explanations. Its opening sample concerns respectful treatment of the national flag and cites UU No. 24 Tahun 2009. The same PDF includes other explanatory material and third-party article excerpts.
- `soal TKP CPNS PDF.pdf` contains full situational TKP items, five choices, keyed answers, and option-by-option scoring rationales. Its opening sample concerns a public official receiving farmers who have just come from the field.
- The inspected opening samples are not verbatim matches for the first Batch 01 TWK and TKP items reviewed. Batch 01's opening TWK sample concerns cross-district river pollution; its TKP sample set includes other workplace scenarios. This is limited to the samples inspected and does not establish that all 30 Batch 01 items are independent.
- The tracked repository versions of `data/BelajarSKD_QuestionBank_v3_draft.json`, `data/bank.json`, and `tools/convert_bank.py` are available and can be inspected. The missing evidence is not the dataset itself: it is the complete external source history, item-level source mapping, and any separate original ZIP/source artifacts needed to establish provenance and rights.

**Audit consequence:** keep Batch 01, Batch 02, legacy questions, and the larger 1,100-question dataset at `pending` for reusable-content clearance. The source PDFs are confirmed to contain substantial question-and-answer expression, so they cannot be treated as harmless syllabus-only references. A full item-level comparison and rights review remain necessary. No finding in this section grants permission or establishes legal clearance.
