# Full-Content Review — 23 Redundancy Candidates (V7)

**Status:** AI-assisted full-content audit; not independent human SME validation.  
**Source bank:** `data/bank.json`, branch `feat/question-bank-validator-v7`, blob SHA `21aabe08ada7739bc7b1d2915a79434594aecfff`.  
**Scope:** 23 candidate pairs, 37 unique question IDs. All five options, key positions, option explanations, main solutions, and relevant arithmetic/figural/logical rules were inspected.

## Executive result

- **No incorrect answer key found** among the 23 pairs.
- Percentage and work-rate answers are mathematically correct.
- Direction-series answer symbols match the displayed sequences, but **SME-V7-013 contains a direction-wording error**: the explanation says counterclockwise although the sequence advances clockwise on the compass.
- The matrix pair SME-V7-018 uses the same cyclic three-symbol rule with only symbol substitution.
- The four modus-tollens pairs (024, 027, 029, 031) have correct conclusions but repeat the same logical skeleton.
- Many percentage distractor explanations merely restate the correct result and do not explain the misconception behind each wrong option.
- The 23 pair records share source items: there are 37 unique questions, so pair count must not be mistaken for 46 separate items.

## Findings by family

### 1. Percentage — 12 pair records

Pairs: 001, 002, 005, 006, 007, 008, 009, 010, 012.

**Calculation verification:** every keyed answer equals the stated percentage:
- 15% of 260 = 39; 320 = 48; 440 = 66; 280 = 42; 300 = 45; 360 = 54.
- 25% of 304 = 76; 440 = 110; 404 = 101; 320 = 80.
- 35% of 340 = 119; 440 = 154; 520 = 182.

**Quality findings**
- Keys and main explanations are correct.
- Most distractor explanations say only that the option differs from the calculated result. They do not identify likely errors such as applying 15 instead of 15%, using the complement, or arithmetic slips.
- One explanation in `SKD26-SET05-TIU-004` says “berkas atau permohonan”; “permohonan” is inconsistent with the stem's object.
- Repeated source links (for example SET01-TIU-004 and SET01-TIU-006) appear in several candidate pairs. This is one overlapping item family, not independent evidence from every pair.

**Recommendation:** retain one or two calibrated examples per percentage sub-skill, including at least one non-trivial mental calculation. Redesign the remaining items with different contexts or operations (e.g. reverse percentage, percentage change, compare parts, sequential discounts) rather than only swapping the base number. Rewrite distractors from identifiable misconceptions and make each option explanation explain its own error.

### 2. Work-rate — 3 pair records

Pairs: 003, 004, 011.

**Calculation verification**
- 1/(1/5+1/6) = 30/11 ≈ 2.73 days.
- 1/(1/6+1/8) = 48/14 ≈ 3.43 days.
- 1/(1/4+1/6) = 2.40 days.
- 1/(1/6+1/17) = 102/23 ≈ 4.43 days.
- 1/(1/5+1/7) = 35/12 ≈ 2.92 days.
- 1/(1/2+1/5) = 10/7 ≈ 1.43 days.

All reviewed keys and rounded results are correct.

**Quality findings**
- Same underlying algorithm throughout: add individual rates, then take the reciprocal.
- Some values create slightly more involved fractions, but the item still tests the same core procedure.
- Distractor explanations use a reverse-check calculation but do not diagnose common errors such as adding completion times, averaging times, or using only the faster/slower worker's rate.

**Recommendation:** retain a basic example and a genuinely harder variant. Redesign others to test distinct work-rate reasoning (work portions, staggered starts, changing rates, or a worker joining/leaving), with fresh options and step-specific explanations.

### 3. Direction rotation — 6 pair records

Pairs: 013, 015, 016, 017, 019, 020.

**Key verification:** all keyed symbols continue the displayed 45-degree rotation sequences.

**Defect:** in both items of pair 013 (`SKD26-SET09-TIU-032`, `SKD26-SET10-TIU-032`), the displayed sequences move clockwise on the compass, but the solution and keyed-option explanation call the movement “berlawanan arah jarum jam”. The next symbols are correct; the direction label is not.

**Quality findings**
- Most items differ only by starting position/phase, while retaining the same one-step rotation rule.
- Several candidate pairs share an identical source item, so these edges overlap.
- Distractor explanations mostly repeat the same rule and answer; they do not explain why each distractor breaks the rotation.

**Recommendation:** correct pair 013's direction wording. Keep a small number of rotation examples with varied starting points only if used as deliberate practice progression; for a more diverse bank, replace duplicates with different figural rules (alternating rotation, reflection, changing angle, or multi-step cycles). Each new rule must be independently verified.

### 4. Cyclic matrix — 1 pair record

Pair: 018 (`SKD26-SET04-TIU-035` and `SKD26-SET09-TIU-035`).

Both keys (C) are correct. Both matrices use the same cyclic shift of three symbols; the symbols change but the rule, layout, missing-cell position, and reasoning are identical.

**Recommendation:** retain one as the canonical pattern and redesign the other around a materially different matrix rule. Replace distractors so they represent plausible rule-confusion, not merely unrelated symbols.

### 5. Conditional logic / modus tollens — 4 pair records

Pairs: 024, 027, 029, 031.

All keyed conclusions are correct under the stated conditional:
`P → Q; ¬Q; therefore ¬P`.

**Quality findings**
- All four pairs repeat the same logical skeleton and near-identical distractor concepts.
- Context nouns (participant, product, audit report, priority program, risk map, archive, proposal) change, but the reasoning demand does not.
- Some explanations are generic (“objek dalam soal”) where the specific subject should be named.
- In pair 027, the antecedent and consequent are worded with different objects (audit report examined → findings published); this is logically valid as stated, but the referents should be made explicit and parallel.

**Recommendation:** retain one clean modus-tollens exemplar. Redesign other items to cover distinct valid inference forms or multi-premise reasoning, with no accidental invalid inference as the keyed answer. Make P and Q explicit and ensure every explanation refers to the exact object and consequence in the stem.

## Pair-level audit register

### SME-V7-001
- **A:** `SKD26-SET01-TIU-004` — key E: 39
- **B:** `SKD26-SET05-TIU-004` — key C: 48
- **Audit:** Kunci E (39) dan C (48) benar; 15%×260=39 dan 15%×320=48. Pembahasan utama akurat. Distraktor A–D pada soal A mengulang alasan yang sama tanpa menjelaskan miskonsepsi; pembahasan opsi C soal B menyebut 'berkas atau permohonan', padahal konteksnya berkas. Nilai berbeda tetapi konstruk identik.

### SME-V7-002
- **A:** `SKD26-SET01-TIU-006` — key E: 76
- **B:** `SKD26-SET09-TIU-006` — key E: 110
- **Audit:** Kunci E pada keduanya benar: 25%×304=76 dan 25%×440=110. Semua opsi memiliki satu jawaban benar. Pembahasan opsi salah hanya mengulang hasil benar, bukan menjelaskan sumber kesalahan tiap distraktor. Perubahan angka tidak menambah langkah.

### SME-V7-003
- **A:** `SKD26-SET03-TIU-015` — key A: 2,73 hari
- **B:** `SKD26-SET03-TIU-016` — key A: 3,43 hari
- **Audit:** Kunci A pada keduanya benar: 30/11≈2,73 hari dan 48/14≈3,43 hari. Formula laju gabungan tepat. Pembahasan opsi salah memakai uji balik waktu×laju, tetapi tidak mengidentifikasi miskonsepsi spesifik; angka hasil pembulatan cukup konsisten.

### SME-V7-004
- **A:** `SKD26-SET01-TIU-016` — key E: 2,40 hari
- **B:** `SKD26-SET01-TIU-018` — key B: 4,43 hari
- **Audit:** Kunci E (2,40) dan B (4,43) benar: 1/(1/4+1/6)=2,40; 1/(1/6+1/17)=102/23≈4,43. Rumus soal B tepat. Bentuk dan prosedur sama; angka 17 membuat pecahan sedikit lebih kompleks, tetapi belum cukup membedakan konstruk.

### SME-V7-005
- **A:** `SKD26-SET01-TIU-004` — key E: 39
- **B:** `SKD26-SET10-TIU-004` — key B: 66
- **Audit:** Kunci E (39) dan B (66) benar: 15%×260=39 dan 15%×440=66. Soal pertama identik dengan sumber A yang juga muncul pada pasangan 001 dan 012. Ini satu keluarga item berulang, bukan tiga temuan independen.

### SME-V7-006
- **A:** `SKD26-SET01-TIU-008` — key E: 119
- **B:** `SKD26-SET06-TIU-008` — key B: 154
- **Audit:** Kunci E (119) dan B (154) benar: 35%×340=119 dan 35%×440=154. Penjelasan dan perhitungan utama benar; distraktor dijelaskan dengan pola template yang sama, tanpa alasan miskonsepsi. Konstruk identik dengan pasangan 007.

### SME-V7-007
- **A:** `SKD26-SET01-TIU-008` — key E: 119
- **B:** `SKD26-SET08-TIU-008` — key C: 182
- **Audit:** Kunci E (119) dan C (182) benar: 35%×340=119 dan 35%×520=182. Source A sama dengan pasangan 006. Dua variasi angka tetap menguji operasi tunggal yang sama.

### SME-V7-008
- **A:** `SKD26-SET02-TIU-004` — key B: 42
- **B:** `SKD26-SET03-TIU-004` — key A: 45
- **Audit:** Kunci B (42) dan A (45) benar: 15%×280=42 dan 15%×300=45. Pembahasan utama akurat; distraktor hanya dinyatakan tidak sama dengan hasil, tanpa penjelasan kesalahan hitung yang mungkin. Variasi angka tidak mengubah tugas.

### SME-V7-009
- **A:** `SKD26-SET01-TIU-006` — key E: 76
- **B:** `SKD26-SET07-TIU-006` — key C: 101
- **Audit:** Kunci E (76) dan C (101) benar: 25%×304=76 dan 25%×404=101. Source A sama dengan pasangan 002 dan 010. Seluruhnya operasi persentase satu langkah.

### SME-V7-010
- **A:** `SKD26-SET01-TIU-006` — key E: 76
- **B:** `SKD26-SET02-TIU-006` — key B: 80
- **Audit:** Kunci E (76) dan B (80) benar: 25%×304=76 dan 25%×320=80. Source A sama dengan pasangan 002 dan 009. Pembahasan ringkas soal B tetap benar; variasi angka saja.

### SME-V7-011
- **A:** `SKD26-SET02-TIU-016` — key B: 2,92 hari
- **B:** `SKD26-SET02-TIU-018` — key C: 1,43 hari
- **Audit:** Kunci B (2,92) dan C (1,43) benar: 1/(1/5+1/7)=35/12≈2,92; 1/(1/2+1/5)=10/7≈1,43. Formula dan pembulatan tepat. Prosedur sama; perbedaan angka mengubah kompleksitas aritmetika, bukan konstruk.

### SME-V7-012
- **A:** `SKD26-SET01-TIU-004` — key E: 39
- **B:** `SKD26-SET07-TIU-004` — key B: 54
- **Audit:** Kunci E (39) dan B (54) benar: 15%×260=39 dan 15%×360=54. Source A sama dengan pasangan 001 dan 005. Ini pengulangan keluarga persentase 15%.

### SME-V7-013
- **A:** `SKD26-SET09-TIU-032` — key D: ↘
- **B:** `SKD26-SET10-TIU-032` — key A: →
- **Audit:** Kunci D (↘) dan A (→) cocok dengan rotasi 45° searah jarum jam secara visual? Koreksi orientasi: urutan ↖→←→↙→↓→↘ dan ←→↙→↓→↘→→ bergerak searah jarum jam pada kompas. Namun pembahasan bank menyebut 'berlawanan arah jarum jam'; label arah pada pembahasan terbalik. Jawaban simbol tetap benar, tetapi penjelasan aturan harus dikoreksi.

### SME-V7-015
- **A:** `SKD26-SET01-TIU-032` — key E: ↓
- **B:** `SKD26-SET03-TIU-032` — key A: ←
- **Audit:** Kunci E (↓) dan A (←) benar untuk rotasi 45° searah jarum jam. Opsi dan penjelasan kunci sesuai. Template dan aturan sama dengan pasangan 017, 019, 020; hanya fase awal deret berbeda.

### SME-V7-016
- **A:** `SKD26-SET05-TIU-032` — key E: ↑
- **B:** `SKD26-SET06-TIU-032` — key C: ↗
- **Audit:** Kunci E (↑) dan C (↗) benar untuk rotasi 45° searah jarum jam. Penjelasan konsisten. Pasangan ini memakai aturan yang sama dengan deret arah lain; hanya titik awalnya berubah.

### SME-V7-017
- **A:** `SKD26-SET02-TIU-032` — key C: ↙
- **B:** `SKD26-SET03-TIU-032` — key A: ←
- **Audit:** Kunci C (↙) dan A (←) benar untuk rotasi 45° searah jarum jam. Source B identik dengan source B pada pasangan 015. Pair ini memperkuat bahwa satu item yang sama dibandingkan berulang dalam kandidat pack.

### SME-V7-018
- **A:** `SKD26-SET04-TIU-035` — key C: △
- **B:** `SKD26-SET09-TIU-035` — key C: ○
- **Audit:** Kunci C pada keduanya benar: matriks pertama melengkapi △, kedua ○. Kedua item memakai struktur matriks siklik 3 simbol yang identik; simbol berubah, aturan dan posisi jawaban sama. Pembahasan kunci benar, tetapi opsi salah menjelaskan jawaban dengan template berulang.

### SME-V7-019
- **A:** `SKD26-SET01-TIU-032` — key E: ↓
- **B:** `SKD26-SET07-TIU-032` — key D: →
- **Audit:** Kunci E (↓) dan D (→) benar untuk rotasi 45° searah jarum jam. Pembahasan sesuai. Source A sama dengan source A pada pasangan 015; variasi posisi awal bukan variasi kompetensi.

### SME-V7-020
- **A:** `SKD26-SET03-TIU-032` — key A: ←
- **B:** `SKD26-SET04-TIU-032` — key A: ↖
- **Audit:** Kunci A (←) dan A (↖) benar untuk rotasi 45° searah jarum jam. Penjelasan sesuai. Item memakai pola rotasi yang sama dengan pasangan 015–017 dan 019.

### SME-V7-024
- **A:** `SKD26-SET05-TIU-021` — key E: Peserta tersertifikasi belum diperiksa
- **B:** `SKD26-SET06-TIU-021` — key A: Produk lokal belum diperiksa
- **Audit:** Kunci E dan A benar: P→Q, ¬Q, maka ¬P (modus tollens). Distraktor tidak valid sebagai kesimpulan dan pembahasan umumnya tepat. Namun pilihan 'peserta tersertifikasi belum diperiksa' sebaiknya menyebut 'peserta tersebut' agar referen tunggal lebih jelas. Struktur item berulang dengan pasangan 027, 029, 031.

### SME-V7-027
- **A:** `SKD26-SET07-TIU-021` — key E: Laporan audit belum diperiksa
- **B:** `SKD26-SET09-TIU-021` — key E: Program prioritas belum diperiksa
- **Audit:** Kunci E pada keduanya benar menurut modus tollens. Pembahasan opsi A–E konsisten secara logis. Pada source A, premis menyebut temuan tidak diterbitkan, lalu kesimpulan menyebut laporan audit belum diperiksa; inferensi valid hanya karena relasi P→Q dinyatakan eksplisit. Redaksi bisa dibuat lebih paralel dan objek P/Q lebih eksplisit.

### SME-V7-029
- **A:** `SKD26-SET06-TIU-021` — key A: Produk lokal belum diperiksa
- **B:** `SKD26-SET10-TIU-021` — key B: Peta risiko belum diperiksa
- **Audit:** Kunci A dan B benar menurut modus tollens. Kedua soal merupakan template yang sama; source A identik dengan source B pasangan 024. Opsi dan pembahasan hanya mengubah nama objek dan urutan opsi. Tidak menambah konstruk.

### SME-V7-031
- **A:** `SKD26-SET01-TIU-021` — key A: Arsip digital belum diperiksa
- **B:** `SKD26-SET03-TIU-021` — key A: Proposal layak belum diperiksa
- **Audit:** Kunci A pada keduanya benar menurut modus tollens. Pembahasan utama benar; source A memakai penjelasan sangat generik ('objek dalam soal') sedangkan source B menyebut proposal secara spesifik. Samakan spesifisitas pembahasan dan perjelas hubungan antara objek diperiksa dan dokumen terbit.

## Recommended revision disposition

| Family | Keep | Redesign / replace | Immediate correction |
|---|---|---|---|
| Percentage | 1–2 representative items per distinct sub-skill | Numeric-only clones; strengthen distractors | Fix “permohonan” wording |
| Work-rate | Basic + one challenge item | Same-formula variants | Improve misconception-based distractors |
| Direction | Small progression set | Starting-phase-only clones | Correct direction wording in pair 013 |
| Matrix | One cyclic-shift exemplar | Symbol-substitution clone | Diversify matrix rule |
| Modus tollens | One clear exemplar | Context-only clones | Clarify referents and specific explanations |

**Do not delete or overwrite canonical items automatically.** Apply revisions only after item-owner approval and a new review of all changed stems, options, keys, explanations, and browser runtime rendering. This audit does not establish human SME agreement or production threshold calibration.
