# TIU Audit — Pass 12: Figural Redesign & Browser/UI QA

**Branch:** `qa/tiu-audit-pass-01`  
**PR:** #46 — tetap Draft  
**Sumber kanonis:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Fixture QA:** `qa/figural-preview.html`  
**Status:** redesign editorial 40/40 diterapkan; structural checks dan browser content/responsive QA berjalan. SME review, pemeriksaan visual manusia, dan kalibrasi tetap terbuka.

## 1. Cakupan dan preservasi bank

- 40 butir figural: nomor TIU 032–035 pada masing-masing 10 paket.
- ID dipertahankan seluruhnya.
- Bank tetap 1.100 item; TIU tetap 350 item; 1.100 ID tetap unik.
- Setiap soal memiliki lima opsi unik, satu key yang tersedia, dan pembahasan.
- Distribusi kunci Pass 12: A=8, B=8, C=8, D=8, E=8.
- Semua 40 butir ditandai `perlu_tinjauan_SME`; difficulty menjadi `Belum dikalibrasi`.

## 2. Redesign editorial 40/40

| Kelompok | Jumlah | Perubahan pola |
|---|---:|---|
| Figural – Rotasi arah (032) | 10 | Variasi putaran 45°, 90°, 135°, 180°, arah berlawanan, pergiliran besar sudut, dan sudut yang meningkat bertahap |
| Figural – Pertambahan jumlah (033) | 10 | Selisih tetap, selisih berselang, penggandaan, bilangan segitiga, kuadrat, Fibonacci, pengurangan berselang, dan siklus tiga atribut |
| Figural – Pola posisi (034) | 10 | Dua penanda pada lintasan melingkar delapan posisi dengan kombinasi arah dan laju gerak berbeda |
| Figural – Matriks simbol (035) | 10 | Pergeseran siklik, rotasi arah, pola papan catur, penambahan jumlah, siklus atribut isi, jumlah per baris, dan konsistensi kolom/simetri |

Redesign mengubah aturan penalaran dan pembahasan, bukan sekadar mengganti angka atau glyph. Taksonomi topik kanonis tetap dipertahankan agar konverter dan ringkasan bank tetap kompatibel.

## 3. Pemeriksaan substansi internal

Pemeriksaan otomatis/terprogram yang dilakukan:
- 40 ID sasaran terambil tepat satu kali.
- 5 opsi unik per soal dan answer key selalu tersedia.
- Distribusi key A–E seimbang.
- Pola hitung jumlah, arah rotasi, posisi penanda, dan aturan matriks dicocokkan dengan kunci serta penjelasan saat penyusunan.
- Tidak ada perubahan pada 1.060 soal di luar target.

**Batasan:** pemeriksaan internal ini bukan SME review independen. Distraktor, ketunggalan jawaban dalam kondisi ujian, keterbacaan instruksi, kualitas pembahasan, dan kesesuaian tingkat kesulitan masih perlu dinilai reviewer manusia.

## 4. Browser/UI QA fixture

Halaman QA publik terisolasi:
`https://qa-tiu-audit-pass-01.belajarskd.pages.dev/qa/figural-preview.html`

Fixture memuat snapshot 40 butir kanonis, filter kelompok, pilihan opsi lokal, serta toggle pembahasan. Tidak menyimpan jawaban atau progres. Hanya route fixture dan asset JS yang diizinkan melalui exact-match allowlist; halaman menggunakan `noindex,nofollow`. Halaman latihan utama tetap dilindungi autentikasi.

| Pemeriksaan | Desktop | Mobile |
|---|---:|---:|
| HTTP | 200 | 200 |
| Soal yang tampil | 40 | 40 |
| Opsi dan pembahasan terdeteksi | Ya | Ya |
| Indikator overflow horizontal | Tidak ada | Tidak ada |
| Lebar viewport terukur oleh halaman | 1905 px | 360 px |

Runner tidak mempertahankan dimensi permintaan secara persis (1440×1000 dan 390×844); yang terukur adalah 1905 px dan 360 px. Screenshot berhasil dibuat, tetapi tidak dapat diperiksa visual dalam sesi ini. Karena itu hasil di atas adalah content/responsive QA, bukan pixel-perfect sign-off, pengujian interaksi lengkap, atau konfirmasi glyph identik di semua perangkat. Pemeriksaan ulang pada deployment final setelah fixture disinkronkan memastikan konten redesign terbaru sudah tampil di kedua viewport.

## 5. CI dan keputusan

- Node.js tests pada run terbaru yang telah selesai: 93/93 lulus.
- Converter test sempat gagal karena label subtopik figural berubah dan tidak cocok dengan taksonomi yang diharapkan. Label kanonis dipulihkan tanpa mengurangi variasi isi; run setelah koreksi: sukses.
- Run [49530255465](https://github.com/zakyjundana/belajarskd/actions/runs/49530255465) pada commit fixture final: **success**. Run [49530034092](https://github.com/zakyjundana/belajarskd/actions/runs/49530034092) untuk laporan Pass 12 juga **success**.

### Gate

- [x] Inventaris dan audit pola 40 butir.
- [x] Redesign editorial 40/40 diterapkan.
- [x] Struktur bank, opsi, key, ID, dan distribusi kunci diperiksa.
- [x] Fixture publik dibuat dan konten/responsivitas diuji di desktop serta mobile.
- [ ] Pemeriksaan visual manual pada screenshot dan perangkat/browser tambahan.
- [ ] SME review independen 40 butir (serta review TIU lain yang masih terbuka).
- [ ] Pilot peserta dan kalibrasi psikometrik.

**Keputusan:** Pass 12 mencapai redesign editorial dan content/responsive QA awal. Jangan menganggapnya sebagai persetujuan SME, pixel-perfect sign-off, atau kalibrasi. PR #46 tetap Draft sampai seluruh release gate dipenuhi.
