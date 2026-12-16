# Proposed Bank Revision 001 — 37 item IDs / 23 candidate pairs

**Status:** DRAFT — NOT APPLIED TO CANONICAL BANK  
**Basis:** `full-content-review-001.json`, `ai-substantive-review-001.json`, and canonical `data/bank.json` (source SHA `21aabe08ada7739bc7b1d2915a79434594aecfff`).  
**Scope:** 37 unique item IDs across five families. The 23 pair rows overlap and must not be treated as 46 independent questions.

## Guardrails

- No canonical question, key, explanation, TKP score, database record, migration, or runtime data is changed by this proposal.
- Existing keys were found mathematically/logically correct in the audited pairs; this is a redundancy and quality redesign, not a key-correction batch.
- The direction pair SME-V7-013 is explicitly retained as valid counterclockwise rotation; no correction is proposed for its direction.
- Replacement drafts below are new candidates only. They require independent SME review, answer-key verification, distractor review, and runtime QA before any canonical adoption.
- Human SME labels remain pending. This AI-authored proposal is not a gold-standard annotation.

## Family-level disposition

### 1. Numerical — percentages (13 IDs)

IDs:
- `SKD26-SET01-TIU-004`
- `SKD26-SET05-TIU-004`
- `SKD26-SET01-TIU-006`
- `SKD26-SET09-TIU-006`
- `SKD26-SET10-TIU-004`
- `SKD26-SET01-TIU-008`
- `SKD26-SET06-TIU-008`
- `SKD26-SET08-TIU-008`
- `SKD26-SET02-TIU-004`
- `SKD26-SET03-TIU-004`
- `SKD26-SET07-TIU-006`
- `SKD26-SET02-TIU-006`
- `SKD26-SET07-TIU-004`

**Finding:** Every item asks for a direct one-step percentage of a total. Values and percentage rates vary, but the tested operation does not. All checked keys are correct; distractor rationales frequently repeat the correct calculation rather than diagnosing likely errors.

**Proposal:** Retain at most two direct-percentage exemplars across the whole bank (one friendly fraction such as 25%, one less immediate rate such as 15% or 35%). Convert the remaining slots into distinct skills: reverse percentage (recover the whole), percentage increase/decrease, comparing percentage points with relative change, and sequential percentage changes. Do not merely change the total or rate. Build distractors from identifiable errors (using the percentage as a whole number, subtracting rather than multiplying, reversing the base, adding sequential discount rates).

### 2. Numerical — combined work rates (6 IDs)

IDs:
- `SKD26-SET03-TIU-015`
- `SKD26-SET03-TIU-016`
- `SKD26-SET01-TIU-016`
- `SKD26-SET01-TIU-018`
- `SKD26-SET02-TIU-016`
- `SKD26-SET02-TIU-018`

**Finding:** All use the same simultaneous constant-rate formula, (1/(1/a+1/b)). Keys and rounding are correct; different day counts mostly alter arithmetic difficulty.

**Proposal:** Retain one basic simultaneous-work item and one challenge item. Redesign the remaining slots to test staggered starts, a worker joining/leaving, partial completion before a rate change, or work completed in specified portions. State clearly whether rates remain constant and whether the clock starts at the first worker's start or when both begin.

### 3. Figural — compass rotation (9 IDs)

IDs:
- `SKD26-SET09-TIU-032`
- `SKD26-SET10-TIU-032`
- `SKD26-SET01-TIU-032`
- `SKD26-SET03-TIU-032`
- `SKD26-SET05-TIU-032`
- `SKD26-SET06-TIU-032`
- `SKD26-SET02-TIU-032`
- `SKD26-SET07-TIU-032`
- `SKD26-SET04-TIU-032`

**Finding:** These are phase-shifted versions of one-step 45-degree compass rotation. Keys and direction explanations are consistent. Pair SME-V7-013 is a correct counterclockwise sequence and is not an error.

**Proposal:** Retain one clockwise and, if needed for progression, one counterclockwise exemplar. Redesign remaining items around materially different transformations: alternating clockwise/counterclockwise turns, changing angular increments, reflection across a stated axis, or a two-step operation cycle. Avoid ambiguous sequences where multiple rules fit the visible terms.

### 4. Figural — 3-symbol cyclic matrix (2 IDs)

IDs:
- `SKD26-SET04-TIU-035`
- `SKD26-SET09-TIU-035`

**Finding:** Same Latin-square/cyclic-shift structure with symbol substitutions. Both keys are correct.

**Proposal:** Retain one cyclic matrix. Redesign the other using a different, explicitly inferable rule (e.g. row-wise count progression or a consistent union/intersection of simple shapes), ensuring every row and column supports the same rule and no alternative answer is equally defensible.

### 5. Verbal — modus tollens (7 IDs)

IDs:
- `SKD26-SET05-TIU-021`
- `SKD26-SET06-TIU-021`
- `SKD26-SET07-TIU-021`
- `SKD26-SET09-TIU-021`
- `SKD26-SET10-TIU-021`
- `SKD26-SET01-TIU-021`
- `SKD26-SET03-TIU-021`

**Finding:** All use (P\to Q, \neg Q, \therefore \neg P). Keys are valid under the stated conditional premise. Most differences are noun substitutions; some explanations use generic referents instead of naming the actual object.

**Proposal:** Retain one clear modus-tollens item. Redesign the rest to test distinct valid inference forms, such as modus ponens, disjunctive syllogism, or a two-premise chain. Ensure the conclusion follows necessarily, not merely plausibly. Use consistent referents and explain why each distractor is invalid (affirming the consequent, denying the antecedent, illicit universal inference, or reversing a conditional).

## New draft candidates (not canonical)

### DRAFT-PCT-REV-001 — reverse percentage

**Stem:** Sebanyak 54 berkas merupakan 18% dari seluruh berkas yang diterima sebuah unit. Berapa jumlah seluruh berkas yang diterima unit tersebut?

A. 270  
B. 280  
C. 300  
D. 324  
E. 360

**Key:** C (300)

**Solution:** Jika 54 adalah 18% dari total (T), maka (0{,}18T=54). Jadi (T=54/0{,}18=300).

**Option explanations:**
- A: 270 menghasilkan 18% × 270 = 48,6, bukan 54.
- B: 280 menghasilkan 50,4, bukan 54.
- C: Tepat; 54 ÷ 0,18 = 300.
- D: 18% × 324 = 58,32, bukan 54.
- E: 18% × 360 = 64,8, bukan 54.

### DRAFT-PCT-CHANGE-001 — percentage increase

**Stem:** Jumlah permohonan yang diproses sebuah unit meningkat dari 240 menjadi 276 dalam satu bulan. Berapa persentase kenaikannya dibandingkan bulan sebelumnya?

A. 12%  
B. 15%  
C. 18%  
D. 20%  
E. 36%

**Key:** B (15%)

**Solution:** Kenaikan = 276 − 240 = 36. Persentase kenaikan = 36/240 × 100% = 15%.

**Option explanations:**
- A: 12% dari 240 adalah 28,8; bukan kenaikan 36.
- B: Tepat; 36/240 = 0,15 = 15%.
- C: 18% memakai pembagi yang keliru atau pembulatan yang tidak didukung.
- D: 20% dari 240 adalah 48, lebih besar dari kenaikan aktual.
- E: 36 adalah jumlah kenaikan, bukan persentasenya.

### DRAFT-PCT-SEQUENTIAL-001 — sequential discount

**Stem:** Sebuah perlengkapan kerja berharga Rp500.000 mendapat potongan 20%, kemudian potongan tambahan 10% dari harga setelah potongan pertama. Berapa harga akhirnya?

A. Rp350.000  
B. Rp360.000  
C. Rp375.000  
D. Rp400.000  
E. Rp450.000

**Key:** B (Rp360.000)

**Solution:** Setelah diskon pertama: 500.000 × 0,80 = 400.000. Diskon kedua dihitung dari 400.000: 400.000 × 0,90 = 360.000.

**Option explanations:**
- A: Mengurangkan 30% dari harga awal secara keliru (hasilnya Rp350.000).
- B: Tepat; diskon kedua diterapkan pada harga setelah diskon pertama.
- C: Tidak sesuai dengan penerapan berurutan 0,8 × 0,9.
- D: Hanya menerapkan diskon pertama dan mengabaikan diskon kedua.
- E: Mengurangi 10% saja dari harga awal.

### DRAFT-WORK-STAGGERED-001 — staggered start

**Stem:** Tim A dapat menyelesaikan satu pekerjaan dalam 6 hari dan bekerja sendiri selama 2 hari. Setelah itu, Tim B bergabung. Tim B sendiri dapat menyelesaikan pekerjaan yang sama dalam 8 hari. Jika laju kerja keduanya tetap, berapa lama waktu sejak Tim A mulai hingga pekerjaan selesai?

A. 3,50 hari  
B. 4,00 hari  
C. 4,29 hari  
D. 4,50 hari  
E. 5,00 hari

**Key:** C (4,29 hari)

**Solution:** Dalam 2 hari, A menyelesaikan 2/6 = 1/3 pekerjaan; sisa 2/3. Laju gabungan = 1/6 + 1/8 = 7/24 pekerjaan/hari. Waktu setelah B bergabung = (2/3) ÷ (7/24) = 16/7 ≈ 2,29 hari. Total sejak A mulai = 2 + 16/7 = 30/7 ≈ 4,29 hari.

**Option explanations:**
- A: Menghitung waktu gabungan seolah-olah kedua tim mulai pada saat yang sama.
- B: Menganggap sisa pekerjaan selesai tepat dua hari setelah B bergabung; laju gabungan sebenarnya 7/24.
- C: Tepat; 2 + (2/3)/(7/24) = 30/7 ≈ 4,29 hari.
- D: Menjumlahkan waktu awal dengan pendekatan waktu sisa yang terlalu besar.
- E: Menggunakan laju salah atau mengabaikan kontribusi Tim B setelah bergabung.

### DRAFT-LOGIC-DISJ-001 — disjunctive syllogism

**Stem:** Sebuah berkas harus diproses melalui loket A atau loket B, dan hanya salah satu dari kedua loket tersebut yang memproses berkas itu. Catatan menunjukkan bahwa berkas tersebut tidak diproses melalui loket A. Kesimpulan yang pasti benar adalah ...

A. Berkas diproses melalui loket A dan B.  
B. Berkas tidak diproses melalui loket mana pun.  
C. Berkas diproses melalui loket B.  
D. Loket A tidak beroperasi.  
E. Loket B memproses semua berkas.

**Key:** C

**Solution:** Premis menyatakan tepat satu dari A atau B memproses berkas. Karena A tidak memprosesnya, B harus memprosesnya (disjunctive syllogism dengan eksklusivitas dinyatakan).

**Option explanations:**
- A: Bertentangan dengan ketentuan bahwa hanya satu loket yang memproses berkas.
- B: Bertentangan dengan premis bahwa salah satu loket harus memprosesnya.
- C: Tepat; A disangkal dan hanya A atau B yang mungkin.
- D: Tidak ada informasi tentang status operasional loket A secara umum.
- E: Kesimpulan tentang semua berkas melampaui informasi satu berkas.

## Validation still required before adoption

1. SME reviews each proposed item independently, without seeing the suggested key first where feasible.
2. Verify mathematical results and all distractors; in particular, replace any weak distractor rationale before canonical adoption.
3. Ensure one and only one defensible answer.
4. Check language, reading load, difficulty, and construct alignment against the relevant TIU blueprint.
5. Re-run duplicate retrieval and full-content comparison after candidate items are placed in a staging bank.
6. Check canonical-to-browser rendering and key/option alignment.
7. Only then request approval to replace any canonical IDs.

