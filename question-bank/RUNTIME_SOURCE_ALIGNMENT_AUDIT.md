# Audit Keselarasan Sumber dan Runtime Website — Belajar SKD

**Tanggal pembaruan:** 12 Desember 2026  
**Branch:** qa/batch-01-reviewed-preview-20261212  
**Status:** 1.100/1.100 soal kanonis masuk bank website; 650/650 soal objektif memiliki penjelasan A–E dan masuk hasil konversi. Review manusia tetap wajib.  
**Sumber aktif:** data/BelajarSKD_QuestionBank_v3_draft.json → tools/convert_bank.py → data/bank.json → assets/app.js.

> **Status rilis:** draft_requires_SME_review. Lulus struktur dan sinkronisasi tidak berarti soal, kunci, dasar hukum, atau rubrik sudah tervalidasi ahli. Bank ini bukan produk resmi BKN/PANRB.

## 1. Sumber tunggal untuk website

Website menggunakan data kanonis v3. question-bank/batch-02.js beserta sidecar-nya adalah bank editorial alternatif. Banyak ID yang sama tidak membuktikan kontennya sama.

Pada perbandingan ID:
- 1.100 pasangan ID tersedia pada masing-masing bank.
- Hanya 141/1.100 stem sama persis secara literal.
- Hanya 195/1.100 set opsi sama persis secara literal.

Karena itu, catatan dari bank alternatif tidak boleh ditempel ke sumber aktif hanya berdasarkan ID. Aplikasi membatasi transfer catatan pada ID, stem, dan kelima opsi yang cocok. Sumber kanonis sekarang menyimpan catatan objektif secara langsung sehingga tidak membutuhkan transfer dari bank alternatif untuk 650 soal objektif.

## 2. Jalur data dan distribusi terkini

| Tahap | Lokasi | Jumlah |
|---|---|---:|
| Sumber kanonis v3 | data/BelajarSKD_QuestionBank_v3_draft.json | 1.100 |
| Konversi website | tools/convert_bank.py | 1.100 |
| Bank ringkas dimuat aplikasi | data/bank.json | 1.100 |
| TWK | semua 10 set | 300 |
| TIU | semua 10 set | 350 |
| TKP | semua 10 set | 450 |

Bank ringkas mempertahankan ID, stem, opsi, kunci objektif, topik, tingkat kesulitan, skor TKP, dan field penjelasan dari sumber kanonis. Semua 1.100 soal berhasil masuk; tidak ada item sumber yang sengaja dikeluarkan oleh konverter.

## 3. Penjelasan opsi A–E pada sumber kanonis

Seluruh **650 soal objektif** sekarang mempunyai lima alasan per opsi pada sumber kanonis dan hasil konversi:
- TWK: **300/300**.
- TIU: **350/350**.
- Total: **650/650**, dengan A–E lengkap pada tiap item.

Untuk TIU, 70 item deret/figural yang sebelumnya tidak masuk bank ringkas sekarang sudah ditambahkan sebagai pool tetap kanonis:
- deret angka: 30 item → kategori der;
- figural rotasi, pertambahan jumlah, dan pola posisi: 30 item → kategori fse;
- figural matriks simbol: 10 item → kategori fma.

Generator dinamis tetap disediakan untuk kategori yang relevan. Dengan demikian, aplikasi memakai 70 item kanonis sebagai pool tetap sambil tetap dapat menghasilkan variasi tambahan; generator bukan lagi alasan untuk mengabaikan sumber kanonis. Metadata topik dan tingkat kesulitan juga diteruskan dari sumber, bukan diwarisi dari bank alternatif.

**Batas kualitas:** lengkapnya field A–E bukan sertifikasi benar. Seluruh 650 penjelasan tetap draft editorial yang memerlukan pemeriksaan manusia, khususnya hitungan, logika, ambiguitas, dan kecocokan tiap distractor.

## 4. TKP — peta skor, alasan, dan konflik yang perlu review

Sumber kanonis mempunyai 450 item TKP. Konverter sekarang:
- menyimpan array skor eksplisit untuk **450/450**;
- menyelaraskan array dengan urutan opsi yang ditampilkan;
- memindahkan alasan skor hanya pada item yang memiliki lima alasan dengan label dan skor sumber yang cocok, yaitu **233/450**;
- tidak membuat alasan sintetis untuk **217/450** item yang belum memiliki uraian skor per opsi.

### Perbandingan diagnostik dengan bank alternatif

Opsi dari bank alternatif dibandingkan hanya jika teksnya cocok persis setelah normalisasi Unicode, kapitalisasi dan spasi, serta ID item sama. Hasil:
- teks opsi yang dapat dibandingkan: 171;
- skor cocok: 112;
- skor berbeda: **59**.

Seluruh 59 perbedaan terdapat pada soal Set 01; tidak ada kecocokan teks opsi lintas Set 02–10 pada perbandingan ini. Temuan lengkap ada di TKP_CANONICAL_V3_SCORE_RECONCILIATION.md.

Perbedaan tersebut **tidak otomatis membuktikan skor kanonis salah atau skor alternatif benar**. Kedua set adalah rubrik editorial internal, bukan kunci skor resmi per opsi dari BKN/PANRB. Jangan menyalin skor atau alasan alternatif untuk mengganti skor kanonis. Perbedaan harus ditelaah oleh reviewer independen berdasarkan konteks dan teks opsi.

### Blind review yang benar

Paket blind review telah dibangun ulang dari **450 soal TKP kanonis v3**, bukan dari bank alternatif:
- 450 prompt dan set opsi cocok dengan sumber kanonis;
- urutan opsi diacak secara deterministik;
- skor, pembahasan, dan prioritas internal disembunyikan;
- CSV respons dan matriks 45 arketipe × 10 variasi mengikuti teks serta ID kanonis.

Paket ini bersifat blind secara prosedural; repositori publik tetap memungkinkan file internal ditemukan melalui penelusuran. Kirim hanya paket dan template blind kepada reviewer sebelum penilaian mandiri dikunci. Belum ada respons reviewer eksternal yang dikembalikan.

## 5. Validasi otomatis yang tersedia

Perintah:
- npm test
- npm run audit:questions
- npm run audit:tkp-scores
- npm run audit:runtime-bank
- npm run audit:canonical-tkp

Audit runtime memeriksa:
- jumlah dan distribusi 1.100 item;
- keselarasan ID, opsi, kunci, topik, dan difficulty;
- kelengkapan A–E untuk 650 objektif;
- skor eksplisit untuk 450 TKP;
- alasan sumber TKP yang memang tersedia, 33;
- catatan alternatif tidak menggantikan catatan kanonis;
- 70 TIU deret/figural hadir pada kategori pool yang benar.

Tes generator memeriksa keberadaan kategori der/fse/fma dan fungsi opsi dinamis. Ini merupakan tes struktur/kontrak kode; bukan pengganti pengujian browser atas output acak dari generator.

## 6. Release gates yang masih terbuka

| Prioritas | Pekerjaan | Kriteria selesai |
|---|---|---|
| P0 | Review manusia atas 650 penjelasan objektif | Setiap stem, kunci, opsi, dan alasan diperiksa; catatan ambigu direvisi atau ditahan |
| P0 | Review 417 rubrik TKP yang belum punya lima alasan skor | Alasan per opsi ditulis berdasarkan perilaku dan konteks; jangan hanya mengulang deskripsi umum |
| P0 | Rekonsiliasi 59 konflik skor kanonis vs alternatif | Reviewer independen menilai tanpa melihat skor internal terlebih dahulu; setiap keputusan punya alasan dan jejak revisi |
| P0 | Review independen atas 45 arketipe TKP / 450 variasi | Minimal dua reviewer kompeten; hasil, kualifikasi, perbedaan dan keputusan direkam |
| P0 | E2E Preview | Uji try out lintas kategori, pool tetap/dinamis, pengacakan opsi, pemetaan penjelasan, skor TKP, login, penyimpanan dan ekspor |
| P1 | Pilot respons nyata | Persetujuan dan privasi sesuai; setelah respons terkumpul, analisis kesukaran, daya pembeda, distraktor, korelasi item-rest, reliabilitas, dan potensi bias |

Tidak ada respons peserta pilot atau hasil reviewer eksternal yang boleh dikarang. Hasil tes otomatis tidak dapat digunakan sebagai bukti validasi ahli.

## 7. Batas klaim

- Sumber berstatus draft_requires_SME_review.
- Semua skor TKP adalah rubrik editorial internal, bukan kunci resmi BKN/PANRB.
- Soal dan penjelasan adalah materi latihan orisinal independen, tidak diterbitkan atau disahkan BKN/PANRB.
- Peraturan dan fakta harus diverifikasi terhadap naskah pemerintah/JDIH terbaru yang berlaku pada tanggal penggunaan.
- Pertahankan PR sebagai Draft sampai release gates ditutup dengan bukti yang dapat diperiksa.


## 8. Hasil CI dan pemeriksaan konsistensi lanjutan — 12 Desember 2026

Run GitHub Actions #271 pada branch QA:
- 156 automated tests passed, 0 failed.
- Python converter menghasilkan output yang identik dengan data/bank.json (pemeriksaan cmp).
- 1.100/1.100 ID, stem, opsi, pembahasan utama, topik dan tingkat kesulitan cocok dengan sumber.
- 650/650 objective A–E explanations lengkap.
- 450/450 TKP score arrays eksplisit; 33 set score rationales berasal dari sumber, 417 masih belum lengkap.
- 0 structural errors.

Peta skor TKP juga diperiksa per kelompok suffix: dari 45 keluarga dengan 10 variasi, 31 keluarga mempunyai 10 peta skor berbeda, 13 keluarga mempunyai 9, dan 1 keluarga mempunyai 8. Artinya, alasan tidak dapat dipindahkan hanya berdasarkan suffix/archetype. Setiap variasi perlu diperiksa menurut stem dan opsi yang sebenarnya.



## Pembaruan penjelasan TKP — 14 Desember 2026

- Sumber kanonis dan runtime sekarang memuat **233/450** item TKP dengan lima alasan spesifik A–E.
- Set 01–05 lengkap (225 item); Set 06 item 001–008 ditambahkan pada batch ini. Sisa **217 item** berada pada Set 06 item 009–045 serta seluruh Set 07–10.
- Delapan item baru sudah dipetakan ke `data/bank.json` berdasarkan urutan skor opsi yang ditampilkan, sehingga mapping alasan tetap sesuai ketika opsi diacak.
- Tidak ada skor diubah. Automated tests hanya mengukur kelengkapan dan pemetaan, bukan mengesahkan substansi.


## Pembaruan batch Set 06 item 009–016 — 14 Desember 2026

Sumber kanonis dan runtime kini memuat **241/450** item TKP dengan lima alasan spesifik A–E. Set 06 item 001–016 sudah lengkap; sisa **209** item berada pada Set 06 item 017–045 serta seluruh Set 07–10. Delapan tambahan disinkronkan dengan skor opsi tampil tanpa mengubah peta skor. Status review substantif tetap SME pending.


## Pembaruan batch Set 06 item 017–024 — 14 Desember 2026

Cakupan sumber dan runtime kini **249/450** TKP dengan lima alasan A–E; Set 06 item 001–024 lengkap. Sisa **201 item** berada pada Set 06 item 025–045 serta seluruh Set 07–10. Peta skor tidak diubah; 8 item baru disinkronkan ke runtime.


## Pembaruan batch Set 06 item 025–032 — 14 Desember 2026

Sumber kanonis dan runtime kini memuat **257/450** item TKP dengan lima alasan per opsi. Set 06 item 001–032 lengkap; sisa 193 item berada pada Set 06 item 033–045 serta seluruh Set 07–10. Mapping runtime mengikuti skor opsi tampil dan urutan serialisasi converter; tidak ada skor yang diubah.


## Pembaruan batch Set 06 item 033–040 — 14 Desember 2026

Sumber kanonis dan runtime kini memuat **265/450** item TKP dengan lima alasan spesifik A–E. Set 06 item 001–040 lengkap; sisa 185 item berada pada Set 06 item 041–045 serta seluruh Set 07–10. Runtime mapping diverifikasi sesuai urutan skor opsi tampil; skor tidak berubah.


## Pembaruan batch Set 06 item 041–045 — 14 Desember 2026

Set 06 item 001–045 kini memiliki lima alasan spesifik A–E. Total cakupan kanonis/runtime **270/450**, tersisa 180 item pada Set 07–10. Tidak ada skor yang diubah.


## Pembaruan batch Set 07 item 001–008 — 14 Desember 2026

Sumber kanonis dan runtime kini memuat **278/450** item TKP dengan lima alasan A–E. Set 06 lengkap dan Set 07 item 001–008 sudah lengkap; sisa 172 item. Mapping runtime mengikuti skor opsi yang ditampilkan. Tidak ada bobot skor yang diubah.


## Pembaruan batch Set 07 item 009–016 — 14 Desember 2026

Sumber dan runtime kini **286/450** item TKP lengkap. Set 07 item 001–016 sudah memiliki alasan spesifik A–E; sisa 164 item. Tidak ada skor yang diubah.


## Pembaruan batch Set 07 item 017–024 — 14 Desember 2026

Sumber kanonis dan runtime kini memuat **294/450** TKP dengan lima alasan spesifik. Set 07 item 001–024 lengkap; sisa 156 item. Tidak ada nilai skor yang diubah.


## Pembaruan batch Set 07 item 025–032 — 14 Desember 2026

Sumber kanonis dan runtime kini memuat **302/450** TKP dengan lima alasan spesifik. Set 07 item 001–032 sudah lengkap; sisa 148 item. Pemetaan alasan runtime sinkron dan skor tidak diubah.


## Pembaruan batch Set 07 item 033–040 — 14 Desember 2026

Sumber kanonis dan runtime kini **310/450** TKP lengkap. Set 07 item 001–040 telah memiliki lima alasan A–E. Sisa 140 item berada pada Set 07 item 041–045 dan seluruh Set 08–10.


## Pembaruan batch Set 07 item 041–045 — 14 Desember 2026

Set 07 telah lengkap 45/45 dengan alasan A–E spesifik. Cakupan kanonis/runtime **315/450**, sisa 135 item berada pada Set 08–10. Tidak ada skor yang diubah.


## Pembaruan batch Set 08 item 001–008 — 14 Desember 2026

Sumber kanonis/runtime kini **323/450** TKP lengkap. Set 07 lengkap; Set 08 item 001–008 juga lengkap. Sisa 127 item. Tidak ada perubahan peta skor.


## Pembaruan cakupan TKP — 14 Desember 2026

Head PR #37 `774b6c9` memuat 331/450 item TKP dengan lima alasan spesifik yang terkonversi ke runtime bank; 119/450 masih memerlukan alasan. Set 01–07 lengkap, Set 08 item 001–016 lengkap, dan Set 08 item 017–045 serta Set 09–10 masih terbuka. Angka ini adalah kelengkapan field/editorial, bukan validasi substansi. Belum ada respons reviewer independen yang diterima.


## Pembaruan cakupan TKP — Set 08 item 017–024

Head PR #37 berikutnya memuat 339/450 item TKP dengan lima alasan spesifik yang terkonversi ke runtime; 111/450 masih terbuka. Set 01–07 lengkap dan Set 08 item 001–024 lengkap. Flag kalibrasi baru: SET08-TKP-018 D, SET08-TKP-022 A/E/B, dan SET08-TKP-023 D. Tidak ada skor diubah. Kelengkapan ini tidak berarti validasi substansi.


## Pembaruan cakupan TKP — Set 08 item 025–032

Cakupan kanonis/runtime kini **347/450**; **103/450** masih tanpa lima alasan spesifik. Set 08 item 001–032 lengkap secara field. Flag kalibrasi tambahan: SET08-TKP-028 A dan SET08-TKP-030 E. Tidak ada peta skor diubah. CI dan Preview untuk commit ini masih menunggu.


## Pembaruan cakupan TKP — Set 08 item 033–040

Head setelah batch memuat **355/450** item TKP lengkap A–E; **95/450** masih terbuka. Set 08 item 001–040 lengkap secara field. Skor tidak berubah. Dua stem anti-radikalisme disesuaikan untuk membedakan ajakan kekerasan yang konkret dari kritik damai/keyakinan pribadi. Set 08-040 tetap membutuhkan rujukan SOP instansi sebelum klaim kewajiban kehadiran dapat dipertahankan. Flag skor/opsi lainnya tercatat pada review_note di sumber kanonis.


## Pembaruan cakupan TKP — akhir Set 08

Cakupan kanonis/runtime mencapai **360/450**; **90/450** belum memiliki lima alasan spesifik. Set 08 item 001–045 kini lengkap secara field. Butir 041–044 diperjelas untuk fokus pada ajakan kekerasan atau diskriminasi yang konkret, dan butir 045 menambahkan pelestarian bukti. Semua perubahan tetap draf editorial internal.
