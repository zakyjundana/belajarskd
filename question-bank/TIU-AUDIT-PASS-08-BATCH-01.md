# TIU AUDIT — PASS 08
## Editorial redesign: interpretasi data — batch 01

### Ringkasan
- Target kategori: 40 butir interpretasi data.
- Batch ini: 10 butir, masing-masing satu butir dari setiap paket tryout.
- Status: redaksi dan stimulus data didesain ulang; belum mendapat persetujuan SME.
- Bank tetap berisi 1.100 soal dan 350 soal TIU. ID dipertahankan agar pelacakan dan histori audit tetap terjaga.

### Butir yang direvisi

| ID | Kompetensi utama | Kunci |
|---|---|---|
| SKD26-SET01-TIU-028 | Persentase kenaikan | B |
| SKD26-SET02-TIU-028 | Rata-rata beberapa periode | C |
| SKD26-SET03-TIU-028 | Persentase pencapaian target | D |
| SKD26-SET04-TIU-028 | Penyederhanaan rasio | B |
| SKD26-SET05-TIU-028 | Persentase penurunan | C |
| SKD26-SET06-TIU-028 | Membandingkan nilai ekstrem | D |
| SKD26-SET07-TIU-028 | Agregasi beberapa sesi | C |
| SKD26-SET08-TIU-028 | Produktivitas per petugas | C |
| SKD26-SET09-TIU-028 | Persentase realisasi anggaran | C |
| SKD26-SET10-TIU-028 | Perubahan nilai antarperiode | C |

### Pemeriksaan internal
- [x] JSON berhasil diparse setelah perubahan.
- [x] Jumlah soal TIU tetap 350.
- [x] Seluruh ID TIU tetap unik.
- [x] Setiap butir revisi memiliki lima opsi dengan key unik A–E.
- [x] Kunci jawaban tiap butir tersedia dalam daftar opsi.
- [x] Perhitungan kunci diperiksa ulang secara aritmetika.
- [x] Tidak ada perubahan pada scoring policy.
- [x] Status SME tetap `perlu_tinjauan_SME`.
- [ ] Validasi schema formal melalui pipeline CI belum dibuktikan dalam laporan ini.
- [ ] Browser/UI QA belum dilakukan.
- [ ] SME review belum dilakukan.
- [ ] Pilot peserta dan kalibrasi psikometrik belum dilakukan.

### Catatan kualitas
Batch ini memperluas operasi yang diuji, tetapi masih berupa interpretasi data numerik berbasis ringkasan angka. Batch berikutnya perlu memperkenalkan tabel multi-kategori yang lebih kaya, data dengan satuan dan periode eksplisit, serta pertanyaan inferensi yang membatasi kesimpulan pada informasi yang tersedia. Jangan menaikkan label kesulitan tanpa review SME dan data respons peserta.

### Keputusan
Batch 01 selesai sebagai redesign editorial awal. Jangan menganggapnya sebagai validasi final. Lanjutkan 30 butir tersisa dengan variasi tabel dan inferensi, lalu jalankan pemeriksaan lintas paket dan SME review.
