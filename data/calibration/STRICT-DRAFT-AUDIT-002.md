# Strict Audit of Five Draft Items — 002

**Status:** AUDITED; three items ready for SME review, two remain in staging pending distractor refinement.  
**Scope:** Five candidates in `PROPOSED-BANK-REVISION-001.md`. This is an AI-assisted editorial and mathematical audit, not human SME approval.

## Executive result

| Draft | Key | Distractor set | Gate |
|---|---|---|---|
| Reverse percentage | 300, correct | Distinct error models; extreme options make it relatively easy | SME review candidate |
| Percentage increase | 15%, correct | Five traceable outcomes after revision | SME review candidate |
| Sequential discount | Rp360.000, correct | Five traceable misconception models | SME review candidate |
| Staggered work rate | 4,29 days, correct | Five traceable wrong models after revision | SME review candidate |
| Disjunctive syllogism | Loket B, correct | Valid alternatives; exclusive premise explicit | SME review candidate |

No alternate correct answer was found in the revised sets. These remain draft questions and need independent SME and pilot review.

## 1. DRAFT-PCT-REV-001 — reverse percentage

**Stem:** Sebanyak 54 berkas merupakan 18% dari seluruh berkas yang diterima sebuah unit. Berapa jumlah seluruh berkas yang diterima unit tersebut?

**Revised options:** A. 9,72 · B. 3 · C. 300 · D. 972 · E. 65,85

**Key:** C (300)

**Solution:** (0,18T=54\), sehingga (T=54/0,18=300).

**Option explanations**
- A (9,72): applies 18% to the known part (54), rather than recovering the whole.
- B (3): divides 54 by 18 but omits the percent conversion factor of 100.
- C: correct inverse-percentage calculation.
- D (972): multiplies 54 by 18, treating the percentage number as a whole-number multiplier.
- E (65,85): divides by 82% (the complement) instead of the stated 18%.

**Ambiguity/quality:** The wording fixes 54 as 18% of the unknown total. Only C satisfies that relation. A, B, D, and E are diagnostically distinct, although their magnitude spread may make elimination too easy. The decimal distractors also signal that they are not plausible counts of whole files; a SME should consider using a context with continuous quantities or replacing these distractors before adoption.

## 2. DRAFT-PCT-CHANGE-001 — percentage increase

**Stem:** Jumlah permohonan yang diproses sebuah unit meningkat dari 240 menjadi 276 dalam satu bulan. Berapa persentase kenaikannya dibandingkan bulan sebelumnya?

**Revised options:** A. 13,04% · B. 15% · C. 36% · D. 115% · E. 0,15%

**Key:** B (15%)

**Solution:** Increase (=276-240=36). The comparison base is the previous value, 240. (36/240×100\%=15\%).

**Option explanations**
- A (13,04%): divides the increase by the new value, (36/276×100\%≈13,04\%\), instead of the previous value.
- B: correct; (36/240×100\%=15\%\).
- C (36%): reports the absolute increase of 36 as though it were a percentage.
- D (115%): reports the new value as a percentage index of the old value, (276/240×100\%=115\%\), rather than the increase alone.
- E (0,15%): calculates the decimal ratio (36/240=0,15\) but labels it as a percentage without multiplying by 100.

**Ambiguity/quality:** “Dibandingkan bulan sebelumnya” establishes the denominator. Only B is the percentage increase. Options A, C, D, and E map to different common errors. Ensure the UI accepts Indonesian decimal commas.

## 3. DRAFT-PCT-SEQUENTIAL-001 — sequential discount

**Stem:** Sebuah perlengkapan kerja berharga Rp500.000 mendapat potongan 20%, kemudian potongan tambahan 10% dari harga setelah potongan pertama. Berapa harga akhirnya?

**Revised options:** A. Rp350.000 · B. Rp360.000 · C. Rp390.000 · D. Rp400.000 · E. Rp450.000

**Key:** B (Rp360.000)

**Solution:** (500.000×0,8×0,9=360.000\).

**Option explanations**
- A (Rp350.000): adds 20% and 10% as if both were deducted from the original price.
- B: correct; the second 10% is applied to Rp400.000.
- C (Rp390.000): incorrectly calculates the second discount as 10% of the first discount amount (Rp100.000), i.e. Rp10.000, then subtracts it from Rp400.000.
- D (Rp400.000): applies only the first discount and omits the second.
- E (Rp450.000): applies only a 10% discount to the original price and omits the first.

**Ambiguity/quality:** The second discount base is explicit. The five options are distinct and each incorrect option has a traceable error model. Only B applies the sequential reductions correctly.

## 4. DRAFT-WORK-STAGGERED-001 — staggered start

**Stem:** Tim A dapat menyelesaikan satu pekerjaan dalam 6 hari dan bekerja sendiri selama 2 hari. Setelah itu, Tim B bergabung. Tim B sendiri dapat menyelesaikan pekerjaan yang sama dalam 8 hari. Jika laju kerja keduanya tetap, berapa lama waktu sejak Tim A mulai hingga pekerjaan selesai?

**Revised options:** A. 3,43 hari · B. 4,29 hari · C. 7,33 hari · D. 6 hari · E. 14 hari

**Key:** B (4,29 hari)

**Solution:** In the first two days A completes (2/6=1/3\), leaving (2/3\). Joint rate is (1/6+1/8=7/24\) job/day. Remaining time is ((2/3)/(7/24)=16/7≈2,29\) days. Total (2+16/7=30/7≈4,29\) days.

**Option explanations**
- A (3,43): assumes both teams worked together from the beginning: (1/(1/6+1/8)=24/7≈3,43\).
- B: correct staggered-start calculation.
- C (7,33): assumes Team A stops contributing when B joins, so the remaining (2/3\) is completed by B alone: (2+(2/3)×8=22/3≈7,33\).
- D (6): ignores Team B's contribution and uses Team A's solo completion time.
- E (14): adds the two solo completion durations (6+8) rather than combining work rates.

**Ambiguity/quality:** The stem says A works alone for two days and B then joins; the clock is explicitly measured from A's start. “Laju kerja tetap” means A continues at the same rate after B joins. Only B follows the stated sequence.

## 5. DRAFT-LOGIC-DISJ-001 — disjunctive syllogism

**Stem:** Sebuah berkas harus diproses melalui loket A atau loket B, dan hanya salah satu dari kedua loket tersebut yang memproses berkas itu. Catatan menunjukkan bahwa berkas tersebut tidak diproses melalui loket A. Kesimpulan yang pasti benar adalah ...

**Revised options**
- A. Berkas diproses melalui kedua loket.
- B. Berkas tidak diproses melalui loket A maupun B.
- C. Berkas diproses melalui loket B.
- D. Loket A tidak beroperasi untuk semua berkas.
- E. Semua berkas diproses melalui loket B.

**Key:** C

**Logical verification:** Let (A\) = this file is processed at A; (B\) = this file is processed at B. The premise says exactly one of A or B processes this file; the fact says (¬A\). Therefore (B\).

**Option explanations**
- A: violates exclusivity and the explicit fact (¬A\).
- B: denies both alternatives despite the premise that one must process this file.
- C: follows by disjunctive syllogism.
- D: generalizes one file's processing result to the operating status of A for all files.
- E: generalizes from this one file to all files.

**Ambiguity/quality:** “Hanya salah satu” explicitly establishes exclusive choice, and “berkas tersebut” maintains the same referent. No conclusion about other files or the general status of either counter follows.

## Adoption gate

All five keys are verified, and the revised options have one defensible answer under the stated premises. This does **not** establish empirical difficulty or distractor effectiveness. Before adoption:
1. Obtain independent SME review, preferably blind to the proposed key.
2. Ask reviewers to explain each distractor's likely misconception and flag any alternative interpretation.
3. Pilot the items and inspect option-selection frequencies; weak distractors should be replaced.
4. Confirm blueprint alignment, language level, and browser option/key alignment.
5. Keep canonical bank untouched until explicit approval.
