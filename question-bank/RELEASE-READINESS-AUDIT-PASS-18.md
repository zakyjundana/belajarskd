# Pass 18 — Audit Rilis Lintas Bank Soal

Tanggal: 15 Desember 2026  
Branch: `qa/tiu-audit-pass-01`  
Pull request: #46 (Draft)

## Inventaris rilis
- Paket: 10
- Total soal: 1100
- TWK: 300
- TIU: 350
- TKP: 450

Setiap paket berisi 110 soal dengan komposisi TWK 30, TIU 35, dan TKP 45.

## Hasil pemeriksaan otomatis
- Jumlah paket dan total soal: PASS.
- Komposisi seluruh paket: PASS.
- ID unik dan tidak kosong: PASS.
- Lima opsi A–E dan kunci valid: PASS.
- Pembahasan tidak kosong: PASS.
- TKP: skoring A–E lengkap, rentang 1–5, dan kunci sesuai skor tertinggi: PASS.

## Status editorial dan kalibrasi
Status review:
- perlu_tinjauan_SME: 1100

Distribusi kesulitan:
- Sedang: 270
- Sulit: 25
- Belum dikalibrasi: 805

**Seluruh 1.100 soal masih berstatus `perlu_tinjauan_SME`.** Sebanyak 805 soal berlabel `Belum dikalibrasi`; label ini tidak boleh dianggap sebagai level kesulitan final.

## Gate yang belum terpenuhi
1. SME independen harus memeriksa substansi, kunci, pembahasan, distraktor, dan kesesuaian materi untuk keseluruhan 1.100 soal.
2. Kalibrasi kesulitan memerlukan penilaian reviewer dan/atau data respons peserta; tidak dapat disahkan lewat pemeriksaan struktur.
3. Browser/UI QA final perlu dijalankan pada build terkini, khususnya keterbacaan simbol figural, tampilan mobile/desktop, navigasi, dan state pengerjaan.
4. CI harus memiliki workflow run terbaru yang berhasil; pencarian run untuk commit laporan Pass 17 tidak menemukan workflow run. Status CI terkini belum dapat dinyatakan lulus.
5. Setelah gate di atas, minta approval reviewer dan lakukan keputusan merge PR #46.

## Kesimpulan
**Release readiness: BLOCKED — menunggu SME, kalibrasi kesulitan, browser QA final, dan CI.** Validasi otomatis pada struktur dan konsistensi data bank lulus, tetapi tidak sama dengan validasi isi oleh ahli. PR tetap Draft dan tidak digabung pada pass ini.
