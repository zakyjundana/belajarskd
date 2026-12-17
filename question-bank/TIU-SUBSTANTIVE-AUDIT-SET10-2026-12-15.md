# Audit Substantif TIU — Set 10
Tanggal: 15 Desember 2026
Branch: `qa/tiu-substantive-audit-20261215`
Sumber bank: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 35/35 butir TIU Set 10 diperiksa untuk hitungan, pola, penalaran formal, induksi, kecukupan data, kombinatorika, interpretasi data, dan figural.
- Ini merupakan screening editorial/akademik berbantuan AI, bukan sign-off SME independen atau kalibrasi psikometrik empiris.
- Tidak ada perubahan kunci, stem, opsi, pembahasan, atau runtime.
- Semua item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 35 butir diperiksa.
- Tidak ditemukan kesalahan hitung atau kunci yang jelas pada screening ini.
- Tidak ada rekomendasi perubahan kunci.

## Pemeriksaan per kelompok
- Deret angka: SKD26-SET10-TIU-001–003 — rekursif dua suku, perkalian berurutan, dan selisih prima sesuai.
- Persentase: SKD26-SET10-TIU-004–009 — seluruh hitungan dan komplemen persentase sesuai.
- Perbandingan: SKD26-SET10-TIU-010–014 — pembagian rasio sesuai.
- Kecepatan kerja: SKD26-SET10-TIU-015–018 — laju gabungan dan pembulatan sesuai.
- Silogisme: SKD26-SET10-TIU-019–023 dan 026 — kekeliruan mengafirmasi konsekuen, relasi subset, dan rantai implikasi konsisten.
- Penalaran induktif: SKD26-SET10-TIU-024 — prediksi terbatas pada pola antrean dan jadwal gajian yang berulang.
- Kecukupan data: SKD26-SET10-TIU-025 — rasio laki-laki:perempuan 3:2 langsung menghasilkan proporsi perempuan 40%; jumlah laki-laki saja tidak cukup.
- Penalaran analitis: SKD26-SET10-TIU-027 — empat tipe lintasan sederhana menghasilkan 6 + 8 + 12 + 4 = 30 rute.
- Interpretasi data: SKD26-SET10-TIU-028–031 — selisih, nilai maksimum, peserta tersisa, dan kekurangan target sesuai.
- Figural: SKD26-SET10-TIU-032–035 — rotasi dengan sudut bertambah, pengurangan jumlah bergantian, gerak dua penanda, dan simetri vertikal konsisten.

## Catatan editorial non-blocking
- SKD26-SET10-TIU-027 perlu menyatakan secara eksplisit apakah jalan antar-kota dapat dilalui dua arah. Kunci C=30 benar bila ruas A–B, B–D, A–C, C–D, dan B–C diasumsikan dua arah; tanpa asumsi itu, arah jalan dapat mengubah hitungan.
- SKD26-SET10-TIU-032 menggunakan sudut rotasi bertambah 45° tiap tahap; pastikan konvensi searah jarum jam dinyatakan eksplisit agar tidak ambigu.
- Audit figural memeriksa representasi teks/simbol, bukan pixel-level sign-off desktop/mobile.

## Tindak lanjut
1. Pertahankan kunci seluruh 35 butir.
2. Perjelas asumsi jalan dua arah pada SKD26-SET10-TIU-027.
3. Perjelas arah rotasi pada SKD26-SET10-TIU-032 bila belum dinyatakan di stimulus visual.
4. Jalankan visual QA desktop/mobile untuk 032–035.
5. Minta reviewer TIU independen memeriksa ketunggalan jawaban, asumsi, dan kualitas distraktor.
6. Jangan menetapkan kalibrasi empiris tanpa data respons peserta nyata.

**Kesimpulan:** Set 10 TIU telah melewati screening substantif awal 35/35. Tidak ditemukan kesalahan hitung atau kunci yang jelas; satu asumsi pada soal rute dan kejelasan arah rotasi perlu diperkuat. Seluruh item tetap menunggu review SME dan kalibrasi empiris.
