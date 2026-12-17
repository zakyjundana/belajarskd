# Integrasi bank latihan SKD, 17 Desember 2026

Bank aktif tetap berstatus `draft_requires_SME_review`. Baseline perubahan konten adalah #54 (`3638008`) setelah #46–53. Cabang integrasi juga memuat catatan historis #45, validator #56 dan perbaikan tampilan #57. Laporan lama dan berkas `question-bank/review/pr-*.json` menggambarkan versi asal. Jangan menyalin usulan lama secara massal ke bank aktif.

## Perubahan terhadap #54

33 dari 1.100 butir berubah. Semua ID, posisi, huruf kunci, dan peta skor kanonis dipertahankan. Tiga butir TKP berganti skenario dan semua opsinya. Jangan gabungkan respons pilot lama dan baru hanya berdasarkan ID. Gunakan versi atau hash bank saat membandingkan hasil.

| Set | TWK | TIU | TKP |
|---|---|---|---|
| 01 | 014 | 032 | 026, 032, 035, 042 |
| 02 | 010 | 032 | 038 |
| 03 | 011 | 032 | 034 |
| 04 | 007 | 032 | 036 |
| 05 | 013 | 032 | 018 |
| 06 | 005 | 032 | 031 |
| 07 | 009 | 032 | 045 |
| 08 | 013 | 032 | 035 |
| 09 | 015 | 032 | 005 |
| 10 | 005 | 032 | 037 |

- SET01-TKP-032, 035 dan 042 menguji respons terhadap ajakan kekerasan, pengusiran diskriminatif dan penyalahgunaan fasilitas. Periksa alasan setiap skor secara independen. Jumlah soal anti radikalisme naik dari 62 menjadi 65, tersebar di sepuluh set.
- TIU-032 di setiap set menguji analogi rotasi dengan dua contoh. Bank tetap kini memiliki 10 analogi, 20 serial dan 10 matriks. Generator dinamis tetap tersedia.
- Sepuluh TWK dan sepuluh TKP mendapat konteks keputusan yang lebih jelas. Duplikasi opsi B dan D pada SET02-TWK-010 diperbaiki. Pembanding editorial berasal dari [indeks publik Menengah 01](https://belajarskd.my.id/#video/m1) melalui Firecrawl. Redaksi dibuat untuk bank ini. Distribusi pembanding tidak dijadikan standar resmi.

## Hasil pengujian

- Konversi ulang identik per bita. 650 soal objektif dan 450 TKP sejajar antara sumber dan situs. Empat audit npm selesai tanpa kesalahan struktur. Cabang gabungan lulus 289 tes Node dan 13 Python. Seluruh 120 urutan opsi pada 33 butir yang diubah mempertahankan jawaban, bobot dan pembahasan dalam pengujian renderer.
- Perbandingan dengan bank alternatif menemukan 48 selisih dari 150 teks opsi yang masih sama. Sebelumnya 48 dari 160. Tidak ada konflik bobot untuk opsi identik di dalam bank kanonis. Audit runtime kini menghitung angka ini dari data.
- Paket TKP R2 mencakup 450 butir. Templat mengandung 24 kolom termasuk kualifikasi peninjau. Paket V7 R2 memperbarui 15 pasangan dan lulus validasi untuk 44 pasangan tanpa label. Strata lama hanya untuk riwayat. Ambil sampel baru sebelum kalibrasi.
- Hasil V7 tetap REVIEW. Seluruh 13 pasangan yang ditandai sama dengan baseline. Benchmark 10.000 butir dan uji kalibrasi sintetis selesai. Belum ada ambang tervalidasi secara empiris.
- Simulasi terpisah bersama resolusi navigasi #39 (`7902bd3`) lulus 296 tes Node, 13 Python, empat audit dan validasi paket. Perubahan redeem tidak disertakan dalam cabang bank.

## Sebelum penggabungan

Gunakan riwayat Git yang mempertahankan commit asal bila menggabungkan cabang bertumpuk. Hindari menerapkan ulang berkas bank dari PR lama. Jika cabang sumber berubah, periksa ulang per ID serta jalankan konversi, tes dan audit. Catatan delapan butir SET05–07 di README review tetap terbuka. Peninjauan SME, rubrik independen, pilot empiris, QA Preview terautentikasi dan uji sinkronisasi dua perangkat belum selesai.
