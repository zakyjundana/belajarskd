# Audit Konsistensi Penjelasan TKP — Batch 06–10
Tanggal: 15 Desember 2026  
Cakupan: 225 butir TKP pada Set 06–10  
Sumber: `data/BelajarSKD_QuestionBank_v3_draft.json` pada branch audit  
Status: triase editorial AI; belum merupakan validasi SME.

## 1. Pemeriksaan struktural

- 225/225 butir memiliki penjelasan.
- 225/225 memiliki lima skor opsi.
- 225/225 penjelasan mencantumkan lima label skor untuk opsi A–E tepat satu kali.
- 225/225 label skor dalam penjelasan cocok dengan nilai pada data `scoring`.
- 225/225 kunci menunjuk opsi dengan skor tertinggi.
- Tidak ditemukan skor di luar rentang 1–5 atau skor ganda dalam satu butir.
- Urutan penjelasan tidak seragam: 127 butir memakai urutan 5→1, sedangkan 98 butir memakai urutan 1→5. Tidak ada urutan campuran. Ini bukan kesalahan substansi, tetapi perlu pedoman editorial tunggal untuk memudahkan pembacaan dan QA.

Lulus struktural tidak membuktikan validitas konstruk, kewajaran jarak skor, atau kesesuaian dengan rubrik resmi.

## 2. Kandidat review substantif

### Prioritas tinggi

1. **SKD26-SET06-TKP-026 — penggunaan AI untuk draf laporan**
   - Skor 5: menggunakan AI tanpa data rahasia dan memeriksa hasil.
   - Skor 4: menggunakan AI lalu langsung menyerahkan hasil tanpa pemeriksaan.
   - Skor 2: memasukkan seluruh data rahasia.
   - Isu: opsi skor 5 sudah baik, tetapi perlu memperjelas apakah penggunaan AI diizinkan instansi, klasifikasi data, layanan/model yang disetujui, pencatatan penggunaan, dan tanggung jawab atas keluaran. Jangan memberi kesan bahwa sekadar tidak memasukkan data rahasia sudah cukup untuk semua konteks.

2. **SKD26-SET07-TKP-012 — undangan perusahaan peserta tender**
   - Skor 5: menolak undangan secara sopan.
   - Skor 4: hadir sebentar tanpa membawa atau menerima apa pun.
   - Skor 3: meminta pendapat atasan apakah boleh hadir.
   - Isu: meminta arahan atasan dapat menjadi langkah kehati-hatian yang lebih aman daripada memutuskan sendiri untuk hadir. Skor 3 tampak terlalu rendah tanpa konteks aturan gratifikasi, hubungan acara, peran pegawai dalam tender, dan mekanisme deklarasi konflik kepentingan. Minta SME menilai apakah opsi 3 dan 4 perlu ditukar atau redaksinya diperjelas.

3. **SKD26-SET07-TKP-016 — aksesibilitas rekan penyandang disabilitas**
   - Skor 5: mengusulkan penyesuaian akses dan membantu.
   - Isu: teks penjelasan memakai kriteria generik tentang kerja sama antarinstansi, bukan aksesibilitas/disabilitas. Ganti landasan penilaian agar fokus pada hambatan lingkungan, konsultasi kebutuhan rekan, akomodasi yang layak, dan perbaikan sistemik. Hindari mengasumsikan kebutuhan tanpa bertanya kepada orang yang bersangkutan.

4. **SKD26-SET09-TKP-038 — akun media sosial yang memuji aksi teror**
   - Skor 5: melaporkan akun ke platform dan aparat.
   - Isu: frasa “memuji aksi teror” belum menjelaskan apakah unggahan mengandung ajakan kekerasan, ancaman, dukungan operasional, atau hanya ekspresi yang perlu dinilai konteksnya. Penjelasan telah memberi batas berupa dukungan/ajakan kekerasan konkret; samakan stem dengan ambang tersebut. Pelaporan aparat tidak boleh otomatis didorong hanya oleh ekspresi yang ambigu.

5. **SKD26-SET09-TKP-041 — pengajian remaja yang melarang pergaulan lintas agama**
   - Skor 5: berkoordinasi dengan tokoh agama untuk meluruskan.
   - Isu: perlu memastikan butir menguji perilaku diskriminatif/pengucilan yang berdampak, bukan memberi label radikalisme pada kegiatan keagamaan atau perbedaan doktrin secara umum. Jelaskan bentuk tindakan, dampak pada warga, dan intervensi yang menghormati kebebasan beragama serta keselamatan anak.

6. **SKD26-SET10-TKP-045 — gerakan daring yang menyerukan pemisahan diri provinsi**
   - Skor 5: menolak dan mengingatkan konsekuensi hukum.
   - Isu: seruan pemisahan diri atau advokasi politik damai tidak otomatis sama dengan kekerasan atau tindak pidana. Penjelasan sudah menyebut batas ini, tetapi opsi skor 5 masih menggeneralisasi konsekuensi hukum. Revisi stem agar menyebut ajakan kekerasan/tindakan melanggar hukum yang konkret, atau ubah respons agar tidak mengkriminalisasi advokasi damai.

### Prioritas menengah

7. **SKD26-SET06-TKP-018 — foto rekan yang diedit untuk ditertawakan**
   - Skor 4: tidak berkomentar di grup.
   - Skor 3: memberi tahu korban.
   - Isu: memberi tahu korban dapat mendukung kendali korban atas respons berikutnya, sementara diam tidak menghentikan penyebaran. Penjelasan menganggap diam lebih tinggi karena tidak berpartisipasi langsung; SME perlu menilai kembali bobot dukungan terhadap korban dibanding intervensi terhadap konten. Pertimbangkan opsi yang aman seperti menyimpan bukti seperlunya, meminta penghapusan, atau melaporkan melalui kanal internal.

8. **SKD26-SET07-TKP-007 — makanan sebagai ucapan terima kasih**
   - Skor 5: menolak dengan sopan dan berterima kasih.
   - Skor 4: menolak sambil menjelaskan aturan gratifikasi.
   - Isu: penjelasan aturan dapat membantu mencegah pemberian serupa, sedangkan ucapan terima kasih menjaga hubungan. Perbedaan skor perlu didasarkan pada konteks dan aturan pelaporan/penerimaan hadiah, bukan asumsi bahwa penjelasan aturan selalu kurang baik.

9. **SKD26-SET09-TKP-044 — unggahan menyebut pemerintah “thaghut” dan wajib diperangi**
   - Skor 5: mengingatkan dan melapor kepada atasan.
   - Isu: istilah ideologis/keagamaan yang keras perlu dibedakan dari ancaman atau ajakan kekerasan yang kredibel. Penjelasan sudah menyebut batas tersebut, tetapi stem perlu menyatakan konteks yang cukup agar pelaporan atasan tidak didasarkan hanya pada istilah atau kritik.

10. **SKD26-SET10-TKP-044 — pengajaran yang menyebut tetangga berbeda agama najis**
    - Skor 5: berdiskusi dengan pengurus masjid dan tokoh agama.
    - Isu: perlu memisahkan penilaian terhadap pernyataan yang merendahkan dan mendorong pengucilan dari penilaian terhadap komunitas/ajaran secara keseluruhan. Tambahkan konteks dampak nyata pada anak atau tetangga dan pastikan respons dialogis tidak berubah menjadi intervensi terhadap kebebasan beragama.

## 3. Catatan editorial lintas batch

- **Konsistensi urutan penjelasan:** tetapkan satu format (disarankan 5→1) dan terapkan saat editorial pass, tanpa mengubah skor.
- **Kriteria penjelasan:** setiap set perlu memakai kriteria yang benar-benar sesuai dengan konstruk butir. Temuan Set 07 nomor 016 menunjukkan kemungkinan penggunaan paragraf rubrik generik yang salah konteks.
- **Anti Radikalisme:** bedakan kritik pemerintah, ekspresi politik damai, keyakinan, dan praktik keagamaan dari ancaman, perekrutan, dukungan operasional, atau ajakan kekerasan yang konkret.
- **Keamanan digital/AI:** jelaskan kebijakan data dan kanal teknologi yang diizinkan; jangan menganggap anonimisasi atau ketiadaan data rahasia otomatis menyelesaikan seluruh risiko.
- **Disabilitas dan aksesibilitas:** utamakan konsultasi dengan orang yang terdampak, akomodasi yang layak, dan perbaikan hambatan sistemik.

## 4. Protokol validasi SME

1. Dua reviewer independen menilai opsi secara blind tanpa melihat skor, kunci, penjelasan, bank pembanding, atau flag AI.
2. Reviewer menilai konstruk, efektivitas, integritas, kepatuhan, proporsionalitas, dampak, dan risiko.
3. Skor dikunci sebelum hasil dibandingkan.
4. Perbedaan direkonsiliasi dengan alasan tertulis; reviewer ketiga digunakan bila tidak sepakat.
5. Setelah skor disahkan, baru revisi kunci/penjelasan dan jalankan regresi struktur serta aplikasi.
6. Semua butir tetap berstatus perlu tinjauan SME sampai proses selesai.

## 5. Batasan

Ini adalah triase editorial berbantuan AI, bukan validasi resmi BKN atau SME. Tidak ada skor, kunci, stem, opsi, atau data runtime yang diubah dalam audit ini.
