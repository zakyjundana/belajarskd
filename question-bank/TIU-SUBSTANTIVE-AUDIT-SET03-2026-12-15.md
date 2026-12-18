# Audit Substantif TIU — Set 03
Tanggal: 15 Desember 2026
Branch: `qa/tiu-substantive-audit-20261215`
Sumber bank: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 35/35 butir TIU Set 03 diperiksa: deret, persentase, rasio, kecepatan kerja, silogisme, induksi, kecukupan data, penalaran analitis, interpretasi data, dan figural.
- Ini merupakan screening editorial/akademik berbantuan AI, bukan sign-off SME independen atau kalibrasi psikometrik empiris.
- Tidak ada perubahan kunci, stem, opsi, pembahasan, atau runtime.
- Semua item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 35 butir diperiksa.
- Tidak ditemukan kesalahan hitung atau kunci yang jelas pada screening ini.
- Tidak ada rekomendasi perubahan kunci.

## Pemeriksaan per kelompok
- Deret angka: SKD26-SET03-TIU-001–003 — kubik, Fibonacci, dan faktor perkalian berurutan sesuai.
- Persentase: SKD26-SET03-TIU-004–009 — seluruh hitungan sesuai.
- Perbandingan: SKD26-SET03-TIU-010–014 — rasio dan pembagian jumlah sesuai.
- Kecepatan kerja: SKD26-SET03-TIU-015–018 — laju gabungan dan pembulatan sesuai.
- Silogisme: SKD26-SET03-TIU-019–023 dan 026 — simpulan mengikuti premis, termasuk negasi dan relasi subset.
- Penalaran induktif: SKD26-SET03-TIU-024 — kesimpulan analogis menggunakan bahasa kemungkinan, tidak mengklaim hasil pasti.
- Kecukupan data: SKD26-SET03-TIU-025 — kedua pernyataan bersama diperlukan untuk memastikan x>y.
- Penalaran analitis: SKD26-SET03-TIU-027 — bukti hasil intervensi serupa pada konteks pembanding memperkuat rencana, meskipun bukan bukti kausal tunggal.
- Interpretasi data: SKD26-SET03-TIU-028–031 — persentase capaian, persentase responden, sisa anggaran, dan agregasi rata-rata sesuai.
- Figural: SKD26-SET03-TIU-032–035 — rotasi, penggandaan jumlah, gerak dua penanda, dan matriks siklik konsisten.

## Catatan pemeriksaan khusus
- SKD26-SET03-TIU-031: perhitungan kelompok menghasilkan 96 + 90 + 80 = 266. Field kunci B (266) sesuai; pembahasan juga menyebut B sebagai kunci benar dan D (276) bukan hasil perhitungan. Pertahankan kesesuaian field kunci dan pembahasan ini saat sinkronisasi source/runtime.
- Stimulus figural perlu diperiksa secara visual setelah dirender di desktop dan mobile; audit ini memverifikasi pola dari teks/simbol sumber, bukan pixel-level rendering.

## Tindak lanjut
1. Pertahankan kunci seluruh 35 butir.
2. Pastikan sinkronisasi SKD26-SET03-TIU-031 tetap menggunakan kunci B pada source dan runtime.
3. Lakukan pemeriksaan visual figural desktop/mobile.
4. Minta reviewer TIU independen memeriksa ketunggalan pola, distraktor, dan kesulitan.
5. Jangan mengklaim kalibrasi empiris tanpa data respons peserta nyata.

**Kesimpulan:** Set 03 TIU telah melewati screening substantif awal 35/35. Tidak ditemukan kesalahan kunci atau hitung yang jelas; seluruh item tetap menunggu review SME dan kalibrasi empiris.
