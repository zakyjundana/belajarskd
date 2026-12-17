# V7 AI-Assisted Substantive Review — Candidate Pack 001

**Status:** preliminary AI review; not SME validation and not gold-standard labels.  
**Source:** canonical-bank candidate pack `data/calibration/sme-annotation-pack-001.json` (44 pairs), branch `feat/question-bank-validator-v7`.  
**Review date:** 2026-12-16.

## Method and limits

Each pair was assessed for overlap in the underlying construct and reasoning/solution path, not merely wording or topic. This pass used the question stems in the blind pack. It did **not** use options, answer keys, or explanations; therefore it cannot establish answer-key equivalence, distractor equivalence, or full item quality. AI labels must remain distinguishable from later independent human SME labels.

## Results

| Label | Count |
|---|---:|
| DUPLICATE_OR_MATERIALLY_REDUNDANT | 23 |
| RELATED_BUT_DISTINCT | 10 |
| NOT_DUPLICATE | 11 |
| UNCERTAIN | 0 |
| **Total** | **44** |

## Pair-by-pair decisions

### SME-V7-001 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-004` vs `SKD26-SET05-TIU-004`
- Confidence: High
- Rationale: Keduanya meminta menghitung persentase dari jumlah berkas; hanya total 260 vs 320 yang berubah. Operasi, langkah, dan kompetensi identik.

### SME-V7-002 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-006` vs `SKD26-SET09-TIU-006`
- Confidence: High
- Rationale: Keduanya menghitung 25% dari total berkas. Perubahan 304 menjadi 440 tidak mengubah operasi maupun penalaran yang diuji.

### SME-V7-003 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET03-TIU-015` vs `SKD26-SET03-TIU-016`
- Confidence: High
- Rationale: Keduanya soal laju kerja gabungan dua regu: jumlahkan laju 1/a + 1/b lalu ambil kebalikannya. Nilai hari berbeda, konstruk dan prosedur sama.

### SME-V7-004 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-016` vs `SKD26-SET01-TIU-018`
- Confidence: High
- Rationale: Keduanya soal kerja bersama dua tim dengan laju tetap; hanya parameter waktu dan variasi redaksi kecil yang berubah.

### SME-V7-005 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-004` vs `SKD26-SET10-TIU-004`
- Confidence: High
- Rationale: Sama persis dengan pasangan persentase 15% dari total berkas; total berbeda, tuntutan kognitif tetap identik.

### SME-V7-006 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-008` vs `SKD26-SET06-TIU-008`
- Confidence: High
- Rationale: Keduanya menghitung 35% dari jumlah berkas. Perubahan jumlah dasar tidak mengubah prosedur persentase.

### SME-V7-007 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-008` vs `SKD26-SET08-TIU-008`
- Confidence: High
- Rationale: Keduanya menghitung 35% dari jumlah berkas; 340 dan 520 hanya mengganti operand dalam operasi yang sama.

### SME-V7-008 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET02-TIU-004` vs `SKD26-SET03-TIU-004`
- Confidence: High
- Rationale: Keduanya menghitung 15% dari jumlah berkas. Perbedaan total dasar tidak menambah langkah atau kompetensi baru.

### SME-V7-009 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-006` vs `SKD26-SET07-TIU-006`
- Confidence: High
- Rationale: Keduanya menghitung 25% dari total berkas; perubahan angka dasar saja tidak membuat tugas berbeda secara substantif.

### SME-V7-010 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-006` vs `SKD26-SET02-TIU-006`
- Confidence: High
- Rationale: Keduanya menghitung 25% dari total berkas dengan prosedur identik; nilai 304 dan 320 hanya variasi angka.

### SME-V7-011 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET02-TIU-016` vs `SKD26-SET02-TIU-018`
- Confidence: High
- Rationale: Keduanya soal laju kerja gabungan dua unit, diselesaikan dengan menjumlahkan kebalikan waktu masing-masing lalu membalik hasilnya. Angka berubah saja.

### SME-V7-012 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-004` vs `SKD26-SET07-TIU-004`
- Confidence: High
- Rationale: Keduanya menghitung 15% dari jumlah berkas; hanya jumlah berkas yang berbeda.

### SME-V7-013 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET09-TIU-032` vs `SKD26-SET10-TIU-032`
- Confidence: High
- Rationale: Kedua urutan memakai aturan rotasi arah tetap sebesar 45° per langkah. Titik awal urutan bergeser, tetapi aturan dan tuntutan menentukan arah berikutnya sama.

### SME-V7-014 — RELATED_BUT_DISTINCT
- Sources: `SKD26-SET01-TIU-035` vs `SKD26-SET03-TIU-035`
- Confidence: High
- Rationale: Matriks pertama adalah pergeseran siklik tiga simbol tanpa pengulangan per baris/kolom; matriks kedua menguji pertumbuhan jumlah simbol per kolom. Aturan dan strategi penyelesaian berbeda.

### SME-V7-015 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-032` vs `SKD26-SET03-TIU-032`
- Confidence: High
- Rationale: Keduanya deret arah dengan rotasi 45° searah jarum jam pada setiap langkah. Posisi awal berbeda, tetapi aturan yang harus dikenali sama.

### SME-V7-016 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET05-TIU-032` vs `SKD26-SET06-TIU-032`
- Confidence: High
- Rationale: Keduanya deret arah dengan rotasi 45° berlawanan arah jarum jam. Pergeseran titik awal tidak mengubah aturan maupun proses menjawab.

### SME-V7-017 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET02-TIU-032` vs `SKD26-SET03-TIU-032`
- Confidence: High
- Rationale: Keduanya deret arah dengan rotasi 45° searah jarum jam. Perbedaan hanya fase/titik awal deret.

### SME-V7-018 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET04-TIU-035` vs `SKD26-SET09-TIU-035`
- Confidence: High
- Rationale: Kedua matriks memakai pola siklik tiga simbol: setiap baris dan kolom menggeser urutan simbol yang sama. Simbol visual berubah, tetapi aturan dan tugas identik.

### SME-V7-019 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-032` vs `SKD26-SET07-TIU-032`
- Confidence: High
- Rationale: Keduanya deret arah dengan rotasi 45° searah jarum jam; hanya posisi awal urutan yang bergeser.

### SME-V7-020 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET03-TIU-032` vs `SKD26-SET04-TIU-032`
- Confidence: High
- Rationale: Keduanya deret arah dengan rotasi 45° searah jarum jam. Pergeseran satu posisi pada urutan tidak mengubah aturan yang diuji.

### SME-V7-021 — NOT_DUPLICATE
- Sources: `SKD26-SET02-TWK-010` vs `SKD26-SET07-TWK-009`
- Confidence: High
- Rationale: Satu soal menguji kaidah penulisan waktu, sedangkan lainnya kaidah penulisan singkatan. Sama-sama ejaan, tetapi subkompetensi dan aturan normatifnya berbeda.

### SME-V7-022 — NOT_DUPLICATE
- Sources: `SKD26-SET03-TWK-010` vs `SKD26-SET07-TWK-009`
- Confidence: High
- Rationale: Penulisan kata dan penulisan singkatan merupakan subkompetensi ejaan yang berbeda; format pertanyaan serupa tidak membuat materi atau aturan jawabannya sama.

### SME-V7-023 — RELATED_BUT_DISTINCT
- Sources: `SKD26-SET03-TWK-006` vs `SKD26-SET04-TWK-006`
- Confidence: High
- Rationale: Keduanya menguji pengetahuan lambang sila Pancasila, tetapi simbol kepala banteng dan rantai merujuk pada sila yang berbeda. Konten pengetahuan faktual berbeda; masih satu domain sempit.

### SME-V7-024 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET05-TIU-021` vs `SKD26-SET06-TIU-021`
- Confidence: High
- Rationale: Keduanya berbentuk implikasi P→Q disertai bukan-Q, lalu meminta kesimpulan modus tollens: bukan-P. Konteks peserta tersertifikasi vs produk lokal tidak mengubah operasi logika.

### SME-V7-025 — RELATED_BUT_DISTINCT
- Sources: `SKD26-SET09-TIU-019` vs `SKD26-SET09-TIU-023`
- Confidence: High
- Rationale: Pasangan pertama memakai universal afirmatif dan eksistensial afirmatif sehingga dapat menyimpulkan sebagian rencana kerja terukur. Pasangan kedua menambahkan sebagian yang bukan terukur; informasi itu tidak mengizinkan kesimpulan afirmatif yang sama. Bentuk logika berkerabat tetapi tugas inferensinya berbeda.

### SME-V7-026 — RELATED_BUT_DISTINCT
- Sources: `SKD26-SET04-TIU-019` vs `SKD26-SET04-TIU-023`
- Confidence: High
- Rationale: Sama seperti pasangan 025: soal pertama menggabungkan semua sensor aktif terpantau dengan sebagian alat ukur sebagai sensor aktif; soal kedua menyatakan sebagian alat ukur bukan perangkat terpantau. Konsekuensi logisnya berbeda.

### SME-V7-027 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET07-TIU-021` vs `SKD26-SET09-TIU-021`
- Confidence: High
- Rationale: Keduanya menguji modus tollens pada implikasi pemeriksaan→publikasi hasil, dengan informasi hasil tidak terbit. Konteks audit vs program prioritas tidak mengubah struktur inferensi.

### SME-V7-028 — NOT_DUPLICATE
- Sources: `SKD26-SET06-TWK-009` vs `SKD26-SET10-TWK-009`
- Confidence: High
- Rationale: Tanda titik dua dan tanda petik mengatur fungsi tanda baca yang berbeda. Keduanya termasuk ejaan, tetapi aturan dan indikator jawaban tidak sama.

### SME-V7-029 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET06-TIU-021` vs `SKD26-SET10-TIU-021`
- Confidence: High
- Rationale: Keduanya menguji modus tollens: jika objek diperiksa maka laporan terbit; laporan tidak terbit; simpulkan objek tidak diperiksa. Hanya objek/konteks yang diganti.

### SME-V7-030 — RELATED_BUT_DISTINCT
- Sources: `SKD26-SET10-TIU-019` vs `SKD26-SET10-TIU-023`
- Confidence: Medium
- Rationale: Struktur kuantor mirip dengan pasangan 025/026, tetapi soal ini memasangkan semua peta risiko dengan bahaya teridentifikasi dan sebagian lokasi kerja bukan bahaya teridentifikasi. Kesimpulan yang diminta dan implikasi informasi negatif perlu dibedakan; bukan salinan identik.

### SME-V7-031 — DUPLICATE_OR_MATERIALLY_REDUNDANT
- Sources: `SKD26-SET01-TIU-021` vs `SKD26-SET03-TIU-021`
- Confidence: High
- Rationale: Keduanya menggunakan pola kondisional P→Q dan negasi konsekuen ¬Q untuk menyimpulkan ¬P. Perubahan konteks dan istilah keluaran tidak mengubah kompetensi penalaran.

### SME-V7-032 — NOT_DUPLICATE
- Sources: `SKD26-SET02-TWK-010` vs `SKD26-SET03-TWK-008`
- Confidence: High
- Rationale: Penulisan waktu dan penggunaan huruf kapital merupakan kaidah ejaan yang berbeda, meski sama-sama berbentuk memilih kalimat yang tepat.

### SME-V7-033 — NOT_DUPLICATE
- Sources: `SKD26-SET02-TKP-035` vs `SKD26-SET08-TKP-030`
- Confidence: High
- Rationale: Menjadi mentor CPNS menguji pembinaan/pengembangan orang, sedangkan mengamankan dokumen keuangan digital menguji keamanan informasi dan kepatuhan prosedur. Situasi kerja umum saja tidak cukup untuk menyatakan konstruk sama.

### SME-V7-034 — NOT_DUPLICATE
- Sources: `SKD26-SET01-TIU-031` vs `SKD26-SET09-TIU-017`
- Confidence: High
- Rationale: Penjumlahan tiga kuantitas berkas adalah aritmetika penjumlahan; kerja bersama dua unit adalah laju kerja/pecahan. Prosedur dan konstruk berbeda.

### SME-V7-035 — NOT_DUPLICATE
- Sources: `SKD26-SET02-TIU-029` vs `SKD26-SET09-TIU-017`
- Confidence: High
- Rationale: Kedua soal berbeda: penjumlahan tiga total berkas versus perhitungan laju kerja gabungan. Tidak ada kesamaan langkah penyelesaian yang material.

### SME-V7-036 — NOT_DUPLICATE
- Sources: `SKD26-SET02-TIU-031` vs `SKD26-SET09-TIU-016`
- Confidence: High
- Rationale: Penjumlahan tiga jumlah berkas dan laju kerja gabungan menguji operasi matematika yang berbeda; kemiripan konteks unit kerja tidak berarti duplikasi.

### SME-V7-037 — RELATED_BUT_DISTINCT
- Sources: `SKD26-SET04-TWK-007` vs `SKD26-SET06-TWK-010`
- Confidence: High
- Rationale: Keduanya materi ejaan/KBBI, tetapi yang satu menguji bentuk baku kosakata, sedangkan yang lain menguji penulisan gabungan kata dalam konteks kalimat. Berada dalam domain sama tetapi aturan spesifik berbeda.

### SME-V7-038 — RELATED_BUT_DISTINCT
- Sources: `SKD26-SET03-TWK-029` vs `SKD26-SET05-TWK-021`
- Confidence: High
- Rationale: Keduanya soal integritas/pengelolaan amanah publik, tetapi satu menguji prioritas alokasi dana untuk fasilitas publik dan satu menguji penolakan manipulasi kuitansi. Dilema, aturan, dan tindakan yang dinilai berbeda.

### SME-V7-039 — NOT_DUPLICATE
- Sources: `SKD26-SET04-TWK-009` vs `SKD26-SET04-TWK-029`
- Confidence: High
- Rationale: Satu soal menguji tanda koma pada kalimat majemuk setara, satu lagi menguji pengetahuan bela negara/komponen cadangan. Kata hubung 'tetapi' kebetulan muncul pada keduanya.

### SME-V7-040 — NOT_DUPLICATE
- Sources: `SKD26-SET02-TIU-031` vs `SKD26-SET09-TIU-018`
- Confidence: High
- Rationale: Penjumlahan tiga bilangan berkas berbeda dari laju kerja gabungan dua unit; tidak ada kesamaan konstruk atau prosedur inti.

### SME-V7-041 — RELATED_BUT_DISTINCT
- Sources: `SKD26-SET01-TWK-001` vs `SKD26-SET07-TWK-030`
- Confidence: Medium
- Rationale: Keduanya berada pada ranah kebangsaan/nilai publik, tetapi satu menguji toleransi dan kebebasan beragama dalam forum warga, sedangkan satu menguji sikap terhadap kegiatan bela negara. Indikator kompetensi dan konteks normatif berbeda.

### SME-V7-042 — RELATED_BUT_DISTINCT
- Sources: `SKD26-SET02-TKP-004` vs `SKD26-SET04-TKP-036`
- Confidence: High
- Rationale: Keduanya situasi etika kerja, tetapi soal pertama menguji integritas/fairness dalam pelayanan rekanan, sedangkan soal kedua menguji disiplin pribadi dan perbaikan ketepatan waktu. Konstruk terkait namun tidak identik.

### SME-V7-043 — RELATED_BUT_DISTINCT
- Sources: `SKD26-SET04-TKP-041` vs `SKD26-SET05-TKP-021`
- Confidence: Medium
- Rationale: Keduanya menyentuh keselamatan dan kehidupan sosial, tetapi satu menilai respons orang tua terhadap ajaran kekerasan antarkelompok, satu menangani keluhan kebisingan kegiatan warga. Risiko dan kompetensi respons berbeda.

### SME-V7-044 — NOT_DUPLICATE
- Sources: `SKD26-SET03-TIU-029` vs `SKD26-SET09-TIU-017`
- Confidence: High
- Rationale: Penjumlahan tiga total berkas berbeda dari soal laju kerja gabungan dua unit; hanya konteks unit/pekerjaan yang beririsan secara umum.

## Interpretation

- Treat this as an **AI triage signal** for prioritizing manual review and possible item-family consolidation.
- Do not use these labels to claim Cohen's kappa, inter-rater agreement, or human gold-standard calibration.
- Before any canonical-bank change, inspect full options, keys, explanations, and runtime rendering for every candidate marked duplicate.
- Keep the original SME master and blind sheets unchanged; this AI pass is a separate artifact.
- No production similarity threshold is recommended by this review.
