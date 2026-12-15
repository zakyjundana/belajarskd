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

## 3. Browser/UI QA — fixture publik terisolasi

Halaman QA khusus dibuat pada `qa/figural-preview.html` dengan JavaScript terpisah `assets/figural-preview.js`. Halaman memuat snapshot 40 butir dari bank kanonis, kontrol filter kelompok, pemilihan opsi (state visual lokal), dan toggle pembahasan. Tidak menyimpan jawaban atau progres. Route dan asset dimasukkan ke allowlist publik secara exact-match; halaman diberi `noindex,nofollow` dan tidak membuka route aplikasi belajar.

Preview: `https://qa-tiu-audit-pass-01.belajarskd.pages.dev/qa/figural-preview.html`

Hasil pemeriksaan browser:
- Desktop: HTTP 200; 40 item fixture tampil; indikator halaman melaporkan tidak ada overflow horizontal pada viewport terukur 1905 px.
- Mobile: HTTP 200; 40 item fixture tampil; indikator halaman melaporkan tidak ada overflow horizontal pada viewport terukur 360 px.
- Kedua mode menampilkan empat kelompok stimulus, opsi A–E, kunci, dan pembahasan pada hasil ekstraksi halaman.
- Catatan: runner browser tidak mempertahankan persis dimensi viewport yang diminta (1440×1000 dan 390×844); yang terbaca oleh halaman masing-masing 1905 px dan 360 px. Karena itu bukti ini mengonfirmasi layout responsif pada ukuran desktop/mobile yang terukur, bukan pengujian pixel-perfect tepat pada dimensi permintaan.
- Screenshot dihasilkan oleh runner, tetapi tidak dapat diperiksa secara visual dalam sesi ini. Klaim QA dibatasi pada status HTTP, konten yang dirender/terekstrak, dan indikator overflow dari halaman.

## 4. Browser/UI QA — bukti dan batasan

Halaman `/latihan` tetap berada di balik autentikasi. Untuk menguji visual stimulus tanpa membuka fitur akun, dibuat fixture publik terbatas `qa/figural-preview.html` yang berisi snapshot 40 butir, pilihan opsi, dan pembahasan. Route fixture serta satu asset JS diberi allowlist exact-match; tidak ada route aplikasi utama yang dibuka.

Hasil pengujian fixture:
- Desktop: HTTP 200; 40 butir tampil; halaman melaporkan tidak ada overflow horizontal pada lebar terukur 1905 px.
- Mobile: HTTP 200; 40 butir tampil; halaman melaporkan tidak ada overflow horizontal pada lebar terukur 360 px.
- Opsi, simbol Unicode, matriks teks, kunci, dan pembahasan berhasil diekstrak pada kedua mode.
- Runner tidak mempertahankan viewport yang diminta persis (1440×1000 dan 390×844), dan screenshot tidak dapat diperiksa visual dalam sesi ini. Hasil ini merupakan responsive/content QA, bukan pixel-perfect visual sign-off.

## 4. Keputusan Pass 12

- [x] Inventaris 40 ID figural (10 per kelompok) dikonfirmasi dari bank kanonis.
- [x] Pengulangan pola dan risiko representasi Unicode dicatat.
- [x] Preview branch dicoba pada desktop dan mobile; keduanya terhalang autentikasi saat membuka latihan.
- [x] Redesign editorial 40/40 butir figural diterapkan pada bank kanonis, ID dan kuota dipertahankan.
- [x] Kunci A–E seimbang (8 masing-masing); lima opsi unik dan kunci cocok dengan opsi pada seluruh 40 butir.
- [x] Koreksi Pass 12: pemisah urutan arah diubah menjadi koma agar tidak tertukar dengan glyph panah ke kanan; dua kelompok bentuk-isi/outline dikoreksi agar kunci dan penjelasan sesuai urutan atribut.
- [x] Fixture browser diperbarui dari snapshot bank setelah koreksi.
- [ ] Validasi independen satu-jawaban, kewajaran distraktor, dan tingkat kesulitan oleh SME tetap wajib.
- [ ] Visual sign-off pixel-perfect belum tersedia; browser QA hanya memverifikasi render/konten dan overflow pada lebar aktual yang terukur.

**Keputusan:** redesign editorial Pass 12 selesai secara internal dan lolos pemeriksaan struktural/aturan pola awal. Status tetap `perlu_tinjauan_SME`; difficulty belum dikalibrasi. PR #46 tetap Draft sampai SME review, validasi visual yang lebih presisi, dan rekonsiliasi warning editorial terselesaikan.
