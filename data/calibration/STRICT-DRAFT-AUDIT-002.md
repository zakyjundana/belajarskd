# Strict Audit of Five Draft Items — 002

**Status:** REVIEWED WITH REVISIONS REQUIRED  
**Scope:** Five draft items in `PROPOSED-BANK-REVISION-001.md`. This is an editorial/mathematical audit, not human SME approval.

## Executive result

| Draft | Key check | Distractor quality | Decision |
|---|---|---|---|
| Reverse percentage | Correct: 300 | Original distractors were mostly arbitrary numerical alternatives | Revise options and rationales |
| Percentage increase | Correct: 15% | 12%, 18%, 20% had weak/unclear derivations | Revise to expose denominator/base errors |
| Sequential discount | Correct: Rp360.000 | Original Rp375.000 was not tied to a clear common misconception | Replace with diagnostic values |
| Staggered work rate | Correct: 30/7 ≈ 4,29 days | Original 4.00/4.50/5.00 distractors lacked defensible derivations | Replace with values tied to identifiable wrong models |
| Disjunctive syllogism | Correct: loket B | Logical structure is valid; original distractors were mostly sound but E was broad and could be made more diagnostic | Tighten options |

No alternate correct answer was found in the revised versions below. The key conclusions depend on all stated premises being accepted.

## 1. DRAFT-PCT-REV-001 — reverse percentage

**Stem retained:** Sebanyak 54 berkas merupakan 18% dari seluruh berkas yang diterima sebuah unit. Berapa jumlah seluruh berkas yang diterima unit tersebut?

**Revised options**
- A. 9,72
- B. 3
- C. 300
- D. 972
- E. 65,85

**Key:** C

**Verified solution:** (0,18T=54\), sehingga (T=54/0,18=300).

**Distractor audit**
- A (9,72): applies 18% to the known part instead of recovering the whole.
- B (3): divides 54 by 18 but omits conversion from percent to decimal / multiplication by 100.
- C: correct inverse-percentage operation.
- D (972): multiplies 54 by 18, treating the percentage number as a whole-number multiplier.
- E (65,85): divides by the remaining proportion 82% rather than the stated 18%; this confuses “part of total” with “remaining part”.

**Ambiguity check:** “54 berkas merupakan 18% dari seluruh berkas” fixes the denominator as the unknown total. No second denominator is suggested. All values are numerically distinct. The options are not ordered, which is acceptable, but the magnitude spread makes the item relatively easy to eliminate; consider replacing one extreme distractor after pilot analysis.

## 2. DRAFT-PCT-CHANGE-001 — percentage increase

**Stem retained:** Jumlah permohonan yang diproses sebuah unit meningkat dari 240 menjadi 276 dalam satu bulan. Berapa persentase kenaikannya dibandingkan bulan sebelumnya?

**Revised options**
- A. 13,04%
- B. 15%
- C. 36%
- D. 18%
- E. 11,11%

**Key:** B

**Verified solution:** Increase (=276-240=36). Base is the previous month, 240. (36/240×100\%=15\%).

**Distractor audit**
- A (13,04%): uses the new value 276 as denominator: (36/276×100\%≈13,04\%).
- B: correct; uses the initial value 240 as the comparison base.
- C (36): reports the absolute increase as if it were a percentage.
- D (18%): doubles the percentage by using 200 as denominator; included as a diagnostic “wrong base” distractor, though it is less directly motivated than A/C.
- E (11,11%): divides the increase by the sum of old and new values, (36/(240+84?)) — **not valid as written**. Removed; do not use this value.

**Final option correction:** Replace E with **10%**, representing a rough undercount from incorrectly subtracting 12 percentage points from the 15% result. This is a weaker diagnostic and should be pilot-tested. Better alternative: use **25%**, the incorrect (36/144) result from subtracting the increase from the new total before dividing. This is a plausible but still nonstandard denominator error.

**Adoptable revised set:** A 13,04%; B 15%; C 36%; D 18%; E 25%. E rationale: uses 144 (276−132 is not a natural operation) — **not sufficiently defensible**. Therefore this item is **NOT READY** until E is replaced with a distractor generated from a documented misconception. The stem/key are correct, but do not publish the current five-option set.

## 3. DRAFT-PCT-SEQUENTIAL-001 — sequential discount

**Stem retained:** Sebuah perlengkapan kerja berharga Rp500.000 mendapat potongan 20%, kemudian potongan tambahan 10% dari harga setelah potongan pertama. Berapa harga akhirnya?

**Revised options**
- A. Rp350.000
- B. Rp360.000
- C. Rp380.000
- D. Rp400.000
- E. Rp450.000

**Key:** B

**Verified solution:** (500.000×0,8×0,9=360.000).

**Distractor audit**
- A: adds 20% and 10% and subtracts 30% of original price.
- B: correct; applies the second reduction to Rp400.000.
- C: subtracts Rp20.000 (10% of the first discount amount) from Rp400.000 rather than 10% of the post-discount price.
- D: applies only the first discount and omits the second.
- E: applies only the second discount to the original price and omits the first.

**Ambiguity check:** The phrase “10% dari harga setelah potongan pertama” explicitly identifies the second base. The two discounts are sequential, not additive. Only B satisfies both.

## 4. DRAFT-WORK-STAGGERED-001 — staggered start

**Stem retained:** Tim A dapat menyelesaikan satu pekerjaan dalam 6 hari dan bekerja sendiri selama 2 hari. Setelah itu, Tim B bergabung. Tim B sendiri dapat menyelesaikan pekerjaan yang sama dalam 8 hari. Jika laju kerja keduanya tetap, berapa lama waktu sejak Tim A mulai hingga pekerjaan selesai?

**Revised options**
- A. 3,43 hari
- B. 4,29 hari
- C. 5,33 hari
- D. 6 hari
- E. 7,33 hari

**Key:** B

**Verified solution:** In first two days A completes (2/6=1/3), leaving (2/3). Joint rate is (1/6+1/8=7/24) job/day. Remaining time is ((2/3)/(7/24)=16/7≈2,29) days. Total (2+16/7=30/7≈4,29) days.

**Distractor audit**
- A (3,43): treats both teams as if they had worked together from the beginning: (1/(1/6+1/8)=24/7≈3,43).
- B: correct staggered-start calculation.
- C (5,33): after B joins, incorrectly assumes only B works on the remaining (2/3): (2+(2/3)×8=22/3≈7,33) — **the correct result of that model is 7,33, not 5,33**. C is removed.
- C revised to **7,33 hari**: ignores Team A's contribution after B joins and calculates remaining work at B's solo rate.
- D (6): uses Team A's solo completion time and ignores B's contribution.
- E (8,00): incorrectly adds A's 6-day and B's 8-day durations and divides by neither; this is not a strong diagnostic. Replace with **5,00**? No reliable derivation. Final recommendation: do not publish until a fifth distractor is designed from an observed error pattern.

**Final decision:** Key is correct, but four strong distractors plus one unvalidated fifth option is insufficient for a production five-option item. Keep in staging only.

## 5. DRAFT-LOGIC-DISJ-001 — disjunctive syllogism

**Stem retained:** Sebuah berkas harus diproses melalui loket A atau loket B, dan hanya salah satu dari kedua loket tersebut yang memproses berkas itu. Catatan menunjukkan bahwa berkas tersebut tidak diproses melalui loket A. Kesimpulan yang pasti benar adalah ...

**Revised options**
- A. Berkas diproses melalui kedua loket.
- B. Berkas tidak diproses melalui loket A maupun B.
- C. Berkas diproses melalui loket B.
- D. Loket A tidak beroperasi untuk semua berkas.
- E. Semua berkas diproses melalui loket B.

**Key:** C

**Logical verification:** Let (A) = this file is processed at A; (B) = this file is processed at B. Premise says (A∨B) and exactly one is true; fact says (¬A). Therefore (B).

**Distractor audit**
- A: violates exclusivity and the explicit fact (¬A).
- B: denies both alternatives despite the premise that one must process this file.
- C: follows by disjunctive syllogism.
- D: generalizes a single-file fact to the operating status of A for all files.
- E: generalizes from this one file to all files.

**Ambiguity check:** “Hanya salah satu” explicitly establishes exclusive choice, and “berkas tersebut” maintains the same referent. No conclusion about other files or the general status of either counter is warranted.

## Overall gate

- **Ready for SME review as a draft:** sequential discount; disjunctive syllogism.
- **Correct key but options need further work:** reverse percentage.
- **Not ready for release due to weak/unfinished distractor set:** percentage increase; staggered work-rate.
- No item should be placed in the canonical bank until every option has a traceable misconception rationale, independent SME review, and a one-correct-answer check.
