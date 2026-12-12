# Audit Keselarasan Sumber dan Penjelasan Runtime Website

**Tanggal:** 12 Desember 2026  
**Branch:** qa/batch-01-reviewed-preview-20261212  
**Status:** temuan teknis dikonfirmasi; sebagian perbaikan konversi TKP telah diterapkan; cakupan penjelasan objektif masih menjadi release blocker.  
**Sumber aktif:** data/BelajarSKD_QuestionBank_v3_draft.json → tools/convert_bank.py → data/bank.json → assets/app.js.

> **Status rilis:** draft_requires_SME_review. Audit ini bukan validasi ahli atas kunci, pembahasan atau rubrik, dan tidak menyatakan bank soal final.

## 1. Ringkasan

Website menggunakan sumber kanonis v3 dalam data/BelajarSKD_QuestionBank_v3_draft.json. File question-bank/batch-02.js beserta sidecar penjelasannya adalah bank editorial alternatif. Keduanya menggunakan pola ID yang mirip, tetapi bukan salinan yang setara.

Pemeriksaan pasangan berdasarkan ID menemukan:
- 1.100 ID pada masing-masing bank.
- Hanya 141/1.100 stem yang sama persis.
- Hanya 195/1.100 kumpulan teks opsi yang sama persis.

Karena isi berbeda, pemindahan penjelasan berdasarkan ID saja berisiko menempelkan alasan jawaban ke soal yang salah. Aturan defensif assets/app.js—ID, stem, dan kelima opsi harus cocok sebelum memindahkan catatan—mencegah sebagian kesalahan tersebut, tetapi juga mengungkap bahwa banyak penjelasan editorial tidak mencapai bank aktif.

## 2. Jalur data dan ukuran bank

| Tahap | Lokasi | Jumlah / fungsi |
|---|---|---|
| Sumber kanonis | data/BelajarSKD_QuestionBank_v3_draft.json | 1.100 soal: TWK 300, TIU 350, TKP 450 |
| Konverter | tools/convert_bank.py | Memetakan kategori dan membentuk bank ringkas |
| Bank ringkas | data/bank.json | 1.030 soal: TWK 300, TIU 280, TKP 450 |
| Jalur generator TIU | assets/app.js dan bank generator | 70 soal deret/figural tidak dimasukkan ke bank ringkas |
| Catatan editorial alternatif | question-bank/batch-02-objective-option-explanations.js dan sidecar terkait | Catatan untuk bank batch-02.js alternatif; bukan otomatis cocok dengan sumber kanonis |

Penghilangan 70 soal TIU dari data/bank.json merupakan jalur terpisah yang harus tetap diuji; bukan bukti bahwa 70 soal tersebut telah divalidasi atau dihapus dari produk.

## 3. Penjelasan A–E objektif: temuan runtime

Sidecar editorial untuk bank alternatif melaporkan 650 soal objektif dan 3.225 penjelasan A–E (645 × 5 penjelasan baru, ditambah 5 soal yang sudah memiliki catatan).

Akan tetapi, data/bank.json yang dimuat website berisi 580 soal objektif ringkas (TWK 300 + TIU 280). Data kanonis v3 saat ini menyimpan pembahasan utama per soal, tetapi belum menyimpan field option_explanations per opsi.

Aplikasi hanya memindahkan catatan dari bank alternatif bila ID, teks soal, dan semua opsi cocok. Setelah seluruh sidecar alternatif dimuat dan aturan transfer yang sama dengan aplikasi diterapkan:
- 300/580 soal objektif memiliki penjelasan A–E di sumber kanonis (seluruh 300 TWK pada Set 01–10).
- 93/580 mendapat catatan dari bank alternatif melalui exact-match import untuk TIU yang cocok persis; catatan kanonis tidak ditimpa.
- Total catatan yang tampil pada runtime menjadi 393/580; 187/580 masih belum memiliki penjelasan A–E, seluruhnya TIU.
- Penjelasan sumber kanonis diprioritaskan oleh aplikasi saat kedua sumber memiliki field catatan.

Artinya, klaim bahwa 645 soal telah diberi penjelasan pada bank alternatif tidak boleh diartikan bahwa seluruh penjelasan itu tampil pada 580 soal objektif yang dimuat dari bank website.

Contoh ketidakselarasan ID: SKD26-SET01-TWK-024 di sumber kanonis adalah tema anti-radikalisme/penolakan kekerasan; pada bank alternatif, ID dengan akhiran yang sama menguji kesiapsiagaan bencana. Ini alasan kuat untuk tidak melakukan transfer berdasarkan ID saja.

## 4. TKP: pemetaan skor dan alasan per opsi

Sumber kanonis v3 memuat objek scoring A–E pada 450 soal TKP. Konverter versi sebelumnya mengurutkan opsi berdasarkan skor tertinggi, tetapi tidak menyimpan array scores eksplisit atau memindahkan score_rationales. Aplikasi kemudian memakai fallback bobot urutan 5–1.

Pada sumber kanonis:
- 450/450 soal memiliki skor sumber 1–5, masing-masing sekali.
- Hanya 33/450 explanation yang memuat lima alasan berlabel skor dan opsi sumber.
- 417/450 hanya memiliki pembahasan umum, tanpa lima alasan per opsi.

Pada branch ini, konverter dan data/bank.json telah diperbarui:
- 450/450 record ringkas menyimpan array scores yang eksplisit dan selaras dengan urutan opsi hasil sortir.
- 33/450 record membawa score_rationales yang dapat dipetakan secara aman dari huruf opsi sumber ke posisi opsi ringkas.
- Label huruf sumber pada pembahasan utama dihapus dari ringkasan TKP setelah opsi diurutkan, sehingga huruf asli tidak menyesatkan setelah pengacakan.
- 417 record tetap tidak memiliki alasan skor A–E yang bersumber dari teks kanonis; tidak dibuatkan alasan sintetis.

Ini memperbaiki integritas pemetaan skor, bukan menyelesaikan penilaian substantif atas 2.250 opsi TKP.

## 5. Perubahan teknis pada branch Preview

Perbaikan yang telah diterapkan:
1. tools/convert_bank.py sekarang memvalidasi peta skor A–E, menyimpan scores pada posisi opsi ringkas, mengekstrak lima alasan skor hanya jika seluruh label sumber cocok dengan skor, dan memetakan alasan ke posisi baru.
2. data/bank.json telah diperbarui dengan hasil konversi yang memuat 450 array skor eksplisit dan 33 set alasan TKP.
3. scripts/audit-runtime-bank.mjs membandingkan sumber kanonis, bank ringkas, dan catatan bank alternatif menggunakan aturan transfer aplikasi.
4. tests/canonical-runtime-bank.test.mjs melindungi keselarasan sumber/opsi/kunci, skor TKP, celah penjelasan, dan 70 butir TIU yang ditangani melalui jalur generator terpisah.
5. package.json menambahkan perintah audit:runtime-bank.

Jalankan:
- npm test
- npm run audit:runtime-bank

Audit runtime melaporkan kekurangan editorial sebagai release blocker; kekurangan tersebut tidak disamarkan sebagai keberhasilan validasi.

## 6. Pekerjaan yang masih wajib sebelum rilis

| Prioritas | Tindakan | Kriteria selesai |
|---|---|---|
| P0 | Tulis/kurasi penjelasan A–E untuk soal objektif pada sumber kanonis v3, bukan bank alternatif | 580/580 soal objektif yang dimuat website memiliki lima alasan yang spesifik pada stem dan opsi; cakupan 70 TIU jalur generator juga diuji terpisah |
| P0 | Periksa kunci dan alasan TWK terhadap sumber hukum dan fakta pada masing-masing butir | Tidak ada konflik pasal, pernyataan terlalu absolut, atau salah rujuk antar-ID |
| P0 | Lengkapi alasan skor A–E untuk 417 soal TKP yang belum memiliki uraian per opsi | 450/450 memiliki penjelasan lima tingkat yang sesuai dengan skor dan perilaku yang dinilai |
| P0 | Review manusia independen atas 45 arketipe/rubrik TKP dan semua variasi konteks | Form review diisi reviewer bernama/berkompetensi, perbedaan pendapat dicatat dan ditindaklanjuti; tes internal tidak dihitung sebagai review eksternal |
| P1 | Jalankan pilot dengan respons nyata dan audit kualitas psikometrik | Data pilot terkumpul dengan persetujuan dan privasi yang sesuai; ukuran kesukaran, daya pembeda, distribusi pilihan, reliabilitas dan bias diperiksa sebelum kesimpulan |
| P1 | Uji end-to-end pada Preview untuk alur latihan, pengacakan opsi, bobot skor, pembahasan, akun, dan ekspor | Bukti uji browser nyata disimpan; hasil unit test saja tidak dihitung sebagai E2E |

## 7. Batas klaim

- Automated tests menguji struktur, konsistensi pemetaan dan keberadaan field. Tes tidak membuktikan bahwa kunci, distraktor, hukum atau alasan jawaban benar secara substantif.
- Sidecar editorial alternatif bukan reviewer independen dan tidak menggantikan validasi ahli.
- Tidak ada respons peserta pilot atau laporan reviewer eksternal yang boleh dikarang.
- Website dan bank soal adalah materi latihan independen, bukan soal resmi, layanan resmi, atau materi yang disahkan BKN/PANRB.
- Status tidak boleh diubah menjadi final/tervalidasi sampai seluruh release blocker ditutup dengan bukti yang bisa diperiksa.
