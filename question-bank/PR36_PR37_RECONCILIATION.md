# Rekonsiliasi PR #36 ke PR #37

**Tanggal:** 14 Desember 2026
**Basis bersama:** `b64286d` (merge-base `main`, #36, dan #37)
**Sumber:** #36 `content/bank-v3-prompt-diversity` @ `0465f98`; #37 `qa/batch-01-reviewed-preview-20261212` @ `981e931`
**Status bank:** tetap `draft_requires_SME_review`. Dokumen ini mencatat penggabungan teknis dan editorial, bukan telaah ahli.

## Metode

Seluruh 1.100 rekaman kanonis dibandingkan per ID stabil dan per field secara tiga arah (basis, #36, #37). Skrip yang dipakai mengikuti aturan berikut:

- Field yang hanya diubah #36 diambil dari #36.
- Field yang hanya diubah #37 dipertahankan dari #37.
- Field yang diubah oleh keduanya dengan isi berbeda memakai versi #37, karena #37 memuat penyelarasan sumber pemerintah yang lebih baru dan catatan A–E-nya ditulis terhadap teks opsinya sendiri.
- Setiap rekaman yang soal, opsi, atau kuncinya berubah dari versi #37 diberi catatan A–E baru agar sesuai dengan opsi akhir.

Tidak ada butir hanya-#36 yang tidak tersentuh #37. Ada 44 rekaman yang diubah oleh kedua PR; 14 field di antaranya adalah konflik sejati.

## Perubahan #36 yang dipindahkan (81 field)

| Kelompok | ID | Catatan |
|---|---|---|
| 22 rumusan ulang stem TWK | SET03-TWK-007; SET04-TWK-008/009/010/011; SET05-TWK-007/008/009/011; SET06-TWK-007/008/011; SET07-TWK-007/008/011; SET08-TWK-007/008/011; SET09-TWK-007/011; SET10-TWK-007/011 | Opsi, kunci, dan catatan A–E #37 tetap; semuanya diperiksa masih cocok dengan stem baru. |
| 3 soal persentase TIU | SET04-TIU-004 (15% × 420 = 63), SET08-TIU-008 (35% × 520 = 182), SET10-TIU-004 (15% × 440 = 66) | Stem, opsi, kunci, dan pembahasan dari #36; catatan A–E ditulis ulang untuk angka baru. |
| 4 matriks figural | SET07/08/09/10-TIU-035 | Pola dari #36; kesepuluh matriks diverifikasi ulang (lihat di bawah); catatan A–E dibangun ulang dari grid akhir. |
| Pembahasan TWK | SET01-TWK-027 (opsi C + pembahasan), SET02-TWK-002, SET03-TWK-016, SET06-TWK-020 | Catatan A–E opsi C SET01-TWK-027 diselaraskan dengan rumusan uji konsekuensi. |
| Pemetaan topik TKP (#35) | 67 soal Anti Radikalisme | `tools/convert_bank.py` kembali mencocokkan `radikalisme` dengan batas kata; semua 67 masuk `rad`, soal fasilitas tetap `pro`. |

## Konflik sejati: versi #37 dipertahankan (14 field)

SET01-TWK-006, -010, -013, -015 (pembahasan dan opsi), SET02-TWK-017 (soal dan pembahasan), SET05-TWK-018 (soal dan pembahasan), SET06-TWK-025, SET07-TWK-019, SET08-TWK-019, SET08-TWK-026, SET10-TWK-020.

Catatan penting:

- **SET01-TWK-015 opsi A:** #36 menulis "Rapat **K**oordinasi", padahal huruf kapital itu justru salah menurut pembahasannya sendiri. Versi #37 ("Rapat koordinasi … Selasa, 12 Januari 2027") adalah kunci yang benar.
- **SET01-TWK-013:** #36 menambahkan batas 10 hari kerja untuk pelaporan melalui UPG, sedangkan #37 tidak mencantumkannya. Versi #37 dipertahankan. Namun SET06-TWK-020 (yang tidak diubah #37) kini membawa kalimat 10 hari kerja dari #36. **SME perlu memastikan dan menyeragamkan keduanya.**
- **Rujukan pasal pengadaan:** SET01-TWK-010 (#37) merujuk Pasal 66–67, sedangkan SET03-TWK-016 (#36) merujuk Pasal 19 Perpres 16/2018 sebagaimana diubah. Belum diverifikasi terhadap naskah resmi; **perlu ditelaah SME**.

## Perbaikan editorial tambahan saat rekonsiliasi

- **SET04-TWK-011:** stem #36 hanya meminta kalimat "tanpa pleonasme". Opsi A dan C tidak berpleonasme tetapi tidak bersubjek, sehingga stem itu bisa memunculkan dua jawaban. Stem diubah menjadi "efektif: bersubjek jelas, ringkas, dan tanpa pleonasme".
- **SET08-TWK-008:** tanda titik di akhir pertanyaan diganti tanda tanya.

## Matriks figural

Kesepuluh matriks kanonis berbeda satu sama lain. Pengecekan independen terhadap baris dan kolom menghasilkan tepat satu simbol yang memenuhi syarat, dan simbol itu sama dengan kunci serta muncul tepat sekali di opsi.

`batch-02.js` **tidak** disamakan dengan matriks kanonis. #37 sengaja memakai sepuluh matriks dengan pola penalaran berbeda sebagai pool editorial terpisah, yang dijaga oleh `tests/question-bank-domain-audit.test.mjs`. Saat runtime, `data/bank.json` mengganti butir Batch 02 berdasarkan ID, sehingga yang tampil adalah matriks kanonis.

**Keputusan untuk pemilik produk:** apakah matriks #37 yang lebih beragam perlu dipromosikan ke sumber kanonis.

## Tes yang dipindahkan dan disesuaikan

- `tests/bank-v3-topic-mapping.test.mjs`: dari #35/#36, tanpa perubahan.
- `tests/bank-v3-editorial-diversity.test.mjs`:
  - Jumlah item bank compact diubah dari 1.030 ke 1.100 karena #37 memasukkan deret/figural sebagai pool tetap.
  - Tes sinkronisasi Batch 02 diganti dengan validasi matriks kanonis, catatan A–E, dan cermin runtime.
  - Pembahasan TKP dibandingkan setelah label huruf sumber dihapus, sesuai converter #37.
- `tests/twk-tiu-deep-audit.test.mjs`:
  - Jumlah item diubah ke 1.100.
  - Pola teks disesuaikan dengan teks #37 yang dipertahankan.
  - Ditambah pemeriksaan bahwa catatan A–E bank compact sama dengan sumber kanonis, catatan kunci diawali "Tepat", dan opsi A SET01-TWK-015 benar.

## Yang belum diverifikasi

Tes otomatis tidak memvalidasi substansi hukum, sejarah, maupun kebahasaan. Seluruh pembahasan tetap draf editorial yang wajib ditelaah ahli. Skor TKP adalah skor editorial, bukan kunci resmi BKN per opsi.
