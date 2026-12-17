# Audit Substantif TIU — Set 01
Tanggal: 15 Desember 2026
Branch: `qa/tiu-substantive-audit-20261215`
Sumber bank: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 35/35 butir TIU Set 01 diperiksa: aritmetika, ketunggalan pola, silogisme, penalaran induktif, kecukupan data, interpretasi data, dan figural.
- Ini merupakan screening editorial/akademik berbantuan AI, bukan sign-off SME independen atau kalibrasi psikometrik empiris.
- Tidak ada kunci, stem, opsi, pembahasan, atau runtime yang diubah.
- Semua item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 35 butir diperiksa.
- 1 temuan prioritas sedang pada kekuatan klaim kausal dalam pembahasan penalaran analitis.
- Tidak ditemukan kesalahan hitung atau kunci yang jelas pada 34 butir lainnya dalam screening ini.

## Temuan

### Prioritas sedang

#### SKD26-SET01-TIU-027 — klaim program sarapan sekolah
- Kunci C tepat sebagai pernyataan yang paling memperkuat klaim: sekolah pembanding yang belum menjalankan program tetap memiliki kehadiran sekitar 88% pada periode yang sama.
- Pembahasan menyebut kelompok pembanding “menyingkirkan penjelasan lain”. Ini terlalu kuat: satu kelompok pembanding observasional dapat memperkuat dugaan, tetapi belum menyingkirkan semua faktor perancu atau membuktikan hubungan sebab-akibat.
- Rekomendasi: ubah menjadi “kelompok pembanding mengurangi kemungkinan bahwa kenaikan disebabkan tren umum pada periode yang sama, sehingga memperkuat dugaan kontribusi program. Namun, data observasional ini belum membuktikan bahwa program merupakan satu-satunya penyebab.”
- Status: perbaiki pembahasan; kunci C tetap.

## Pemeriksaan per kelompok
- Numerik deret angka: SKD26-SET01-TIU-001–003 — pola dan suku berikutnya sesuai.
- Persentase: SKD26-SET01-TIU-004–009 — seluruh perhitungan sesuai.
- Perbandingan: SKD26-SET01-TIU-010–014 — pembagian rasio dan hasil sesuai.
- Kecepatan kerja: SKD26-SET01-TIU-015–018 — laju gabungan dan pembulatan sesuai.
- Silogisme: SKD26-SET01-TIU-019–023 dan 026 — inferensi mengikuti premis; tidak ditemukan lompatan dari sebagian menjadi semua.
- Penalaran induktif: SKD26-SET01-TIU-024 — kesimpulan menggunakan bahasa probabilistik yang sebanding dengan data.
- Kecukupan data: SKD26-SET01-TIU-025 — pernyataan (2) saja cukup karena langsung menghasilkan a+b=9.
- Penalaran analitis: SKD26-SET01-TIU-027 — kunci tepat; pembahasan perlu dilunakkan sebagaimana temuan.
- Interpretasi data: SKD26-SET01-TIU-028–031 — persentase, perbandingan pencapaian, perubahan, dan agregasi sesuai.
- Figural: SKD26-SET01-TIU-032–035 — arah rotasi, pertambahan jumlah, perpindahan posisi, dan matriks simbol konsisten dengan aturan yang dinyatakan.

## Tindak lanjut
1. Perbaiki pembahasan SKD26-SET01-TIU-027 agar tidak mengklaim kontrol observasional menghilangkan seluruh faktor perancu.
2. Jalankan ulang tes aritmetika, silogisme, kecukupan data, dan figural setelah perubahan sumber.
3. Minta reviewer TIU independen memeriksa keunikan pola, asumsi, distraktor, dan tingkat kesulitan.
4. Jangan menetapkan status kalibrasi tanpa data respons peserta nyata.

**Kesimpulan:** Set 01 TIU telah melewati screening substantif awal 35/35. Tidak ada kunci yang diubah. Satu perbaikan pembahasan direkomendasikan; seluruh item tetap menunggu review SME dan kalibrasi empiris.
