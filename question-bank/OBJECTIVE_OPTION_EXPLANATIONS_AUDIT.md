# Audit Penjelasan Opsi A–E — Sumber Kanonis v3 dan Bank Alternatif

**Tanggal pembaruan:** 12 Desember 2026  
**Status:** 650/650 soal objektif sumber kanonis mempunyai field penjelasan A–E dan masuk bank website. Semua tetap draft editorial; review manusia independen belum selesai.

## 1. Bedakan dua bank

Ada dua himpunan yang pernah memakai pola ID serupa, tetapi bukan konten yang sama:

1. **Sumber kanonis website:** data/BelajarSKD_QuestionBank_v3_draft.json → tools/convert_bank.py → data/bank.json.
2. **Bank editorial alternatif:** question-bank/batch-02.js dan sidecar penjelasannya.

Perbandingan ID menunjukkan hanya 141/1.100 stem dan 195/1.100 kumpulan opsi yang sama persis secara literal. Karena itu, sidecar alternatif tidak boleh dijadikan bukti bahwa alasan tertentu terpasang pada sumber website. Transfer lintas bank hanya boleh terjadi pada ID, stem, dan semua opsi yang cocok persis. Aplikasi menjaga catatan kanonis agar tidak ditimpa oleh sidecar alternatif.

## 2. Status sumber kanonis dan runtime website

Sumber v3 memuat 1.100 soal dalam 10 set:

| Subtes | Jumlah item | Penjelasan A–E tersedia |
|---|---:|---:|
| TWK | 300 | 300/300 |
| TIU | 350 | 350/350 |
| TKP | 450 | Bukan format kunci objektif; menggunakan skor/rubrik TKP |
| **Objektif total** | **650** | **650/650** |

Semua 650 soal objektif memiliki lima alasan untuk opsi A, B, C, D, dan E (total 3.250 catatan pada sumber kanonis). Hasil konversi data/bank.json berisi seluruh 1.100 soal dengan distribusi yang sama; tidak ada lagi 70 soal TIU yang dikecualikan dari bank ringkas.

### 2.1 Kelompok TIU deret dan figural

Sebelumnya 70 item deret/figural tidak disertakan pada bank ringkas karena kategori tersebut memakai generator. Sekarang 70 item sumber kanonis sudah dimasukkan ke pool tetap:
- Deret angka: 30 item, kategori der.
- Figural rotasi, pertambahan jumlah, dan pola posisi: 30 item, kategori fse.
- Figural matriks simbol: 10 item, kategori fma.

Generator dinamis tetap tersedia sebagai sumber variasi tambahan. Dengan demikian, 70 item kanonis tidak menggantikan generator, dan generator tidak lagi menggantikan sumber kanonis.

### 2.2 Cakupan otomatis

GitHub Actions pada commit yang terakhir diverifikasi:
- 154 automated tests passed, 0 failed.
- Keselarasan sumber ke bank website: 1.100/1.100.
- Penjelasan objektif A–E: 650/650.
- Skor TKP eksplisit: 450/450.
- Metadata topik dan kesulitan: 1.100/1.100.
- Structural errors: 0.

Tes mengukur jumlah, struktur, pemetaan, dan kelengkapan field. Tes tidak membuktikan bahwa alasan setiap opsi benar secara substantif.

## 3. Pass penulisan dan batas editorial

Penjelasan objektif disimpan langsung pada sumber kanonis:
- TWK menghubungkan tiap opsi ke prinsip Pancasila, konstitusi, dasar hukum, hak warga, bahasa, kebijakan atau kompetensi yang diuji.
- TIU menghubungkan tiap opsi ke operasi/perhitungan, hubungan premis, kondisi logis, urutan, atau pola stimulus.
- 70 item deret/figural kini memiliki catatan opsi A–E dan masuk pool tetap aplikasi.

Penjelasan tetap first-pass editorial. Reviewer manusia perlu memastikan:
- alasan pada pilihan benar membuktikan bahwa pilihan itu paling tepat;
- setiap distraktor benar-benar salah atau kurang tepat dalam konteks, bukan sekadar diberi label “tidak tepat”;
- rumus, langkah hitung, pembulatan, premis, inferensi, rotasi dan matriks benar;
- stem hanya memiliki satu kunci yang dapat dipertahankan;
- alasan tidak menyederhanakan aturan hukum, kewenangan atau hak warga secara berlebihan.

## 4. TKP — status berbeda dari soal objektif

Sumber kanonis memuat 450 TKP, masing-masing dengan skor 1–5 pada lima opsi:
- 450/450 array skor eksplisit dan terpetakan ke opsi yang benar.
- 233/450 item memiliki lima alasan skor eksplisit dalam teks sumber.
- 217/450 item masih hanya mempunyai pembahasan umum; alasan skor per opsi belum tersedia.

Konverter tidak mengarang alasan; field yang belum tersedia tetap ditandai. Ini tetap menjadi release blocker sampai lima alasan perilaku yang sesuai dengan konteks dan skor dikurasi untuk seluruh item.

## 5. Temuan konflik skor dengan bank alternatif

Pada 171 teks opsi yang cocok persis antara 45 item Set 01:
- 112 opsi mempunyai skor sama;
- 59 opsi mempunyai skor berbeda.

Daftar konflik tersedia di question-bank/TKP_CANONICAL_V3_SCORE_RECONCILIATION.md. Ini perbandingan diagnostik; bank alternatif tidak dianggap sebagai kebenaran. Skor kanonis tidak boleh diganti otomatis. Minta reviewer menilai paket blind kanonis tanpa melihat skor lama, baru lakukan rekonsiliasi berdasarkan teks opsi dan konteks.

## 6. Blind review dan status independen

Paket question-bank/tkp-independent-review-packet.json, template response CSV, dan matriks 45 arketipe diperbarui langsung dari sumber kanonis website. Paket memuat 450 item dengan prompt/opsi yang cocok ke sumber dan urutan opsi diacak; skor/rationale internal tidak disertakan.

Belum ada reviewer independen yang mengembalikan penilaian. Kalibrasi tim, sidecar editorial, dan automated test bukan review independen. Jangan menulis “divalidasi ahli” atau “disetujui BKN/PANRB”.

## 7. Release gates

1. Review manusia atas seluruh 650 alasan opsi objektif, termasuk 70 deret/figural.
2. Lengkapi dan telaah lima alasan skor untuk 217 TKP yang belum memilikinya.
3. Rekonsiliasi seluruh konflik skor dengan reviewer independen dan catat alasan revisi.
4. Selesaikan blind review 450 TKP oleh reviewer kompeten; idealnya sedikitnya dua orang yang bekerja terpisah.
5. Jalankan E2E Preview untuk bank tetap, generator dinamis, pengacakan opsi, penjelasan, skor, login, penyimpanan, dan ekspor.
6. Kumpulkan respons pilot nyata dengan persetujuan dan perlindungan privasi, lalu lakukan analisis psikometrik.

**Disclaimer:** Soal dan penjelasan merupakan materi latihan orisinal Belajar SKD, bukan soal resmi BKN/PANRB. Skor per opsi TKP adalah rubrik internal, bukan kunci resmi pemerintah. Status sumber tetap draft_requires_SME_review.


## Pembaruan 14 Desember 2026

Rationale batch 01 dan 02 menambah 22 item (110 alasan skor per opsi) dari 33 menjadi **225/450** item dengan uraian A–E spesifik. **225/450** masih memerlukan penulisan. Peta skor belum berubah; flag kalibrasi internal dicatat terpisah dan review independen tetap tertunda.


## Pembaruan batch 03 — 14 Desember 2026

Set 02 item 011–025 kini memiliki lima uraian skor spesifik per item. Cakupan kumulatif menjadi **225/450** dengan **225/450** masih belum memiliki alasan A–E spesifik. Peta skor tidak berubah dan review independen tetap tertunda.


## Pembaruan batch 04 — 14 Desember 2026

Set 02 item 026–045 memperoleh uraian A–E spesifik. Cakupan kumulatif menjadi **225/450**; **225/450** masih belum memiliki alasan per opsi. Skor tidak diubah. Catatan pengaman anti-profiling dan risiko data ditambahkan pada item terkait.


## Pembaruan batch 05A — 14 Desember 2026

Set 03 item 001–010 memiliki uraian A–E spesifik. Cakupan kumulatif **225/450**; **225/450** masih perlu dilengkapi. Peta skor tidak diubah.


## Pembaruan batch 05B — 14 Desember 2026

Set 03 item 011–015 memiliki uraian A–E spesifik. Cakupan kumulatif **225/450**; **225/450** masih perlu dilengkapi. Peta skor tidak berubah.


## Pembaruan batch 06 — 14 Desember 2026

Set 03 item 016–030 memiliki uraian A–E spesifik. Cakupan kumulatif **225/450**; **225/450** masih perlu dilengkapi. Catatan anti-profiling, privasi, dan keamanan siber ditambahkan untuk butir yang relevan.


## Pembaruan batch 07 — 14 Desember 2026

Set 03 item 031–045 memiliki uraian A–E spesifik. Cakupan kumulatif **225/450**; **225/450** masih perlu dilengkapi. Flag kewenangan, keamanan kerja, batas kerja, dan kebebasan berekspresi ditambahkan pada butir terkait.


## Pembaruan batch 08 — 14 Desember 2026

Set 04 item 001–015 memiliki uraian A–E spesifik. Cakupan kumulatif **225/450**; **225/450** masih perlu dilengkapi. Catatan aksesibilitas, konflik kepentingan, kerahasiaan, dan verifikasi kontribusi ditambahkan.


## Pembaruan batch 09 — 14 Desember 2026

Set 04 item 016–030 memiliki uraian A–E spesifik. Cakupan kumulatif **225/450**; **225/450** masih perlu dilengkapi. Catatan kesetaraan, privasi, keamanan aplikasi, dan kredensial ditambahkan.


## Pembaruan batch 10 — 14 Desember 2026

Set 04 item 031–045 memiliki uraian A–E spesifik. Cakupan kumulatif **225/450**; **225/450** masih perlu dilengkapi. Flag anti-profiling dan batas penggunaan istilah hukum ditambahkan pada skenario sensitif.


## Pembaruan batch 11 — 14 Desember 2026

Set 05 item 001–015 memiliki uraian A–E spesifik. Cakupan kumulatif **225/450**; **225/450** masih perlu dilengkapi. Catatan aksesibilitas, kanal layanan, etika kemitraan, dan kerahasiaan dokumen ditambahkan.


## Pembaruan batch 12 — 14 Desember 2026

Set 05 item 016–030 memiliki uraian A–E spesifik. Cakupan kumulatif **225/450**; **225/450** masih perlu dilengkapi. Catatan hak individu, aksesibilitas, penanganan insiden, migrasi data, dan impersonasi ditambahkan.


## Pembaruan batch 13 — 14 Desember 2026

Set 05 item 031–045 memiliki uraian A–E spesifik. Cakupan kumulatif **225/450**; **225/450** masih perlu dilengkapi. Catatan kebebasan berpendapat, proses pendaftaran ormas, reintegrasi, dan respons insiden ditambahkan.


## Pembaruan batch Set 06 — 14 Desember 2026

- Set 06 item 001–008 kini memiliki lima alasan skor spesifik berdasarkan tindakan dan konteks: **8 item / 40 alasan A–E**.
- Cakupan kanonis meningkat dari 225 menjadi **233/450**; sisa **217/450** belum memiliki lima alasan spesifik.
- Skor sumber dipertahankan. Alasan baru berstatus draf editorial dan memerlukan telaah manusia serta review independen.
- Catatan kalibrasi: SET06-TKP-002 opsi B, SET06-TKP-003 opsi A, serta SET06-TKP-006 opsi B/C/D perlu dikaji ulang sebelum rubrik disahkan.


## Pembaruan batch Set 06 item 009–016 — 14 Desember 2026

- Ditambahkan delapan soal TKP Jejaring Kerja dan Sosial Budaya dengan lima alasan A–E yang spesifik (40 alasan).
- Cakupan total TKP kini **241/450**; sisa **209/450** belum lengkap.
- Skor lama dipertahankan. Alasan baru masih draf editorial dan perlu review SME.
- Catatan kalibrasi terbuka: SET06-TKP-010 opsi E (informasi kendala tidak akurat), SET06-TKP-013 opsi C (delegasi perwakilan), SET06-TKP-016 opsi A/D (mengalihkan agenda vs diam tidak menegur) perlu dipastikan bobotnya proporsional.


## Pembaruan batch Set 06 item 017–024 — 14 Desember 2026

- Ditambahkan delapan soal TKP Sosial Budaya/TIK dengan lima alasan spesifik A–E per item (40 alasan).
- Cakupan TKP kini **249/450**; sisa **201/450** belum lengkap.
- Skor lama dipertahankan; seluruh alasan baru tetap memerlukan review SME.
- Catatan kalibrasi: SET06-TKP-020 opsi C, SET06-TKP-021 opsi B, dan SET06-TKP-024 opsi D/C perlu diperiksa kembali agar skor mencerminkan dampak dan konteks, bukan asumsi atau penalti berlebihan.


## Pembaruan batch Set 06 item 025–032 — 14 Desember 2026

- Ditambahkan delapan soal TKP (TIK dan Profesionalisme) dengan lima alasan A–E per soal: **40 alasan tambahan**.
- Cakupan alasan spesifik meningkat menjadi **257/450**; tersisa **193/450**.
- Skor kanonis dipertahankan. Alasan baru ditandai perlu review SME.


## Catatan kalibrasi terbuka — batch Set 06 item 025–032

- **SET06-TKP-026 opsi A (skor 4):** menyerahkan draf AI tanpa pemeriksaan dapat memasukkan kesalahan atau informasi rekaan ke laporan. Skor 4 mungkin terlalu tinggi dan perlu dinilai bersama risiko serta tuntutan akurasi laporan.
- **SET06-TKP-030 opsi E (skor 4):** tetap bekerja seperti biasa tanpa mengubah proses belum memanfaatkan efisiensi otomatisasi; bobot 4 perlu diuji dibanding pilihan menunggu atau mengalihkan waktu ke pekerjaan bernilai tambah.
- **SET06-TKP-028 opsi E (skor 2):** menyatakan notifikasi bukan tanggung jawab sendiri merupakan pengabaian layanan; periksa apakah skornya terlalu tinggi dibanding opsi yang lebih aktif memberi langkah awal.
- Seluruh skor pada batch ini dipertahankan; catatan ini bukan putusan revisi.


## Pembaruan batch Set 06 item 033–040 — 14 Desember 2026

- Ditambahkan delapan soal TKP Profesionalisme dan Anti Radikalisme, masing-masing dengan lima alasan A–E: **40 alasan tambahan**.
- Cakupan TKP kini **265/450**; tersisa **185/450**.
- Skor tetap mengikuti sumber kanonis dan memerlukan review SME.


## Catatan kalibrasi terbuka — batch Set 06 item 033–040

- **SET06-TKP-034 opsi A (skor 3):** membiarkan dugaan pemalsuan bukti perjalanan dinas sebagai urusan pribadi mungkin terlalu lunak; perlu dinilai apakah pelanggaran integritas memerlukan skor lebih rendah.
- **SET06-TKP-037 opsi B (skor 3):** meminta pengurangan durasi lapangan dapat menjadi penyesuaian yang sah jika ada alasan keselamatan atau operasional; stem belum menjelaskan konteks permintaan tersebut.
- **SET06-TKP-039 opsi A (skor 3):** mengabaikan ajakan akun yang mengajarkan kebencian menghindari keterlibatan, namun belum melapor; perlu diuji terhadap opsi menolak saja atau menolak plus melaporkan.
- Tidak ada skor yang diubah pada batch ini.


## Pembaruan batch Set 06 item 041–045 — 14 Desember 2026

- Ditambahkan lima soal TKP Anti Radikalisme dengan lima alasan A–E per soal: **25 alasan tambahan**.
- Cakupan meningkat menjadi **270/450**; tersisa **180/450**.
- Penjelasan membedakan pandangan/cerita dari dukungan nyata terhadap kekerasan dan menekankan penanganan melalui jalur sah.
- Skor tidak diubah; catatan kalibrasi tetap terbuka.


## Catatan kalibrasi terbuka — batch Set 06 item 041–045

- **SET06-TKP-041 opsi D/E (skor 3/2):** perlu membedakan cerita atau kekaguman terhadap kelompok kekerasan dari indikator keterlibatan nyata; jangan mendorong pelaporan hanya karena pendapat tanpa tanda konkret.
- **SET06-TKP-042 opsi C (skor 4):** menanyakan maksud simbol secara pribadi bisa menjadi langkah awal, tetapi tingkat kecukupannya perlu dibandingkan dengan kewajiban menindaklanjuti penggunaan simbol yang dinyatakan terlarang.
- **SET06-TKP-043 opsi C (skor 4):** ceramah satu arah dapat efektif untuk sebagian konteks, tetapi perbedaan dengan membacakan materi perlu dibuktikan melalui isi dan rancangan kegiatan.
- Tidak ada skor yang diubah.


## Pembaruan batch Set 07 item 001–008 — 14 Desember 2026

- Ditambahkan 8 soal TKP Pelayanan Publik/Jejaring Kerja dengan lima alasan A–E: **40 alasan tambahan**.
- Cakupan meningkat menjadi **278/450**; tersisa **172/450**.
- Skor sumber dipertahankan; status review SME tetap terbuka.


## Catatan kalibrasi terbuka — batch Set 07 item 001–008

- **SET07-TKP-003 opsi D (skor 4):** penerimaan berkas tanpa tanda tangan dengan catatan untuk kunjungan berikutnya dapat melanggar persyaratan jika tanda tangan wajib ada sebelum berkas diterima. Perlu merujuk prosedur layanan spesifik.
- **SET07-TKP-007 opsi D (skor 3):** menerima lalu membagikan makanan kepada seluruh rekan tetap merupakan penerimaan; skor 3 mungkin terlalu lunak, bergantung aturan gratifikasi dan nilai/jenis pemberian.
- Tidak ada skor yang diubah.


## Pembaruan batch Set 07 item 009–016 — 14 Desember 2026

- Ditambahkan delapan soal TKP Jejaring Kerja dan Sosial Budaya dengan lima alasan A–E: **40 alasan tambahan**.
- Cakupan meningkat menjadi **286/450**; tersisa **164/450**.
- Skor tetap sesuai sumber kanonis; semua alasan memerlukan review SME.


## Catatan kalibrasi terbuka — batch Set 07 item 009–016

- **SET07-TKP-012 opsi B (skor 4):** menghadiri acara perusahaan peserta tender tanpa menerima pemberian tetap dapat menimbulkan persepsi kedekatan; skor 4 mungkin terlalu tinggi dibanding menolak undangan.
- **SET07-TKP-014 opsi B (skor 3):** membiarkan mitra menyampaikan keluhan sampai selesai menghormati hak bicara, sehingga perlu dipastikan skornya tidak terlalu rendah bila rapat masih menyediakan waktu merumuskan solusi.
- **SET07-TKP-016 opsi B (skor 3):** mengarahkan ke petugas bisa membantu saat itu, tetapi belum memastikan penyesuaian akses yang permanen; pertimbangkan kecukupan skor.
- Tidak ada skor yang diubah.


## Pembaruan batch Set 07 item 017–024 — 14 Desember 2026

- Ditambahkan delapan soal TKP Sosial Budaya dan TIK dengan 40 alasan A–E spesifik.
- Cakupan meningkat menjadi **294/450**; sisa **156/450**.
- Pembahasan menjaga prinsip anti-diskriminasi dan tidak menyamakan identitas dengan radikalisme.
- Skor tidak diubah; catatan kalibrasi tetap terbuka.


## Catatan kalibrasi terbuka — batch Set 07 item 017–024

- **SET07-TKP-022 opsi E (skor 4):** usulan doa bersama perlu mempertimbangkan keberagaman pegawai, sifat sukarela, dan tidak adanya pemaksaan. Skor 4 mungkin terlalu tinggi jika konteks kegiatan tidak memberi ruang inklusif.
- **SET07-TKP-024 opsi A (skor 4):** persetujuan atasan belum tentu cukup untuk penggunaan platform awan yang belum disetujui instansi; kontrol keamanan dan kewenangan pengelola data harus menjadi pertimbangan.
- **SET07-TKP-024 opsi C (skor 3):** mengunggah sebagian data yang dianggap tidak sensitif tetap belum memverifikasi dasar pemrosesan dan platform; skor perlu dikalibrasi.
- Tidak ada skor yang diubah.


## Pembaruan batch Set 07 item 025–032 — 14 Desember 2026

- Ditambahkan delapan soal TKP TIK dan Profesionalisme dengan 40 alasan A–E spesifik.
- Cakupan meningkat menjadi **302/450**; sisa **148/450**.
- Skor sumber dipertahankan; review SME tetap dibutuhkan.


## Catatan kalibrasi terbuka — batch Set 07 item 025–032

- **SET07-TKP-025 opsi B (skor 4) dan D (skor 3):** mengirim keluhan ke tim TI vs menyarankan akses komputer merupakan respons berbeda. Perlu cek kemampuan unit dan apakah akses alternatif tersedia bagi semua warga.
- **SET07-TKP-027 opsi A (skor 4):** memproses data pribadi yang masuk melalui DM sambil memperingatkan risiko tetap menggunakan kanal yang mungkin tidak disetujui; bobot ini perlu ditinjau terhadap kebijakan privasi instansi.
- **SET07-TKP-031 opsi D (skor 4):** meminta instruksi tertulis dapat melindungi akuntabilitas, tetapi tidak boleh menggantikan keberatan terhadap instruksi yang jelas bertentangan dengan peraturan.
- Tidak ada skor yang diubah.


## Pembaruan batch Set 07 item 033–040 — 14 Desember 2026

- Ditambahkan delapan soal TKP Profesionalisme dan Anti Radikalisme dengan 40 alasan A–E spesifik.
- Cakupan menjadi **310/450**; tersisa **140/450**.
- Pembahasan anti-radikalisme menekankan pemeriksaan klaim, dialog damai, dan perlindungan remaja tanpa mempermalukan atau menstigma keluarga.
- Skor tidak diubah; catatan kalibrasi terbuka.


## Catatan kalibrasi terbuka — batch Set 07 item 033–040

- **SET07-TKP-033 opsi A (skor 4):** menerima keputusan tanpa bertanya dapat menghormati kewenangan, tetapi belum mencari pemahaman; bandingkan skor 4 dengan opsi bertanya dan memperbaiki.
- **SET07-TKP-037 opsi B (skor 2):** memberi tahu unit yang diaudit sebelum proses/otorisasi ketua tim berisiko mengganggu independensi; nilai perlu ditinjau terhadap bobot 2.
- **SET07-TKP-039 opsi E (skor 4):** menasihati langsung remaja dapat efektif dalam relasi aman, tetapi tidak selalu setara dengan pendampingan wali; konteks hubungan dan keselamatan perlu diperjelas.
- Tidak ada skor yang diubah.


## Pembaruan batch Set 07 item 041–045 — 14 Desember 2026

- Ditambahkan lima soal TKP Anti Radikalisme dengan 25 alasan A–E.
- Cakupan total menjadi **315/450**; sisa **135/450**.
- Set 07 kini lengkap (45/45). Pembahasan menjaga netralitas politik, menghindari stigmatisasi, dan menekankan bukti konkret sebelum eskalasi.
- Skor tidak diubah.


## Catatan kalibrasi terbuka — batch Set 07 item 041–045

- **SET07-TKP-042 opsi B/D (skor 5/4):** stem belum menjelaskan apakah kelompok tersebut memiliki izin, tujuan pelatihan, ancaman, atau indikator aktivitas ilegal. Pelaporan kepada aparat harus ditopang informasi konkret dan proporsional; penolakan saja mungkin cukup bila tidak ada indikator ancaman.
- **SET07-TKP-043 opsi A (skor 5):** berbagi konten penyeimbang perlu bersumber kredibel dan tidak menjadi debat atau serangan terhadap anggota; uji apakah kualitas sumber disebutkan cukup jelas di stem.
- **SET07-TKP-041 opsi C (skor 5):** pesan damai harus netral/nonpartisan menjelang pemilihan; perlu pastikan soal tidak mendorong ASN berkampanye.
- Tidak ada skor yang diubah.


## Pembaruan batch Set 08 item 001–008 — 14 Desember 2026

- Ditambahkan delapan soal TKP Pelayanan Publik dan Jejaring Kerja dengan 40 alasan A–E spesifik.
- Cakupan total **323/450**; sisa **127/450**.
- Skor kanonis dipertahankan; seluruh alasan baru masih perlu review SME.


## Catatan kalibrasi terbuka — batch Set 08 item 001–008

- **SET08-TKP-002 opsi D (skor 2):** diam tanpa menolak atau menerima tetapi memproses sesuai antrean perlu diuji apakah cukup buruk untuk skor 2, atau merupakan respons aman yang belum tegas.
- **SET08-TKP-003 opsi D (skor 5):** pencatatan manual saat listrik padam hanya benar bila prosedur, keamanan data, dan otorisasi memang mengizinkan; stem perlu memperjelas ketentuan tersebut.
- **SET08-TKP-007 opsi A (skor 3):** mengarahkan pasien ke BPJS mungkin tepat untuk aspek pembiayaan, tetapi keluhan tentang perlakuan fasilitas kesehatan perlu ditangani fasilitas juga.
- Tidak ada skor yang diubah.


## Pembaruan TKP — 14 Desember 2026

Pemeriksaan sumber kanonis dan bank runtime pada head PR #37 `774b6c9` menunjukkan **331/450** soal TKP mempunyai lima uraian skor spesifik; **119/450** masih memerlukan uraian. Set 01–07 lengkap, Set 08 item 001–016 lengkap, dan Set 08 item 017–045 serta Set 09–10 belum lengkap. Semua uraian tetap draf editorial yang perlu review SME; kelengkapan A–E tidak membuktikan ketepatan bobot skor. Audit 59 perbedaan skor Set 01 tetap terpisah dan belum diputuskan reviewer independen.


## Pembaruan TKP — Set 08 item 017–024

Kelengkapan alasan skor spesifik pada sumber kanonis dan runtime bertambah menjadi **339/450**; **111/450** masih memerlukan uraian A–E. Set 01–07 dan Set 08 item 001–024 kini lengkap secara field, dengan 111 item lain masih tertunda. Flag kalibrasi mencakup potensi diskriminasi, opsi hampir duplikat, dan kepatuhan SOP arsip. Semua alasan baru tetap draft editorial, bukan validasi ahli.


## Pembaruan TKP — Set 08 item 025–032

Kelengkapan alasan skor A–E spesifik pada sumber kanonis dan runtime mencapai **347/450**; sisa **103/450**. Set 08 item 001–032 kini lengkap secara field. Dua opsi (SET08-028 A dan SET08-030 E) ditandai untuk telaah bobot. Seluruh alasan masih memerlukan review manusia/SME.


## Pembaruan TKP — Set 08 item 033–040

Cakupan rationale kanonis dan runtime mencapai **355/450**; 95 item masih belum lengkap. Set 08-038/039 diperjelas agar fokus pada tindakan kekerasan atau konten kebencian yang dapat diverifikasi, bukan kritik politik atau reputasi. Set 08-040 menghindari pelabelan keyakinan sebagai radikalisme serta menuntut ketentuan penugasan resmi instansi yang spesifik. Seluruh bobot tetap tidak berubah; flag kalibrasi belum menjadi keputusan reviewer.


## Pembaruan TKP — penutupan Set 08

Kelengkapan alasan skor A–E kini **360/450**; 90/450 masih terbuka. Set 08 lengkap secara field, tetapi seluruh alasan tetap perlu validasi manusia/SME. Empat item anti-radikalisme terakhir di Set 08 kini membedakan advokasi damai, keyakinan, dan kritik dari ajakan kekerasan/diskriminasi yang eksplisit.


## Pembaruan status TKP — 15 Desember 2026

Pemeriksaan ulang sumber kanonis pada head PR #37 menemukan status yang lebih baru daripada angka pada bagian historis di atas:

- **360/450** TKP sudah memiliki lima alasan A–E yang ditulis spesifik untuk perilaku dan konteks item.
- **90/450** masih memakai kerangka pembahasan generik yang sama, seluruhnya berada pada Set 09 dan Set 10 (45 item per set). Walaupun teksnya mencantumkan skor 1–5 dan opsi yang bersangkutan, hal tersebut belum memenuhi standar alasan perilaku yang spesifik.
- Tidak ada skor yang diubah dalam pemeriksaan hitungan ini.
- Semua 650 penjelasan objektif TWK/TIU tetap tersedia secara struktural, tetapi belum selesai ditinjau manusia secara substantif.

Dengan demikian, angka **217/450** pada bagian historis di atas tidak lagi menggambarkan head PR saat ini. Release gate TKP tetap terbuka sampai 90 item tersebut mendapat alasan kontekstual, lalu diperiksa terhadap skor dan konteksnya. Review independen 450 item dan rekonsiliasi 59 konflik juga tetap menunggu reviewer eksternal.

## Pembaruan final TKP — 15 Desember 2026

Pembaruan ini **menggantikan angka TKP pada bagian-bagian sebelumnya**; catatan lama dipertahankan sebagai riwayat audit.

- Kelengkapan alasan skor spesifik: **450/450 TKP**, lima alasan per item (2.250 total), baik pada sumber kanonis v3 maupun runtime `data/bank.json`.
- 70 item terakhir yang sebelumnya belum memiliki alasan spesifik telah dilengkapi: SET09-TKP-021–045 dan SET10-TKP-001–045.
- Peta skor eksplisit tetap 450/450 dan tidak diubah saat penulisan alasan.
- Validasi commit `c214fcd`: **203/203 automated tests passed**; converter reproducibility dan seluruh audit bank/TKP/runtime/canonical lulus. Sesudahnya, audit runtime diperbarui agar jumlah gap dihitung dinamis, bukan angka lama yang hard-coded.
- Semua alasan tetap draft editorial; seluruh 450 item tetap perlu tinjauan SME. Belum ada penilaian reviewer independen yang diterima.
- **59 perbedaan skor** pada 171 teks opsi yang cocok dengan bank alternatif tetap menunggu rekonsiliasi blind review. Bank alternatif bukan kunci resmi dan tidak dipakai sebagai sumber kebenaran.
- Review independen, E2E authenticated Preview, dan pilot psikometrik dengan respons nyata masih menjadi release gates.

Dengan demikian, tidak ada lagi kekurangan **kelengkapan** alasan skor TKP. Yang tersisa adalah **validasi kualitas dan kewajaran skor**, bukan penulisan alasan yang belum ada.
