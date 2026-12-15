# TKP Set 08 — Audit Substantif dan Revisi Editorial

Tanggal: 15 Desember 2026  
Branch: `qa/tkp-set08-deep-audit-20261215`  
Cakupan: `SKD26-SET08-TKP-001`–`SKD26-SET08-TKP-045` (45 butir)

## Pekerjaan yang sudah diterapkan
- Redesign konteks dan opsi pada 45/45 soal.
- Menulis alasan spesifik untuk kelima opsi pada 45/45 soal (225 alasan skor).
- Menyusun ulang gradasi skor 1–5 berdasarkan kelengkapan tindakan, kepatuhan, dampak layanan, kewenangan, dan akuntabilitas.
- Menyinkronkan kunci jawaban dengan peta skor.
- Menyeimbangkan posisi kunci A–E: A=9, B=9, C=9, D=9, E=9.
- Menyalin revisi ke `data/bank.json`, yaitu sumber yang dimuat aplikasi melalui `/data/bank.json`.

## Pemeriksaan struktural
- Soal: 45/45.
- Opsi: 225/225.
- Peta skor unik 1,2,3,4,5: 45/45.
- Kunci bernilai 5: 45/45.
- Kesalahan sinkronisasi otomatis: 0.
- Distribusi kunci: seimbang 9 per huruf.

## Temuan reinspection yang masih terbuka
**Bias panjang opsi belum lolos.** Pada pemeriksaan otomatis awal setelah redesign, 40/45 kunci masih menjadi opsi terpanjang atau seri terpanjang. Ini harus diperbaiki dengan penyuntingan panjang opsi secara substantif, bukan menambahkan kata pengisi. Karena itu Set 08 belum boleh dinyatakan lolos final reinspection.

## Batas validasi
- Seluruh butir tetap berstatus `perlu_tinjauan_SME`.
- Kesulitan tetap `Belum dikalibrasi`.
- Skor 1–5 adalah rubrik editorial latihan, bukan kunci resmi BKN.
- Belum ada klaim validasi ahli eksternal atau kalibrasi psikometrik.

## Keputusan
Status: **REVISED — REINSPECTION PENDING**.  
Pekerjaan berikutnya: pass khusus panjang opsi dan kualitas distraktor, kemudian reinspection seluruh 45 soal.
