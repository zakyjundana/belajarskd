# Rekonsiliasi editorial 17 Desember 2026

Pembaruan atas [laporan integrasi](integrasi-bank-2026-12-17.md), dibandingkan dengan e29bb0b. Seluruh 1.100 ID dipertahankan. Gunakan hash versi bank saat mengolah hasil lama karena teks, opsi dan bobot latihan berubah.

## TIU

Dengan ambang Jaccard V7 tetap 0,82, hasil berubah dari 13 pasangan menjadi nol. Tidak ada pengecualian ID. Pengujian menghitung kembali jawaban 190 butir numerik dan memeriksa seluruh sel matriks.

| Set | Nomor TIU yang diubah | Penalaran |
|---|---|---|
| 02 | 016, 018 | Sisa pekerjaan setelah satu tim memulai dan pencarian laju mesin kedua |
| 03 | 016, 018 | Perubahan jumlah regu dan giliran kerja |
| 04 | 018 | Hari-orang setelah penambahan operator |
| 06 | 035 | Pemeriksaan siklus bentuk di dua sumbu |
| 07 | 014, 035 | Rasio berdasarkan selisih persediaan dan perkalian jumlah simbol |
| 09 | 018 | Debit bersih dengan volume awal |
| 10 | 013, 018 | Perubahan status dalam total tetap dan penyesuaian kapasitas setelah gangguan |

## TKP

[Daftar per opsi](rekonsiliasi-48.csv) mencatat bobot sebelum dan sesudah. Untuk 25 butir SET01 dengan skor berbeda, gunakan rubrik editorial Batch 02 yang telah dikalibrasi secara internal, termasuk alasan per opsi. Pertahankan teks dan huruf semua 48 opsi yang semula berbeda. Selaraskan 33 opsi lain agar kelima tingkat skor membentuk satu urutan konsisten per soal. Seluruh 183 teks yang dapat dibandingkan kini cocok. Tidak ada perubahan pada 425 butir TKP lainnya. Paket peninjauan R3 tetap tanpa label penilai.

Kesepakatan dua representasi bank tidak membuktikan validitas bobot. Penilaian SME, pilot empiris dan pemeriksaan UI terautentikasi masih terbuka. Pertahankan batas rilis pada PR asal. Skor bukan kunci resmi BKN.

## Pengujian

290 tes Node, 13 tes Python, empat audit bank, verifikasi hasil konversi, 44 pasangan paket SME dan 4.320 permutasi opsi lulus. Benchmark sintetis dan uji alat kalibrasi selesai tanpa menetapkan ambang empiris.
