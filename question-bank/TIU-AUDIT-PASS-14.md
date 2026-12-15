# TIU AUDIT — PASS 14
## Audit silang individual 350 soal

**Tanggal:** 15 Desember 2026  
**Branch:** `qa/tiu-audit-pass-01`  
**Sumber kanonis:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Commit sumber saat audit:** `6f04963baca28e77c436f9a7ceee7f3b204ad877`  
**Output matriks:** `question-bank/TIU-AUDIT-PASS-14-MATRIX.csv`

## 1. Metode dan batas

Pass 14 menjalankan pemeriksaan terprogram terhadap seluruh 350 butir TIU pada snapshot kanonis. Pemeriksaan mencakup identitas, struktur lima opsi, keunikan teks opsi, keberadaan kunci, stem, panjang pembahasan, status review, serta pemeriksaan hitung deterministik untuk seluruh soal persentase yang memiliki pola stem numerik yang dikenali.

Ini adalah **audit silang berbantuan program**, bukan review manusia penuh atas validitas semua penalaran. Program tidak dapat memastikan secara umum bahwa satu opsi benar secara substansi, bahwa semua distraktor salah, atau bahwa penjelasan cukup kuat. Status SME tidak diubah.

## 2. Hasil pemeriksaan seluruh TIU

| Pemeriksaan | Hasil |
|---|---:|
| Butir TIU ditemukan | 350/350 |
| ID unik | 350/350 |
| Stem tidak kosong | 350/350 |
| Tepat lima opsi | 350/350 |
| Kunci A–E seluruhnya tersedia | 350/350 |
| Teks opsi unik dalam satu butir | 350/350 |
| Kunci tercantum di antara opsi | 350/350 |
| Pembahasan minimal 40 karakter | 346/350 |
| Status `perlu_tinjauan_SME` | 350/350 |

Tidak ditemukan ID duplikat, opsi ganda, kunci yang tidak tersedia, atau stem kosong pada pemeriksaan snapshot ini.

## 3. Temuan yang perlu tindakan

### P0 — Empat pembahasan terlalu ringkas

Empat butir memiliki pembahasan berupa rumus dan hasil akhir saja. Pembahasan belum menguraikan mengapa distraktor salah, sehingga perlu diperluas sebelum SME sign-off:

| ID | Kunci | Pembahasan saat ini | Tindakan |
|---|---|---|---|
| SKD26-SET02-TIU-006 | B | `Jumlah berkas = 25% × 320 = 80.` | Tambahkan langkah dan alasan distraktor |
| SKD26-SET04-TIU-008 | E | `Jumlah berkas = 35% × 400 = 140.` | Tambahkan langkah dan alasan distraktor |
| SKD26-SET06-TIU-006 | E | `Jumlah berkas = 25% × 388 = 97.` | Tambahkan langkah dan alasan distraktor |
| SKD26-SET10-TIU-006 | B | `Jumlah berkas = 25% × 456 = 114.` | Tambahkan langkah dan alasan distraktor |

**Disposition:** `REVISE_EXPLANATION`. Kunci dan opsi tidak diubah pada Pass 14.

### P1 — Pemeriksaan hitung persentase

Seluruh **60/60** butir topik Numerik – Persentase berhasil melewati kalkulasi ulang deterministik atas jumlah, persentase, dan kunci numerik. Ini hanya memverifikasi keluarga soal persentase yang cocok dengan parser; bukan bukti validitas semua 350 soal.

### P1 — Rasionalisasi opsi A–E

Struktur lima opsi lengkap dan unik pada seluruh 350 butir, tetapi struktur tersebut tidak membuktikan bahwa tiap opsi memiliki alasan diagnostik yang tepat. Matriks menandai seluruh butir tetap memerlukan pemeriksaan manusia atas:
- kecocokan kunci dengan proses penyelesaian;
- ketunggalan jawaban;
- alasan spesifik mengapa setiap distraktor salah;
- kesesuaian pembahasan dengan opsi dan asumsi dalam stem.

## 4. Distribusi topik dari data kanonis

| Kelompok | Jumlah |
|---|---:|
| Numerik – Persentase | 60 |
| Numerik – Perbandingan | 50 |
| Numerik – Kecepatan kerja | 40 |
| Numerik – Interpretasi data | 40 |
| Numerik – Deret angka (10 subpola) | 30 |
| Verbal – Silogisme | 50 |
| Penalaran induktif | 10 |
| Kecukupan data | 10 |
| Silogisme tiga premis | 10 |
| Penalaran analitis | 10 |
| Figural – Rotasi arah | 10 |
| Figural – Pertambahan jumlah | 10 |
| Figural – Pola posisi | 10 |
| Figural – Matriks simbol | 10 |
| **Total** | **350** |

## 5. Matriks audit

File `TIU-AUDIT-PASS-14-MATRIX.csv` menyediakan satu baris untuk setiap ID TIU dengan kolom:
- ID, paket, nomor, topik, difficulty, dan kunci;
- jumlah opsi, kelengkapan A–E, keunikan opsi, serta keberadaan kunci;
- stem, panjang pembahasan, hasil kalkulasi persentase bila berlaku;
- flag otomatis, disposition editorial awal, dan status SME.

Disposition `KEEP_PENDING_CONTENT_REVIEW` bukan keputusan bahwa soal benar atau telah disetujui. Artinya tidak ada anomali struktural yang ditemukan pada pemeriksaan ini; validitas substansi masih menunggu review.

## 6. Keputusan Pass 14

**Audit struktural individual 350/350 selesai.** Ditemukan empat pembahasan yang perlu direvisi. Seluruh 60 soal persentase lolos kalkulasi ulang terprogram. Tidak ditemukan anomali struktur opsi/kunci/ID pada snapshot sumber.

**Belum selesai:** audit substansi manual atas 350 stem, seluruh distraktor, logika, stimulus figural, dan pembahasan; SME review independen; serta kalibrasi psikometrik. Tidak ada perubahan pada bank kanonis dan tidak ada status yang dinaikkan menjadi lulus SME.
