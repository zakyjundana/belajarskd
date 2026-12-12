# Audit Keselarasan Sumber dan Penjelasan Runtime Website

**Tanggal:** 12 Desember 2026  
**Branch:** qa/batch-01-reviewed-preview-20261212  
**Status:** 580/580 penjelasan A–E objektif untuk bank ringkas telah tersinkron; 70 soal TIU generator dan 417 alasan skor TKP kanonis masih perlu audit/kurasi terpisah. Review manusia tetap menjadi release gate.  
**Sumber aktif:** data/BelajarSKD_QuestionBank_v3_draft.json → tools/convert_bank.py → data/bank.json → assets/app.js.

> **Status rilis:** draft_requires_SME_review. Audit ini bukan validasi ahli atas kunci, pembahasan atau rubrik, dan tidak menyatakan bank soal final.

## 1. Ringkasan

Website menggunakan sumber kanonis v3 dalam data/BelajarSKD_QuestionBank_v3_draft.json. File question-bank/batch-02.js beserta sidecar penjelasannya adalah bank editorial alternatif. Keduanya menggunakan pola ID yang mirip, tetapi bukan salinan yang setara.

Pemeriksaan pasangan berdasarkan ID menemukan:
- 1.100 ID pada masing-masing bank.
- Hanya 141/1.100 stem yang sama persis.
- Hanya 195/1.100 kumpulan teks opsi yang sama persis.

Karena isi berbeda, pemindahan penjelasan berdasarkan ID saja berisiko menempelkan alasan jawaban ke soal yang salah. Aturan defensif assets/app.js—ID, stem, dan kelima opsi harus cocok sebelum memindahkan catatan—mencegah sebagian kesalahan tersebut. Catatan alternatif yang cocok persis hanya dipakai sebagai sumber tambahan; penjelasan kanonis v3 disimpan langsung pada sumber aktif.

## 2. Jalur data dan ukuran bank

| Tahap | Lokasi | Jumlah / fungsi |
|---|---|---|
| Sumber kanonis | data/BelajarSKD_QuestionBank_v3_draft.json | 1.100 soal: TWK 300, TIU 350, TKP 450 |
| Konverter | tools/convert_bank.py | Memetakan kategori dan membentuk bank ringkas |
| Bank ringkas | data/bank.json | 1.030 soal: TWK 300, TIU 280, TKP 450 |
| Jalur generator TIU | assets/app.js dan bank generator | 70 soal deret/figural tidak dimasukkan ke bank ringkas |
| Catatan editorial alternatif | question-bank/batch-02-objective-option-explanations.js dan sidecar terkait | Catatan untuk bank batch-02.js alternatif; bukan otomatis cocok dengan sumber kanonis |

Penghilangan 70 soal TIU dari data/bank.json merupakan jalur terpisah yang harus tetap diuji; bukan bukti bahwa 70 soal tersebut telah divalidasi atau dihapus dari produk.

## 3. Penjelasan A–E objektif: status pada sumber kanonis

Sumber kanonis v3 sekarang memuat penjelasan per opsi untuk seluruh **580 soal objektif yang benar-benar dimuat ke bank ringkas website**:
- TWK: **300/300**, semua Set 01–10.
- TIU aktif di bank ringkas: **280/280**, termasuk 187 penjelasan per opsi yang ditulis pada pass lanjutan.
- Total: **580/580**, setiap item memuat lima alasan untuk opsi A–E dan hasil konversi mempertahankan teksnya.
- 70 contoh deret/figural tetap berada di jalur generator; belum termasuk dalam 580 tersebut.

Rincian pass terakhir untuk 187 TIU:
- Persentase: 7; perbandingan: 50; kecepatan kerja: 40; interpretasi data: 40.
- Silogisme kondisional: 10; induktif: 10; kecukupan data: 10; silogisme tiga premis: 10; analitis: 10.
- Perhitungan numerik dirumuskan ulang per opsi berdasarkan data aktual pada stem. Alasan logika ditulis sesuai premis, tingkat generalisasi, syarat, atau struktur pilihan pada item terkait.

Ada **70 soal TIU deret/figural** yang tidak menjadi record pada data/bank.json karena jalur latihan menggunakan generator. Angka tersebut tidak termasuk dalam 580 di atas dan masih memerlukan audit terpisah terhadap perilaku generator, bukan sekadar penambahan field pada bank ringkas.

93 catatan TIU dari sidecar alternatif sebelumnya dipindahkan ke sumber kanonis hanya setelah isi item cocok persis. Semua 580 item aktif kini sudah memiliki catatan kanonis. Aplikasi juga diperbarui agar tidak menimpa field kanonis yang sudah ada dengan catatan sidecar; audit runtime terkini mengharapkan nol transfer alternatif untuk field yang telah lengkap.

## 3.1. Batas kualitas editorial

Kelengkapan 580/580 adalah **kelengkapan field dan sinkronisasi**, bukan sertifikasi kebenaran. Setiap alasan tetap merupakan draft editorial dan harus diperiksa untuk:
- kecocokan perhitungan dan pembulatan, khususnya nilai yang berdekatan pada TIU;
- validitas premis, kontraposisi, generalisasi induktif, dan urutan analitis;
- ambiguitas opsi, satu jawaban terbaik, dan kemungkinan lebih dari satu penafsiran;
- kesesuaian penjelasan terhadap variasi konteks di masing-masing set.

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
1. tools/convert_bank.py sekarang memvalidasi peta skor A–E, menyimpan scores pada posisi opsi ringkas, mengekstrak lima alasan skor hanya jika seluruh label sumber cocok dengan skor, memetakan alasan ke posisi baru, dan meneruskan option_explanations dari sumber kanonis.
2. data/bank.json telah diperbarui dengan 580 set penjelasan A–E objektif, 450 array skor TKP eksplisit, dan 33 set alasan skor TKP dari sumber kanonis.
3. scripts/audit-runtime-bank.mjs membandingkan sumber kanonis, bank ringkas, dan catatan bank alternatif menggunakan aturan transfer aplikasi; audit harus menunjukkan 580/580 penjelasan objektif pada data yang diimpor.
4. assets/app.js mempertahankan penjelasan dari sumber kanonis dan tidak membiarkan sidecar menimpanya; tests/canonical-runtime-bank.test.mjs melindungi keselarasan sumber/opsi/kunci, cakupan 580 penjelasan objektif, skor TKP, dan jalur 70 butir TIU generator.
5. package.json menambahkan perintah audit:runtime-bank.

Jalankan:
- npm test
- npm run audit:runtime-bank

Audit runtime melaporkan kekurangan editorial sebagai release blocker; kekurangan tersebut tidak disamarkan sebagai keberhasilan validasi.

## 6. Pekerjaan yang masih wajib sebelum rilis

| Prioritas | Tindakan | Kriteria selesai |
|---|---|---|
| P0 | Audit substansi penjelasan A–E objektif dan generator | 580/580 item aktif diperiksa manusia; 70 TIU generator diuji dari output nyata dan setiap distraktor memiliki alasan yang tepat |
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
