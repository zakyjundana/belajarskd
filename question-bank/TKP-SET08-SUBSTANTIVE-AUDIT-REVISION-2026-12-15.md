# TKP Set 08 — Audit Substantif dan Revisi Editorial

Tanggal: 15 Desember 2026  
Branch: `qa/tkp-set08-deep-audit-20261215`  
Cakupan: `SKD26-SET08-TKP-001`–`SKD26-SET08-TKP-045` (45 butir)

## Revisi yang sudah diterapkan
- Redesign konteks dan opsi pada 45/45 soal.
- Alasan spesifik kelima skor pada 45/45 soal (225 alasan).
- Sinkronisasi kunci dan peta skor; distribusi kunci A–E masing-masing 9.
- Revisi opsi benar agar tidak menjadi opsi terpanjang atau seri terpanjang pada pemeriksaan otomatis.
- Revisi tambahan pada skenario layanan, relawan, dan anti-radikalisme untuk mengurangi ambiguitas; khususnya membedakan keyakinan/perbedaan pendapat dari ajakan kekerasan yang eksplisit.
- Sinkronisasi ke `data/bank.json`, yang dimuat aplikasi melalui `/data/bank.json`.

## Reinspection otomatis terkini
- Soal: 45/45.
- Opsi: 225/225.
- Peta skor berisi tepat 1,2,3,4,5: 45/45.
- Kunci bernilai 5: 45/45.
- Kesalahan sinkronisasi skor: 0.
- Kunci terpanjang atau seri terpanjang: 0 soal.
- Opsi duplikat: 0 soal.
- Pembahasan yang kehilangan salah satu alasan skor 1–5: 0 soal.
- Rentang panjang opsi di atas 35 karakter: 26 soal.

## Temuan yang masih terbuka
Walaupun kunci tidak lagi menjadi opsi terpanjang, pemeriksaan panjang belum final. Pada 26 soal, rentang antara opsi terpanjang dan terpendek masih lebih dari 35 karakter. Ini berisiko menciptakan petunjuk panjang opsi, termasuk kemungkinan kunci menjadi terlalu pendek. Perlu penyuntingan distraktor secara substantif dan pemeriksaan manual, bukan menambah kata pengisi.

## Batas validasi
- Semua soal tetap berstatus `perlu_tinjauan_SME`.
- Kesulitan tetap `Belum dikalibrasi`.
- Skor 1–5 merupakan rubrik editorial latihan, bukan kunci resmi BKN.
- Belum ada klaim review ahli eksternal atau kalibrasi psikometrik.

## Keputusan
Status: **REVISED — LENGTH-BALANCE AND FULL REINSPECTION PENDING**.  
Jangan merge sebelum penyuntingan rentang panjang opsi, pemeriksaan substantif manual 45 soal, dan reinspection final selesai.
