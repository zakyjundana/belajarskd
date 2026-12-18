# Audit Substantif TIU — Set 06
Tanggal: 15 Desember 2026
Branch: `qa/tiu-substantive-audit-20261215`
Sumber bank: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 35/35 butir TIU Set 06 diperiksa pada aritmetika, pola deret, rasio, laju kerja, silogisme, induksi, kecukupan data, penalaran analitis, interpretasi data, dan figural.
- Ini merupakan screening editorial/akademik berbantuan AI, bukan sign-off SME independen atau kalibrasi psikometrik empiris.
- Tidak ada perubahan kunci, stem, opsi, pembahasan, atau runtime.
- Semua item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 35 butir diperiksa.
- Tidak ditemukan kesalahan hitung atau kunci yang jelas pada screening ini.
- Tidak ada rekomendasi perubahan kunci.

## Pemeriksaan per kelompok
- Deret angka: SKD26-SET06-TIU-001–003 — kuadrat ditambah konstanta, kubik dikalikan konstanta, dan pola rekursif Fibonacci sesuai.
- Persentase: SKD26-SET06-TIU-004–009 — seluruh hitungan dan komplemen persentase sesuai.
- Perbandingan: SKD26-SET06-TIU-010–014 — pembagian rasio sesuai.
- Kecepatan kerja: SKD26-SET06-TIU-015–018 — laju gabungan dan pembulatan sesuai.
- Silogisme: SKD26-SET06-TIU-019–023 dan 026 — relasi subset, kekeliruan mengafirmasi konsekuen, modus tollens, dan disjungsi konsisten.
- Penalaran induktif: SKD26-SET06-TIU-024 — pembahasan mengakui faktor musim ujian sebagai variabel pengganggu.
- Kecukupan data: SKD26-SET06-TIU-025 — kedua pernyataan bersama menghasilkan umur Rina 16 tahun; masing-masing sendiri tidak cukup.
- Penalaran analitis: SKD26-SET06-TIU-027 — urutan K-L-M-O-N memenuhi seluruh batasan dan unik.
- Interpretasi data: SKD26-SET06-TIU-028–031 — selisih, rata-rata, rasio transaksi, dan laju pengiriman sesuai.
- Figural: SKD26-SET06-TIU-032–035 — rotasi 135°, pertambahan jumlah, gerak dua penanda pada lintasan delapan posisi, dan matriks titik konsisten.

## Catatan editorial non-blocking
- SKD26-SET06-TIU-010–013 menggunakan rasio A:B dengan nilai sama. Secara matematis benar, tetapi variasi konteks dapat ditingkatkan agar tidak terlalu repetitif.
- Pemeriksaan figural dilakukan pada representasi simbol teks; tetap lakukan pixel-level QA desktop/mobile untuk memastikan glyph tidak berubah atau terpotong.
- Pembahasan numerik pada SKD26-SET06-TIU-006 lebih panjang daripada butir sejenis; dapat diringkas tanpa menghilangkan pemeriksaan balik.

## Tindak lanjut
1. Pertahankan kunci seluruh 35 butir.
2. Pertimbangkan variasi rasio pada 010–013 untuk mengurangi repetisi, bukan karena kesalahan jawaban.
3. Jalankan visual QA figural desktop/mobile.
4. Minta reviewer TIU independen memeriksa pola, distraktor, dan tingkat kesulitan.
5. Jangan menetapkan kalibrasi empiris tanpa data respons peserta nyata.

**Kesimpulan:** Set 06 TIU telah melewati screening substantif awal 35/35. Tidak ditemukan kesalahan kunci atau hitung yang jelas; seluruh item tetap menunggu review SME dan kalibrasi empiris.
