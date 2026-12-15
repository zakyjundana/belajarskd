# Audit Konsistensi Penjelasan TKP — Batch 02–05
Tanggal: 15 Desember 2026  
Cakupan: 180 butir TKP pada Set 02–05  
Sumber kanonis: `data/BelajarSKD_QuestionBank_v3_draft.json`  
Status: triase editorial AI; bukan validasi SME dan bukan penetapan skor final.

## 1. Pemeriksaan struktural

Seluruh 180 butir pada Set 02–05 lolos pemeriksaan konsistensi mekanis:
- 180/180 memiliki teks penjelasan.
- 180/180 memiliki lima skor opsi.
- 180/180 penjelasan mencantumkan kelima label skor (1–5) tepat satu kali.
- 180/180 label skor dalam penjelasan cocok dengan nilai pada objek `scoring`.
- 180/180 kunci menunjuk opsi dengan skor tertinggi.
- Tidak ditemukan skor di luar rentang 1–5 atau skor ganda dalam satu butir.
- 180/180 penjelasan menggunakan urutan skor menurun (5 ke 1).

Lulus struktural tidak membuktikan validitas konstruk, kewajaran jarak antarskor, atau kesesuaian dengan rubrik resmi. Rubrik TKP ini tetap rubrik latihan editorial.

## 2. Kandidat review substantif

Butir berikut ditandai untuk pemeriksaan SME karena ada potensi ketidakseimbangan antara tindakan, risiko, konteks, dan jarak skor. Ini bukan instruksi untuk mengubah skor.

### Prioritas tinggi

1. **SKD26-SET02-TKP-023 — dokumentasi penerima bantuan**
   - Opsi skor 4: memotret penerima tanpa menampakkan wajah, padahal stem menyebut penerima tidak nyaman difoto.
   - Opsi skor 3: memotret sebentar untuk laporan.
   - Isu: menyembunyikan wajah tidak menggantikan persetujuan. Skor 4 berpotensi terlalu tinggi bila tidak ada izin eksplisit, dasar dokumentasi, dan alternatif tanpa foto. Periksa juga apakah opsi skor 3 memang dibedakan cukup jelas dari pelanggaran persetujuan yang sama.

2. **SKD26-SET02-TKP-026 — ponsel dinas hilang**
   - Opsi skor 4: mencari ponsel sendiri terlebih dahulu.
   - Penjelasan mengakui bahwa akses dan data kantor tetap terbuka selama pencarian.
   - Isu: respons insiden seharusnya segera mencakup pelaporan dan pengamanan akses/perangkat melalui prosedur TI. Skor 4 untuk pencarian pribadi terlebih dahulu tampak terlalu tinggi jika menunda mitigasi.

3. **SKD26-SET02-TKP-030 — data survei diminta peneliti eksternal**
   - Opsi skor 3: memberikan data mentah lengkap.
   - Penjelasan sendiri menyatakan perlunya dasar akses, penyamaran identitas, dan pembatasan variabel.
   - Isu: data mentah lengkap dapat mengandung data pribadi/sensitif. Skor 3 berpotensi terlalu tinggi dibanding opsi meminta surat resmi (skor 4); surat resmi sendiri belum cukup tanpa pemeriksaan dasar hukum, tujuan, minimisasi, dan anonimisasi. Pastikan rubrik tidak menganggap surat formal otomatis mengesahkan akses.

4. **SKD26-SET03-TKP-025 — komentar kasar pada akun instansi**
   - Opsi skor 4: membiarkan komentar tanpa tanggapan.
   - Opsi skor 3: menyembunyikan komentar agar tidak dilihat warganet.
   - Isu: moderasi komentar bisa lebih tepat daripada membiarkan, bergantung pada kebijakan moderasi dan apakah komentar mengandung ancaman, ujaran kebencian, spam, atau kritik sah. Skor 4 untuk tidak bertindak sementara skor 3 untuk moderasi berpotensi terbalik. Bedakan kritik/keluhan yang sah dari konten yang melanggar aturan.

5. **SKD26-SET03-TKP-039 — selebaran ajakan mendirikan negara di luar Pancasila**
   - Opsi skor 5: melaporkan selebaran kepada aparat tanpa menyebarkannya.
   - Opsi skor 4: membuang selebaran agar tidak dibaca orang lain.
   - Isu: redaksi hanya menyebut ajakan ideologis di luar Pancasila, tanpa menyebut ancaman, kekerasan, perekrutan, atau tindak pidana konkret. Pelaporan kepada aparat sebagai respons tertinggi berisiko mengkriminalisasi ekspresi/advokasi damai. SME perlu menilai ulang asumsi bahaya dan merumuskan indikator perilaku konkret; jangan menyamakan perbedaan ideologi dengan kekerasan.

6. **SKD26-SET04-TKP-033 — pekerjaan sampingan di luar jam kerja**
   - Opsi skor 5: menolak karena mengganggu kewajiban ASN.
   - Opsi skor 4: menerima bila dapat dikerjakan di luar jam kerja.
   - Isu: stem hanya menyatakan pekerjaan sampingan bertabrakan dengan jam kantor; opsi 4 justru membatasi pekerjaan pada luar jam kerja. Dengan demikian opsi 4 dapat menjadi solusi patuh yang lebih proporsional daripada penolakan mutlak. Skor 5 perlu ditinjau, termasuk aturan izin, konflik kepentingan, dan dampak terhadap tugas kedinasan.

7. **SKD26-SET04-TKP-039 — tetangga dengan tamu tak dikenal larut malam**
   - Opsi skor 5: menyampaikan situasi kepada ketua RT agar ditindaklanjuti.
   - Opsi skor 4: memperhatikan situasi tanpa menyampaikan kepada pengurus.
   - Isu: tamu tak dikenal dan aktivitas malam hari, tanpa indikator ancaman atau tindak pidana lain, tidak cukup untuk menyimpulkan radikalisme. Skor 5 berisiko mendorong pelaporan berbasis kecurigaan/profiling dan mengganggu privasi. Perlu indikator objektif, ambang risiko, dan panduan tindakan yang proporsional; jangan memberi label ekstremisme berdasarkan perilaku sosial yang ambigu.

### Prioritas menengah

8. **SKD26-SET02-TKP-031 — serah terima jabatan admin sistem**
   - Opsi skor 3: menyerahkan daftar kata sandi tanpa penjelasan sistem.
   - Isu: penyerahan daftar kata sandi secara langsung dapat melanggar praktik keamanan kredensial. Serah terima semestinya menggunakan mekanisme akun/akses resmi, rotasi kredensial, dan dokumentasi prosedur; skor 3 mungkin terlalu tinggi bila opsi tersebut menyiratkan berbagi password secara plaintext.

9. **SKD26-SET03-TKP-032 — kelelahan akibat lembur**
   - Opsi skor 4: terus lembur sampai selesai walaupun sangat kelelahan.
   - Opsi skor 3: mengurangi ketelitian agar pekerjaan cepat selesai.
   - Isu: penjelasan perlu menimbang risiko keselamatan, kesehatan, dan kesalahan akibat kelelahan. Inisiatif mengeskalasi beban kerja dan menyusun prioritas adalah opsi terbaik, tetapi pemberian skor 4 pada lembur ekstrem perlu dibatasi oleh urgensi dan keselamatan.

10. **SKD26-SET04-TKP-018 — izin kegiatan ibadah kelompok minoritas**
    - Opsi skor 5: memproses sesuai aturan dan memfasilitasi dialog.
    - Opsi skor 4: memproses izin sesuai aturan.
    - Isu: dialog dapat membantu hubungan warga, tetapi tidak boleh menjadi prasyarat tambahan, veto mayoritas, atau alasan menunda hak yang sudah memenuhi ketentuan. Tegaskan bahwa pemrosesan sesuai aturan adalah kewajiban utama dan dialog hanya fasilitasi non-diskriminatif bila relevan.

11. **SKD26-SET04-TKP-042 — konten yang membenarkan pembunuhan kelompok berbeda paham**
    - Opsi skor 5: melaporkan ke platform dan aparat.
    - Opsi skor 4: melaporkan ke platform saja.
    - Isu: eskalasi kepada aparat sebaiknya didasarkan pada ancaman kredibel, ajakan kekerasan yang spesifik, atau kewajiban hukum, bukan semata konten ofensif/abstrak. Perjelas konteks, tingkat ancaman, dan kanal pelaporan proporsional.

12. **SKD26-SET05-TKP-023 — pegawai tunanetra bergabung di unit**
    - Opsi skor 4: membantu mengenal tata letak ruang kantor.
    - Opsi skor 3: memberi pekerjaan ringan saja.
    - Isu: opsi skor 3 berpotensi diskriminatif karena mengasumsikan kapasitas dari disabilitas, tetapi opsi skor 4 juga belum mencakup akomodasi akses kerja dan konsultasi kebutuhan individual. Penjelasan perlu menegaskan kesetaraan tugas berbasis kompetensi, aksesibilitas, dan akomodasi yang layak—bukan pembatasan pekerjaan.

## 3. Catatan editorial lintas batch

- Beberapa butir Anti Radikalisme berisiko menyamakan perbedaan ideologi, kritik, ekspresi damai, atau perilaku sosial yang ambigu dengan ancaman ekstremisme. Gunakan indikator perilaku konkret seperti ancaman kredibel, ajakan kekerasan, dukungan operasional, perekrutan, atau pendanaan kekerasan.
- Eskalasi ke aparat tidak otomatis selalu menjadi respons terbaik. Perlu uji proporsionalitas, urgensi, dasar hukum, kualitas bukti, dan keselamatan.
- Pada privasi/data, surat permintaan resmi bukan satu-satunya dasar untuk membuka data; tetap periksa tujuan, kewenangan, minimisasi, klasifikasi, dan anonimisasi.
- Pada layanan inklusif, dokumentasi dan bantuan tidak boleh mengesampingkan persetujuan, martabat, aksesibilitas, atau kemandirian penerima layanan.
- Penjelasan opsi harus membahas kondisi yang menentukan skor, bukan sekadar menyatakan opsi lebih aktif/lebih lengkap.

## 4. Protokol validasi SME

1. Dua reviewer independen yang kompeten menilai tiap opsi secara blind tanpa melihat skor, kunci, penjelasan, atau memo AI.
2. Reviewer menilai kesesuaian dengan konstruk, efektivitas, integritas, kepatuhan, dampak pada pemangku kepentingan, proporsionalitas, dan risiko.
3. Skor masing-masing reviewer dikunci sebelum perbandingan.
4. Perbedaan dibahas dan direkonsiliasi dengan alasan tertulis; bila tidak sepakat, minta reviewer ketiga.
5. Setelah keputusan skor disahkan, baru perbarui kunci/penjelasan dan lakukan regresi struktur serta aplikasi.
6. Semua butir tetap berstatus perlu tinjauan SME sampai proses tersebut selesai.

## 5. Batasan audit

Audit ini merupakan triase editorial berbantuan AI terhadap teks yang tersedia. Tidak ada skor, kunci, stem, opsi, atau data runtime yang diubah. Tidak ada klaim bahwa butir telah tervalidasi oleh BKN atau SME.
