# Protokol pilot psikometrik bank soal Belajar SKD

**Status: belum ada data respons peserta.** Belum ada statistik tingkat kesulitan, daya pembeda, atau kualitas distraktor yang sah untuk dilaporkan.

## Tujuan

Mengumpulkan respons latihan dalam kondisi terkontrol untuk menilai:
- tingkat kesulitan/fasilitas item objektif;
- daya pembeda item;
- frekuensi pemilihan tiap distraktor;
- rerata dan distribusi skor item TKP;
- konsistensi hasil antar kelompok dan versi soal.

## Data minimal yang diekspor

Satu baris per respons peserta untuk setiap soal, dengan kolom:
response_id, question_id, selected_option_index, total_subtest_score.

- response_id: kode acak pilot, bukan nama, email, atau nomor identitas.
- question_id: ID permanen dari bank.
- selected_option_index: indeks opsi asli pada bank (0–4), bukan huruf tampilan setelah opsi diacak.
- total_subtest_score: total nilai peserta pada subtes yang sama termasuk nilai item. TWK/TIU memakai 5 untuk benar dan 0 untuk salah; TKP memakai bobot opsi 1–5. Skrip mengurangkan skor item untuk memperoleh corrected rest score.

Jangan mengumpulkan NIK, nomor telepon, alamat, data sensitif, atau identitas yang tidak diperlukan. Jelaskan tujuan pilot, retensi data, dan siapa yang dapat mengakses data sebelum meminta partisipasi.

## Prosedur

1. Jalankan satu paket pilot dengan versi bank dan instruksi yang konsisten.
2. Mulai dengan 100 respons sebagai pemeriksaan awal operasional; targetkan 200–300+ peserta yang cukup beragam sebelum menarik kesimpulan stabil. Angka ini target praktis, bukan standar resmi universal.
3. Catat kondisi administrasi dan pastikan setiap peserta mendapat item yang sama atau simpan versi/rute adaptif yang diterima.
4. Jangan gunakan statistik pilot untuk mengubah nilai seleksi atau membuat klaim setara CAT BKN.
5. Setelah respons aktual terkumpul, jalankan npm run audit:psychometrics -- pilots/responses.csv.
6. Telaah manual item yang sangat mudah/sulit, item dengan korelasi rendah/negatif, serta distraktor yang hampir tidak pernah dipilih.
7. Revisi hanya dengan alasan substansi yang jelas dan lakukan pilot ulang untuk versi yang berubah.

## Definisi statistik laporan

- Objektif: proporsi benar (p). Nilai mendekati 1 lebih mudah, mendekati 0 lebih sulit.
- Daya pembeda: corrected point-biserial antara skor item dan skor subtes tanpa item tersebut. Skrip juga melaporkan selisih rerata kelompok atas dan bawah, masing-masing 27% berdasarkan rest score.
- Distraktor: proporsi pemilih untuk setiap opsi salah. Opsi yang dipilih kurang dari 5% diberi tanda telaah, bukan otomatis dibuang.
- TKP: rerata skor 1–5, distribusi pilihan, korelasi item-rest, dan selisih kelompok atas/bawah. Jangan menafsirkan proporsi skor 5 sebagai “jawaban resmi”.

## Batas interpretasi

Ambang flag dalam skrip (misalnya p di bawah 0,20 atau di atas 0,90, korelasi di bawah 0,20, pemilih distraktor di bawah 5%) adalah penanda editorial awal. Tidak ada satu ambang yang otomatis menentukan item baik/buruk untuk semua tujuan. Pertimbangkan blueprint, rentang kemampuan peserta, reliabilitas tes, konten, dan telaah ahli.

Tidak ada hasil yang dapat dihitung sebelum respons aktual tersedia. Data sintetis yang dibuat untuk menguji kode tidak boleh dilaporkan sebagai hasil peserta.
