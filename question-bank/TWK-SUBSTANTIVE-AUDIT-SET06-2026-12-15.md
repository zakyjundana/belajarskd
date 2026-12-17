# Audit Substantif TWK — Set 06
Tanggal: 15 Desember 2026
Branch: `qa/twk-substantive-set06-20261215`
Sumber yang diperiksa: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch `qa/tiu-audit-pass-01`

## Cakupan dan batasan
- 30/30 butir TWK Set 06 diperiksa pada tingkat substansi: ketepatan konsep, ketunggalan jawaban, kecocokan kunci, kecukupan pembahasan, ketepatan redaksi, dan potensi bias/risiko interpretasi.
- Pemeriksaan ini merupakan audit editorial berbantuan AI, bukan pendapat hukum, validasi resmi BKN/PANRB, atau sign-off SME independen.
- Tidak ada kunci, opsi, stem, atau data runtime yang diubah dalam pass ini.
- Seluruh butir tetap `perlu_tinjauan_SME`; tingkat kesulitan tetap `Belum dikalibrasi`.

## Ringkasan hasil
- 30 butir diperiksa.
- 1 temuan prioritas tinggi pada kelengkapan dasar hukum/pembahasan.
- 4 temuan editorial/substansi yang perlu perbaikan atau verifikasi.
- 25 butir tidak menunjukkan masalah substantif yang jelas pada pemeriksaan ini; tetap memerlukan review SME dan pemeriksaan sumber untuk klaim faktual/hukum.

## Temuan

### Prioritas tinggi

#### SKD26-SET06-TWK-025 — dasar hukum komponen cadangan
- Kunci B (UU Nomor 23 Tahun 2019) tepat untuk pertanyaan tentang pengelolaan sumber daya nasional bagi pertahanan negara, termasuk komponen cadangan.
- Pembahasan saat ini justru hanya menyebut UU 3/2002, UU 34/2004, dan UU 2/2002 sebagai pembeda; tidak menyebut atau menjelaskan dasar hukum jawaban benar.
- Risiko: peserta tidak memperoleh alasan yang menjelaskan mengapa opsi B benar; pembahasan dapat terbaca seolah UU 3/2002 adalah dasar utama untuk komponen cadangan.
- Rekomendasi: tulis eksplisit “UU Nomor 23 Tahun 2019 tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara mengatur pengelolaan sumber daya nasional, termasuk komponen cadangan.” Tambahkan pembeda singkat untuk UU 3/2002 (Pertahanan Negara), UU 34/2004 (TNI), dan UU 2/2002 (Polri). Verifikasi kembali nomenklatur dan pasal terhadap naskah resmi sebelum sign-off.
- Status: perlu revisi pembahasan; jangan mengubah kunci.

### Prioritas sedang

#### SKD26-SET06-TWK-020 — Unit Pengendalian Gratifikasi
- Kunci E sesuai dengan fungsi UPG sebagai unit instansi yang menerima dan meneruskan laporan gratifikasi kepada KPK.
- Pembahasan terlalu umum dan tidak menyebut dasar peraturan atau membedakan fungsi UPG dari fungsi KPK.
- Rekomendasi: cantumkan rujukan Peraturan KPK tentang pelaporan gratifikasi yang berlaku beserta perubahan terakhir yang relevan; jelaskan alur penerimaan dan penerusan laporan. Jangan menambahkan tenggat hari kerja tanpa verifikasi pasal dan jenis jalur pelaporan.
- Status: lengkapi pembahasan dan lakukan legal check.

#### SKD26-SET06-TWK-016 — perlindungan motif batik
- Kunci E paling tepat di antara opsi yang tersedia karena mengarahkan perlindungan melalui dokumentasi dan mekanisme resmi, bukan pembalasan atau serangan daring.
- Stem menyatukan “motif batik”, klaim desain, dan perlindungan kekayaan intelektual komunal tanpa menjelaskan apakah yang dimaksud ekspresi budaya tradisional, motif tertentu, atau karya/desain baru.
- Risiko: peserta dapat menyimpulkan bahwa seluruh motif batik otomatis memiliki status dan mekanisme perlindungan yang sama.
- Rekomendasi: perjelas objek yang diklaim dan arahkan pada pendokumentasian asal-usul serta konsultasi dengan instansi berwenang sesuai jenis kekayaan intelektualnya. Hindari menyatakan bahwa pendaftaran tunggal otomatis menyelesaikan kepemilikan.
- Status: revisi presisi stem/pembahasan; kunci sementara tetap E.

#### SKD26-SET06-TWK-018 — klaim asal-usul kuliner
- Kunci E dimaksudkan untuk menekankan persatuan dan penghargaan terhadap kekayaan budaya nasional.
- Frasa “kekayaan kuliner daerah adalah milik bersama bangsa Indonesia” terlalu menyamaratakan asal-usul dan keterikatan tradisi lokal; frasa tersebut dapat mengaburkan atribusi komunitas/daerah.
- Rekomendasi: arahkan jawaban pada menghormati perbedaan, mengakui asal-usul berdasarkan bukti/sejarah, dan melihat ragam kuliner sebagai bagian dari warisan budaya Indonesia tanpa menghapus identitas lokal.
- Status: perbaikan redaksional; kunci perlu dikonfirmasi setelah opsi disempurnakan.

#### SKD26-SET06-TWK-029 — ajakan kelompok bersenjata
- Kunci B paling lengkap dalam konteks ancaman konkret, tetapi opsi dan pembahasan belum menempatkan keselamatan pelapor sebagai pertimbangan.
- Opsi D (menolak tanpa melapor karena khawatir keselamatan) dapat menjadi pilihan yang masuk akal dalam situasi ancaman langsung atau kanal pelaporan yang tidak aman. Ini melemahkan ketunggalan jawaban.
- Rekomendasi: ubah opsi B menjadi tindakan berurutan yang aman: menolak, menjauh dari situasi berisiko, lalu menyampaikan informasi faktual melalui kanal resmi yang aman. Jelaskan bahwa pelapor tidak perlu melakukan konfrontasi atau investigasi sendiri.
- Status: revisi opsi agar satu jawaban paling kuat tetap jelas; kunci sementara B.

### Prioritas rendah / penyempurnaan

#### SKD26-SET06-TWK-013 — pendirian PNI
- Kunci B menunjuk Soekarno sebagai tokoh utama pendiri PNI.
- Kata “didirikan ... oleh” dalam bentuk tunggal menyederhanakan proses pendirian organisasi yang melibatkan sejumlah tokoh.
- Rekomendasi: ubah menjadi “Tokoh yang dikenal memimpin pendirian PNI pada 1927 adalah ...” atau “PNI didirikan di Bandung pada 1927 dengan Soekarno sebagai tokoh utamanya.”
- Status: penyempurnaan presisi; kunci B tetap.

## Pemeriksaan butir lain
Butir berikut tidak menunjukkan masalah substantif yang jelas dalam screening ini:
- SKD26-SET06-TWK-001 s.d. 006, kecuali tidak ada isu kunci yang terdeteksi; pembahasan beberapa butir masih sangat ringkas.
- SKD26-SET06-TWK-007 s.d. 012: bentuk kata baku dan kaidah ejaan perlu tetap dicocokkan dengan KBBI/EYD V pada final proof.
- SKD26-SET06-TWK-014, 015, 017, 019, 021 s.d. 024, 026 s.d. 028, dan 030: kunci tampak sejalan dengan konsep yang ditanyakan; pembahasan dapat diperkuat dengan rujukan atau konteks bila diperlukan.

## Tindak lanjut
1. Revisi pembahasan SKD26-SET06-TWK-025 terlebih dahulu.
2. Lengkapi rujukan dan uraian SKD26-SET06-TWK-020 setelah legal check.
3. Perjelas redaksi SKD26-SET06-TWK-016, 018, dan 029 agar tidak menimbulkan generalisasi atau ambiguitas.
4. Perhalus redaksi historis SKD26-SET06-TWK-013.
5. Jalankan kembali converter, audit bank, audit runtime alignment, dan seluruh test setelah perubahan sumber.
6. Minta SME TWK/ahli hukum menilai ulang butir hukum dan sejarah; jangan mengubah status review sebelum bukti review independen tersedia.

**Kesimpulan:** Set 06 telah melewati screening substantif awal 30/30. Temuan di atas adalah rekomendasi editorial, bukan bukti bahwa seluruh butir telah tervalidasi. Tidak ada perubahan kunci atau skor dan tidak ada persetujuan rilis.
