# TIU AUDIT — PASS 08
## Editorial redesign: interpretasi data — batch 02

### Ringkasan
- Batch: 10 butir berikutnya, satu dari setiap paket.
- Target kategori: 40 butir interpretasi data.
- Total redesign sejauh ini: 20/40 butir (Batch 01 + Batch 02).
- Semua ID dipertahankan; isi stimulus, opsi, kunci, dan pembahasan diperbarui.
- Status seluruh butir tetap `perlu_tinjauan_SME`.

### Butir dan kompetensi

| ID | Kompetensi | Kunci |
|---|---|---|
| SKD26-SET01-TIU-029 | Persentase pencapaian target beberapa unit | B |
| SKD26-SET02-TIU-029 | Rekonsiliasi stok masuk dan keluar | C |
| SKD26-SET03-TIU-029 | Persentase hasil survei | C |
| SKD26-SET04-TIU-029 | Penyederhanaan rasio anggaran | B |
| SKD26-SET05-TIU-029 | Persentase kenaikan antarbulan | C |
| SKD26-SET06-TIU-029 | Rata-rata waktu pelayanan | C |
| SKD26-SET07-TIU-029 | Persentase komposisi peserta | C |
| SKD26-SET08-TIU-029 | Produktivitas per mesin | B |
| SKD26-SET09-TIU-029 | Membandingkan persentase penyelesaian dua periode | C |
| SKD26-SET10-TIU-029 | Membaca tren dan memilih kesimpulan yang didukung data | C |

### Validasi internal
- [x] JSON berhasil diparse setelah perubahan.
- [x] Total bank tetap 1.100 butir.
- [x] Total TIU tetap 350 butir.
- [x] Seluruh ID TIU unik.
- [x] Sepuluh butir revisi memiliki lima opsi dengan key A–E yang unik.
- [x] Kunci jawaban tersedia di antara opsi.
- [x] Perhitungan numerik dan kesimpulan yang dinyatakan dalam pembahasan diperiksa ulang.
- [x] Tidak ada perubahan scoring policy atau status review.
- [ ] Pipeline schema/CI belum diverifikasi dalam pass ini.
- [ ] Browser/UI QA belum dilakukan.
- [ ] SME review belum dilakukan.
- [ ] Pilot peserta dan kalibrasi psikometrik belum dilakukan.

### Catatan editorial
Batch ini memperkenalkan variasi pengolahan stok, komposisi, rasio, persentase pencapaian, produktivitas, serta interpretasi tren. Beberapa soal masih berupa ringkasan angka dalam narasi, belum tabel visual multi-kategori. Batch berikutnya perlu menguji kemampuan membaca tabel dengan beberapa baris/kolom dan membedakan kesimpulan yang didukung data dari klaim yang melampaui data.

### Gate
- [x] Batch 02 tersimpan di bank kanonis pada branch audit.
- [ ] Batch 03: 10 butir dengan tabel multi-kategori dan inferensi berbatas.
- [ ] Batch 04: 10 butir terakhir, dilanjutkan audit lintas 40 butir.
- [ ] Browser/UI QA dan SME review.
