# Pass 17 — Audit Substansi Verbal dan Figural

Tanggal: 15 Desember 2026  
Branch: `qa/tiu-audit-pass-01`  
Pull request: #46 (Draft)

## Cakupan inventaris
Pass ini mencakup 130 soal TIU non-numerik:
- Verbal – Silogisme: 50
- Penalaran induktif: 10
- Kecukupan data: 10
- Silogisme tiga premis: 10
- Penalaran analitis: 10
- Figural (rotasi arah, pertambahan jumlah, pola posisi, matriks simbol): 40

## Pemeriksaan yang dilakukan
- Kelengkapan ID, lima opsi A–E, dan referensi kunci jawaban.
- Penelaahan logika pada contoh/kelompok silogisme, implikasi, modus tollens, analogi induktif, dan argumen sebab-akibat.
- Pemeriksaan sepuluh soal kecukupan data terhadap apakah tiap pernyataan sendiri atau gabungan menghasilkan satu jawaban unik.
- Pemeriksaan sepuluh pola posisi figural dengan lintasan delapan posisi dan aturan gerak yang tertulis.
- Pemeriksaan sepuluh pola rotasi arah terhadap kompas delapan arah, termasuk pola tetap dan pola bertahap/bergantian.
- Penelaahan pola pertambahan jumlah dan matriks simbol pada inventaris figural.

## Hasil struktural
- 130 butir terinventarisasi.
- ID unik: PASS.
- Lima opsi A–E: PASS.
- Kunci merujuk pada salah satu opsi: PASS.
- Status seluruh butir tetap `perlu_tinjauan_SME`: PASS.

## Temuan dan koreksi
Tidak ada perubahan pada bank soal dalam Pass 17. Pemeriksaan aturan figural tidak menghasilkan koreksi kunci yang terkonfirmasi pada pola posisi/rotasi yang diuji. Pemeriksaan kecukupan data pada sepuluh butir juga tidak menghasilkan konflik kunci yang terkonfirmasi.

## Batasan penting
Pass ini merupakan audit editorial/aturan dan validasi struktur berbantuan program. Ini bukan penilaian independen oleh dua SME, bukan pengujian psikometrik, dan bukan pengganti pemeriksaan tampilan simbol pada browser/perangkat nyata. Seluruh 130 butir tetap berstatus menunggu review SME; matriks Pass 17 secara sengaja menandai status tersebut dan tidak menyamarkannya sebagai kelulusan final.

## Artefak
Matriks per butir tersedia pada `question-bank/TIU-AUDIT-PASS-17-MATRIX.csv`.

## Next step
Pass 18 — audit rilis lintas 1.100 soal, validasi konsistensi metadata, jumlah soal per paket, status review, kunci, dan readiness PR. Penutupan PR tetap diblokir sampai SME sign-off dan CI yang relevan terverifikasi.
