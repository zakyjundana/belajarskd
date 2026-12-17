# TIU AUDIT — PASS 08
## Interpretasi data — consolidated redesign (40/40)

### Ringkasan
- Target kategori: 40 butir interpretasi data.
- Batch 01: 10 butir, satu butir per paket, ID nomor 028.
- Batch 02: 10 butir, satu butir per paket, ID nomor 029.
- Batch 03: 10 butir, satu butir per paket, ID nomor 030.
- Batch 04: 10 butir, satu butir per paket, ID nomor 031.
- Total redesign editorial: 40/40 butir.
- Semua ID dipertahankan; tidak ada penambahan/pengurangan jumlah soal.
- Seluruh butir tetap berstatus `perlu_tinjauan_SME`.

### Ragam kompetensi yang diperkenalkan
- Persentase kenaikan, penurunan, pencapaian target, dan realisasi.
- Rata-rata, rasio, produktivitas per petugas/mesin, dan laju per satuan waktu.
- Rekonsiliasi stok, anggaran, target, dan jumlah permohonan.
- Perbandingan lintas unit, kategori, periode, dan kelompok.
- Pembacaan tren, komposisi, tingkat penyelesaian, serta kesimpulan yang dibatasi data.

### Validasi internal bank
- [x] JSON berhasil diparse setelah perubahan.
- [x] Jumlah seluruh soal tetap 1.100.
- [x] Jumlah soal TIU tetap 350.
- [x] ID seluruh soal TIU unik.
- [x] Semua 40 butir yang ditargetkan memiliki lima opsi dengan key A–E unik.
- [x] Semua 40 kunci jawaban tersedia pada opsi.
- [x] Kunci dan pembahasan numerik ditinjau ulang saat penyusunan batch.
- [x] Ditemukan dan diperbaiki satu isu wording pada `SKD26-SET07-TIU-030`: pertanyaan kini secara eksplisit meminta total surplus pada hari yang melampaui target, bukan perubahan bersih tiga hari.
- [x] Satu opsi hitung yang tidak cocok pada `SKD26-SET03-TIU-031` diperbaiki agar memuat hasil 266.
- [ ] Pipeline CI/schema validation belum diverifikasi dari laporan ini.
- [ ] Browser/UI QA belum dilakukan.
- [ ] SME review independen belum dilakukan.
- [ ] Pilot peserta dan kalibrasi psikometrik belum dilakukan.

### Catatan editorial dan batas klaim
Redesign menghilangkan pola berulang berupa hanya menghitung selisih dua angka atau menjumlah tiga angka. Namun, tidak semua item sudah berupa tabel visual kompleks; sebagian disajikan sebagai ringkasan data naratif. Penilaian tingkat kesulitan masih bersifat sementara dan tidak boleh dianggap sebagai kalibrasi psikometrik. Semua 40 butir memerlukan pemeriksaan SME atas relevansi kompetensi, kejelasan stimulus, ketunggalan jawaban, kualitas distraktor, dan pembahasan.

### Gate Pass 08
- [x] 40/40 butir interpretasi data didesain ulang.
- [x] Pemeriksaan struktur JSON dan invariant jumlah bank lulus.
- [ ] Jalankan CI/schema validator di repository.
- [ ] Browser QA pada desktop dan mobile.
- [ ] SME review independen.
- [ ] Pilot peserta dan analisis tingkat kesulitan/daya pembeda.

### Rekomendasi langkah berikutnya
Lanjut ke redesign 30 soal deret angka. Sebelum perubahan isi, buat inventaris pola yang sudah digunakan, lalu desain variasi dengan aturan tunggal yang dapat dibuktikan, opsi yang tidak ambigu, dan pembahasan langkah demi langkah.
