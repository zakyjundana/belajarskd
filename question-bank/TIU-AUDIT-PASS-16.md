# Pass 16 — Audit Ulang Numerik

Tanggal: 15 Desember 2026  
Branch: `qa/tiu-audit-pass-01`  
Pull request: #46 (Draft)

## Cakupan
Audit silang dilakukan pada 130 soal TIU numerik:
- Perbandingan: 50 soal
- Kecepatan kerja: 40 soal
- Interpretasi data: 40 soal

Pemeriksaan mencakup konsistensi aritmetika pada rumus/pembahasan, kecocokan hasil dengan opsi dan kunci, kejelasan satuan, serta kecukupan informasi pada stimulus.

## Temuan kritis dan koreksi
**SKD26-SET03-TIU-031 — Interpretasi data**

Stimulus memuat tiga kelompok:
- A: 12 × 8 = 96
- B: 10 × 9 = 90
- C: 8 × 10 = 80

Total yang benar adalah 96 + 90 + 80 = **266**. Opsi B berisi 266, sedangkan kunci sebelumnya menunjuk D (276). Pembahasan lama juga sudah menghitung 266, sehingga terdapat konflik antara hasil hitung dan kunci. Kunci diperbaiki dari **D menjadi B** dan pembahasan diperluas dengan evaluasi distraktor A–E.

## Hasil validasi setelah koreksi
- 130 soal dalam tiga topik tetap tersedia.
- ID unik pada cakupan: PASS.
- Lima opsi A–E: PASS.
- Semua kunci mengacu pada opsi yang tersedia: PASS.
- Koreksi soal SET03-TIU-031: PASS.
- Seluruh status tetap `perlu_tinjauan_SME`: PASS.

## Catatan batas audit
Koreksi di atas adalah temuan substantif yang terkonfirmasi. Audit aritmetika otomatis untuk variasi stimulus numerik lain tidak selalu dapat disimpulkan hanya dari pola teks; karena itu laporan ini tidak mengklaim seluruh 130 soal telah mendapat validasi matematis independen penuh. Distraktor pada tiap butir masih perlu pemeriksaan editorial dan SME, terutama untuk memastikan tiap opsi salah merepresentasikan miskonsepsi yang masuk akal.

## Next step
Pass 17 — audit substansi verbal dan figural, termasuk validitas inferensi, keunikan pola, kecocokan stimulus–opsi, serta keterbacaan pada tampilan.
