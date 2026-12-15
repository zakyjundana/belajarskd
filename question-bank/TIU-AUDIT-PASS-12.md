# TIU Audit — Pass 12: Figural & Browser/UI QA

**Branch:** `qa/tiu-audit-pass-01`  
**PR:** #46 (tetap Draft)  
**Sumber kanonis:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Status:** audit awal 40 butir selesai; redesign kanonis dan visual QA penuh masih terbuka karena akses halaman latihan pada preview diarahkan ke autentikasi.

## 1. Cakupan dan inventaris

Cakupan tepat 40 butir: TIU nomor 032–035 pada masing-masing 10 paket. Total bank sebelum perubahan: 1.100 item, 350 TIU.

| Kelompok | Jumlah | Pola dominan pada versi yang diaudit |
|---|---:|---|
| Rotasi arah (032) | 10 | Perpindahan satu sektor tetap pada kompas delapan arah |
| Pertambahan jumlah (033) | 10 | Bentuk bergantian, jumlah bertambah satu setiap tahap |
| Pola posisi (034) | 10 | Satu simbol bergerak satu posisi ke kanan pada siklus empat |
| Matriks simbol (035) | 10 | Matriks siklik 3×3; setiap baris/kolom memuat tiga simbol satu kali |

## 2. Temuan editorial

### P0 — variasi kompetensi terlalu rendah
- **Rotasi:** 10 butir mengulang aturan satu langkah searah jarum jam. Belum menguji rotasi dengan besar sudut berbeda, refleksi, atau transformasi bertahap.
- **Jumlah:** seluruh butir mengulang pola dua bentuk selang-seling dan penambahan satu elemen. Variasi perlu menguji perubahan jumlah nonkonstan, pergiliran atribut, serta kombinasi bentuk/isi.
- **Posisi:** semua butir mengulang satu objek yang bergerak linear lalu kembali ke awal. Perlu gerak dua objek, lintasan siklik dengan kecepatan berbeda, refleksi di batas, dan perpindahan diagonal/berbasis grid.
- **Matriks:** seluruh butir mengulang Latin square 3×3 dari tiga simbol. Perlu aturan komposit baris-kolom, rotasi/refleksi, jumlah elemen, dan atribut isi yang berbeda.

### P0 — representasi visual
Stimulus dan opsi saat ini disimpan sebagai string Unicode biasa. Ini rentan pada perbedaan fallback font, baseline, lebar glyph, serta kemiripan karakter. Matriks juga memakai spasi teks, bukan grid visual terstruktur. Audit teks tidak dapat menyimpulkan kesetaraan tampilan glyph lintas browser.

### P1 — kualitas item
- Semua 40 butir harus tetap diperiksa satu jawaban benar, distraktor yang masuk akal, dan pembahasan yang menjelaskan aturan secara eksplisit.
- Opsi perlu dibedakan secara visual dan semantik; jangan memakai glyph yang hanya berbeda tipis atau tidak tersedia pada font umum.
- Label difficulty tidak boleh dianggap terkalibrasi hanya dari penilaian editorial.

## 3. Browser/UI QA — bukti dan batasan

Preview branch yang diperiksa:
`https://qa-tiu-audit-pass-01.belajarskd.pages.dev`

| Pemeriksaan | Desktop | Mobile |
|---|---|---|
| Viewport yang diminta | 1440×1000 | 390×844 |
| HTTP response | 200 | 200 |
| Halaman yang benar-benar dirender | `/account?next=/latihan` | `/account?next=/latihan` |
| Status | Terhalang autentikasi | Terhalang autentikasi |

Akses ke `/latihan` dialihkan ke halaman akun pada kedua viewport. Dengan demikian:
- Respons halaman akun dan metadata viewport teramati.
- **Belum ada bukti** bahwa halaman latihan figural, opsi, glyph, matriks, atau kontrol jawaban berhasil dirender.
- Tidak ada klaim bahwa visual QA desktop/mobile untuk latihan telah lulus.

Diperlukan sesi browser yang sudah terautentikasi atau preview QA khusus yang menyediakan halaman latihan tanpa membuka data akun. Setelah itu uji minimal: seluruh empat tipe stimulus, opsi, pemilihan jawaban, pembahasan, overflow horizontal, line wrapping, dan keterbacaan glyph pada kedua viewport.

## 4. Keputusan Pass 12

- [x] Inventaris 40 ID figural (10 per kelompok) dikonfirmasi dari bank kanonis.
- [x] Pengulangan pola dan risiko representasi Unicode dicatat.
- [x] Preview branch dicoba pada desktop dan mobile; keduanya terhalang autentikasi saat membuka latihan.
- [ ] Redesign substansi 40 butir dan validasi independen satu-jawaban belum diterapkan ke bank kanonis.
- [ ] Visual QA latihan pada browser desktop/mobile belum dapat diselesaikan.
- [ ] SME review tetap wajib.

**Keputusan:** jangan menandai Pass 12 selesai atau mengklaim redesign/UI QA lulus. Pertahankan bank kanonis tanpa perubahan yang belum tervalidasi dan PR #46 tetap Draft. Lanjutkan redesign dalam batch terkontrol setelah spesifikasi visual dan akses halaman latihan dapat diuji.
