# Status integrasi #46–54

Untuk perubahan setelah #54, lihat [integrasi bank dan daftar ID yang berubah](../../audits/integrasi-bank-2026-12-17.md). Keterangan berikut merujuk pada snapshot #54.

Baseline Git adalah 3d05b2e. Urutan review mengikuti main → #46 → #47 → #48 → #49 → #50 → #51 → #52 → #53 → #54. Laporan audit dan rekomendasi pada tiap tahap menggambarkan snapshot asal. Gunakan bank kanonis dan hasil pengujian ulang untuk melihat kondisi aktif.

- #46 memuat revisi aktif SET10-TIU-029, tiga matriks dan 20 silogisme. Berkas pr-46.json menyimpan seluruh 165 usulan asli, termasuk versi lama soal yang direvisi. Periksa per ID sebelum mengadopsi usulan lain. Pertahankan alasan per opsi di main.
- #47–49 menyimpan laporan TWK, TIU dan TKP. Temuan lama perlu diperiksa ulang terhadap bank aktif.
- #50–54 menyimpan 180 + 45 + 45 + 45 + 45 usulan TKP Set 01–08. Seluruh 450 soal TKP aktif tetap sama dengan main. Jangan gunakan berkas review sebagai input konverter.
- Setiap JSON menyimpan sourceBase, sourceCommit, sourcePR dan objek soal asli yang berubah pada tahap itu. Status PENDING_INDEPENDENT_REVIEW berlaku untuk seluruh usulan, termasuk ketika catatan historis dalam objek menyatakan tahap editorial selesai.

## Sebelum rilis

Tinjau alasan skor secara independen, terutama SET05-TKP-016/027/045, SET06-TKP-043 dan SET07-TKP-003/024/027/039. Dokumentasikan keputusan per ID. Jalankan kembali pengujian, konversi dan audit setelah perubahan. Untuk pilot Set 08 gunakan option_index kanonis 0–4 (A–E) sebelum pengurutan berdasarkan skor atau pengacakan tampilan. Pilot sintetis hanya menguji alat.

Persetujuan SME, kalibrasi empiris, QA Preview terautentikasi dan smoke test sinkronisasi dua perangkat di produksi masih tertunda.
