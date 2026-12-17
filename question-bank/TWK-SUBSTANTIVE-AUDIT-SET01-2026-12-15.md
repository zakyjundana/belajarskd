# Audit Substantif TWK — Set 01
Tanggal: 15 Desember 2026
Branch: `qa/twk-substantive-set06-20261215`
Sumber bank: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 30/30 butir TWK Set 01 diperiksa pada akurasi substansi, kunci, opsi, pembahasan, konsistensi fakta, dan ketepatan dasar hukum.
- Ini merupakan screening editorial berbantuan AI, bukan pendapat hukum, validasi resmi BKN/PANRB, atau sign-off SME independen.
- Tidak ada perubahan kunci, stem, opsi, pembahasan, atau runtime.
- Seluruh item tetap `perlu_tinjauan_SME`; difficulty tetap `Belum dikalibrasi`.

## Ringkasan
- 30 butir diperiksa.
- 1 temuan prioritas tinggi berupa ketidaksesuaian hari dan tanggal.
- 1 temuan prioritas sedang berupa penjelasan tenggat pelaporan gratifikasi yang belum membedakan jalur UPG dan pelaporan langsung ke KPK.
- 28 butir lain tidak menunjukkan masalah substantif yang jelas dalam screening awal.

## Temuan

### Prioritas tinggi

#### SKD26-SET01-TWK-015 — hari dan tanggal tidak cocok
- Opsi A menjadi kunci untuk pengujian ejaan, tetapi menyebut “Senin, 12 Januari 2027”.
- Secara kalender, 12 Januari 2027 jatuh pada Selasa, bukan Senin. Akibatnya, opsi yang dimaksud benar secara ejaan tetap memuat fakta kalender yang salah.
- Rekomendasi: ubah menjadi “Selasa, 12 Januari 2027” pada semua opsi yang menggunakan tanggal tersebut, atau gunakan “Senin, 11 Januari 2027”. Pertahankan perbedaan opsi hanya pada kaidah ejaan/tanda baca yang memang sedang diuji.
- Status: wajib koreksi fakta sebelum soal digunakan; kunci A dapat dipertahankan setelah opsi diselaraskan.

### Prioritas sedang

#### SKD26-SET01-TWK-013 — tenggat pelaporan gratifikasi
- Kunci E tepat: parsel yang terkait dengan jabatan dan tidak dapat ditolak harus dilaporkan melalui mekanisme yang berlaku.
- Pembahasan sudah menyebut batas 30 hari kerja untuk pelaporan kepada KPK berdasarkan UU 20/2001 Pasal 12C, tetapi belum membedakan jalur pelaporan melalui UPG.
- PerKPK 2/2019 Pasal 3 membedakan: pelapor yang menyampaikan melalui UPG melaporkan dalam 10 hari kerja; pelaporan langsung kepada KPK dilakukan dalam 30 hari kerja; UPG meneruskan laporan kepada KPK dalam 10 hari kerja. Ketiga tenggat tersebut tidak boleh dicampur.
- Rekomendasi: perjelas alur dan tenggat berdasarkan PerKPK 2/2019 Pasal 3. Jangan menyederhanakan seolah semua pelaporan melalui UPG memakai tenggat 30 hari kerja.
- Status: wajib lengkapi pembahasan dan verifikasi kembali dengan naskah peraturan resmi; kunci E tetap.

## Pemeriksaan butir lain
Butir SKD26-SET01-TWK-001–012 dan 014, 016–030 tidak menunjukkan masalah substantif yang jelas pada screening awal.
- Butir 001–009: sila Pancasila, hak konstitusional, otonomi daerah, Bhinneka Tunggal Ika, dan kedudukan bahasa Indonesia tampak sejalan dengan kunci.
- Butir 010: pengutamaan produk dalam negeri perlu tetap dibaca bersama kewajaran harga, mutu, dan ketentuan pengadaan yang berlaku.
- Butir 011–012: verifikasi informasi bencana dan konflik kepentingan tampak tepat.
- Butir 014–029: akuntabilitas, partisipasi publik, kebebasan berpendapat, ketahanan pangan, Wawasan Nusantara, pelindungan data pribadi, non-diskriminasi, kompetensi, kolaborasi, anti-kekerasan, kelompok rentan, pembatasan hak, keterbukaan informasi, lingkungan hidup, dan kebijakan berbasis bukti tampak selaras dengan konsep yang diuji.
- Butir 030: netralitas ASN sesuai dengan UU 20/2023; pastikan rujukan pasal dan redaksi kewajiban netralitas tetap cocok pada final legal check.
- Seluruh butir bahasa tetap perlu final proof KBBI/EYD V; seluruh butir hukum perlu dicocokkan dengan naskah resmi.

## Tindak lanjut
1. Koreksi hari/tanggal pada SKD26-SET01-TWK-015 dan seluruh opsi terkait.
2. Lengkapi penjelasan SKD26-SET01-TWK-013 dengan tenggat UPG dan pelaporan langsung ke KPK secara terpisah.
3. Jalankan converter, audit bank, audit runtime alignment, dan seluruh test setelah koreksi.
4. Minta SME memeriksa ulang butir konstitusi, hukum, kebijakan publik, dan bahasa.

**Kesimpulan:** Set 01 telah melewati screening substantif awal 30/30. Satu ketidaksesuaian fakta kalender harus dikoreksi sebelum penggunaan. Tidak ada kunci yang diubah dan semua item tetap menunggu review SME serta kalibrasi.
