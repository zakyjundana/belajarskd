# Rekonsiliasi Skor TKP — Sumber Kanonis v3

**Tanggal:** 12 Desember 2026  
**Sumber website:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Status:** temuan internal untuk diprioritaskan pada blind review; belum merupakan keputusan perubahan skor.

## Ringkasan temuan

Sumber kanonis v3 memiliki 450 soal TKP dengan skor 1–5 pada setiap opsi. Bank editorial alternatif `question-bank/batch-02.js` juga menggunakan ID yang sama, tetapi stem dan opsi pada banyak item berbeda. Karena itu, perbandingan dilakukan **hanya per teks opsi yang sama persis setelah normalisasi Unicode, kapitalisasi, dan spasi**, dengan ID yang sama. ID saja tidak cukup untuk menyimpulkan kesamaan.

- Soal TKP sumber kanonis: **450**.
- Opsi yang teksnya cocok persis antara dua bank: **171 dari 2.250 opsi kanonis**.
- Kesesuaian skor pada opsi yang cocok: **112/171 (65.5%)**.
- Konflik skor pada teks opsi yang sama: **59/171 (34.5%)**.
- Semua 59 konflik berada pada 45 skenario Set 01, yang stem-nya cocok setelah normalisasi; tidak ditemukan tumpang tindih teks opsi pada Set 02–10.
- Hanya 30 ID yang memiliki satu atau lebih konflik.

## Interpretasi yang benar

Perbedaan ini **bukan bukti otomatis bahwa skor sumber kanonis salah atau skor alternatif benar**. Kedua bank merupakan materi editorial internal dan keduanya bukan kunci skor resmi BKN/PANRB. Namun, ketika teks tindakan yang identik memperoleh skor berbeda pada skenario yang sama, tim harus memberi perhatian pada opsi tersebut sebelum mengesahkan rubrik.

Jangan mengganti skor kanonis secara otomatis untuk mengikuti bank alternatif. Reviewer independen harus menilai teks opsi dan konteks tanpa melihat skor lama, lalu hasilnya direkonsiliasi dengan alasan tertulis.

## Daftar konflik untuk rekonsiliasi

| ID | Topik | Opsi | Skor kanonis | Skor bank alternatif | Teks opsi |
|---|---|---:|---:|---:|---|
| `SKD26-SET01-TKP-003` | Kerja sama | C | 1 | 2 | Menyampaikan keluhan tentang rekan di grup tanpa menawarkan bantuan. |
| `SKD26-SET01-TKP-003` | Kerja sama | E | 2 | 1 | Membiarkan keterlambatan karena bagian itu bukan tanggung jawab pribadi. |
| `SKD26-SET01-TKP-005` | Orientasi hasil | B | 3 | 2 | Meminta target dihapus tanpa menyampaikan analisis kapasitas. |
| `SKD26-SET01-TKP-005` | Orientasi hasil | C | 2 | 1 | Mengejar jumlah selesai dengan mengurangi pemeriksaan mutu. |
| `SKD26-SET01-TKP-006` | Komunikasi | A | 4 | 3 | Mengulang istilah teknis dari aturan tanpa memeriksa pemahaman warga. |
| `SKD26-SET01-TKP-006` | Komunikasi | B | 3 | 1 | Mengakhiri percakapan dan meminta warga membaca pengumuman sendiri. |
| `SKD26-SET01-TKP-008` | Pengambilan keputusan | A | 3 | 2 | Menunda tanpa batas sampai semua data sempurna. |
| `SKD26-SET01-TKP-008` | Pengambilan keputusan | B | 4 | 3 | Memilih alternatif yang paling disukai pimpinan tanpa analisis. |
| `SKD26-SET01-TKP-011` | Inisiatif | B | 4 | 3 | Mengeluh kepada rekan tetapi tidak mengumpulkan bukti. |
| `SKD26-SET01-TKP-011` | Inisiatif | C | 1 | 2 | Menghapus kolom yang dianggap tidak perlu tanpa memeriksa dasar hukum. |
| `SKD26-SET01-TKP-011` | Inisiatif | E | 3 | 1 | Membiarkan karena proses tersebut sudah lama digunakan. |
| `SKD26-SET01-TKP-012` | Profesionalisme | C | 4 | 1 | Mengerjakan dengan cara sendiri tanpa memeriksa standar. |
| `SKD26-SET01-TKP-013` | Empati | B | 1 | 3 | Mengalihkan pemohon ke loket lain tanpa penjelasan. |
| `SKD26-SET01-TKP-013` | Empati | C | 3 | 2 | Meminta pemohon datang kembali dengan pendamping tanpa menilai kebutuhan. |
| `SKD26-SET01-TKP-013` | Empati | D | 2 | 1 | Mempercepat percakapan agar antrean segera berkurang. |
| `SKD26-SET01-TKP-014` | Akuntabilitas | D | 4 | 3 | Mengubah file sumber diam-diam tanpa memberi tahu penerima laporan. |
| `SKD26-SET01-TKP-015` | Keadilan layanan | B | 2 | 3 | Meminta pemohon lain memahami situasi tanpa alasan resmi. |
| `SKD26-SET01-TKP-016` | Berorientasi pelayanan | A | 1 | 2 | Menghapus kanal keluhan agar jumlah aduan turun. |
| `SKD26-SET01-TKP-016` | Berorientasi pelayanan | D | 2 | 1 | Menganggap keluhan berulang sebagai tanda pengguna kurang teliti. |
| `SKD26-SET01-TKP-017` | Kerja lintas unit | B | 1 | 2 | Membuat data pengganti sendiri tanpa validasi. |
| `SKD26-SET01-TKP-017` | Kerja lintas unit | C | 2 | 1 | Menunda seluruh permohonan sampai unit lain menghubungi. |
| `SKD26-SET01-TKP-018` | Ketelitian | A | 2 | 3 | Mengabaikan selisih karena hanya satu digit. |
| `SKD26-SET01-TKP-018` | Ketelitian | E | 3 | 2 | Meminta pemohon mengirim dokumen melalui akun pribadi. |
| `SKD26-SET01-TKP-019` | Ketahanan kerja | B | 1 | 2 | Menyembunyikan keterlambatan sampai tenggat lewat. |
| `SKD26-SET01-TKP-019` | Ketahanan kerja | C | 3 | 1 | Mengambil seluruh pekerjaan sendiri tanpa koordinasi. |
| `SKD26-SET01-TKP-019` | Ketahanan kerja | D | 2 | 3 | Mengurangi pemeriksaan kualitas agar semua cepat selesai. |
| `SKD26-SET01-TKP-020` | Kepatuhan prosedur | B | 3 | 2 | Menyuruh pemohon mencari petugas lain yang lebih longgar. |
| `SKD26-SET01-TKP-020` | Kepatuhan prosedur | C | 2 | 3 | Meloloskan berkas karena pemohon sedang terburu-buru. |
| `SKD26-SET01-TKP-021` | Orientasi mutu | A | 2 | 1 | Menghentikan seluruh layanan tanpa rencana pemulihan. |
| `SKD26-SET01-TKP-021` | Orientasi mutu | B | 4 | 3 | Menambah pemeriksaan tanpa melihat penyebab dan kapasitas. |
| `SKD26-SET01-TKP-021` | Orientasi mutu | C | 1 | 2 | Menyembunyikan kesalahan agar indikator mutu tidak turun. |
| `SKD26-SET01-TKP-023` | Kepemimpinan | A | 3 | 1 | Mengambil semua keputusan tanpa mendengar informasi lapangan. |
| `SKD26-SET01-TKP-023` | Kepemimpinan | B | 2 | 3 | Membiarkan tiap anggota menentukan arah sendiri. |
| `SKD26-SET01-TKP-023` | Kepemimpinan | E | 1 | 2 | Menyalahkan tim karena target lama tidak tercapai. |
| `SKD26-SET01-TKP-024` | Pelayanan inklusif | B | 3 | 2 | Menggunakan perangkat milik pribadi tanpa izin dan prosedur. |
| `SKD26-SET01-TKP-024` | Pelayanan inklusif | D | 2 | 3 | Meminta pengguna menunggu sampai sistem diperbarui tanpa alternatif. |
| `SKD26-SET01-TKP-025` | Pengelolaan risiko | B | 1 | 2 | Menunggu kesalahan terjadi sebelum menyiapkan kontrol. |
| `SKD26-SET01-TKP-025` | Pengelolaan risiko | C | 4 | 1 | Menerapkan penuh karena manfaat kecepatan sudah terlihat. |
| `SKD26-SET01-TKP-025` | Pengelolaan risiko | E | 2 | 3 | Membiarkan petugas menangani risiko masing-masing. |
| `SKD26-SET01-TKP-026` | Pengelolaan waktu | B | 2 | 3 | Mengerjakan tugas yang paling disukai terlebih dahulu. |
| `SKD26-SET01-TKP-026` | Pengelolaan waktu | C | 1 | 2 | Menunda semua tugas sampai pimpinan menentukan urutan. |
| `SKD26-SET01-TKP-026` | Pengelolaan waktu | E | 3 | 1 | Membagi waktu sama rata tanpa melihat tenggat dan dampak. |
| `SKD26-SET01-TKP-027` | Pembelajaran dari kesalahan | B | 2 | 1 | Memindahkan pegawai tanpa memperbaiki proses. |
| `SKD26-SET01-TKP-027` | Pembelajaran dari kesalahan | D | 1 | 2 | Menghapus catatan kesalahan agar reputasi unit terjaga. |
| `SKD26-SET01-TKP-028` | Orientasi masyarakat | B | 2 | 3 | Hanya berdialog dengan warga yang mendukung. |
| `SKD26-SET01-TKP-028` | Orientasi masyarakat | C | 4 | 2 | Memaksa program berjalan karena sudah disetujui pimpinan. |
| `SKD26-SET01-TKP-030` | Etika profesional | B | 1 | 2 | Menutupi kesalahan demi menjaga hubungan pertemanan. |
| `SKD26-SET01-TKP-030` | Etika profesional | D | 2 | 1 | Langsung menyebarkan nama rekan di media sosial. |
| `SKD26-SET01-TKP-032` | Penyelesaian masalah | D | 4 | 3 | Menerapkan solusi sementara tanpa mencatat dampaknya. |
| `SKD26-SET01-TKP-033` | Negosiasi | A | 3 | 1 | Memaksakan kebutuhan unit sendiri karena target lebih tinggi. |
| `SKD26-SET01-TKP-033` | Negosiasi | B | 4 | 3 | Membagi sumber daya sama rata tanpa melihat kebutuhan. |
| `SKD26-SET01-TKP-035` | Kreativitas kerja | D | 4 | 3 | Memilih ide paling menarik tanpa mengukur manfaat. |
| `SKD26-SET01-TKP-036` | Keselamatan kerja | A | 2 | 3 | Memperbaiki sendiri tanpa kompetensi atau alat yang sesuai. |
| `SKD26-SET01-TKP-038` | Pengambilan perspektif | B | 4 | 3 | Hanya meminta masukan dari pengguna yang paling aktif. |
| `SKD26-SET01-TKP-038` | Pengambilan perspektif | C | 3 | 2 | Mempertahankan aturan sama persis meski menciptakan hambatan yang tidak perlu. |
| `SKD26-SET01-TKP-039` | Pengendalian mutu data | D | 4 | 2 | Menggunakan angka yang terakhir diperbarui tanpa pemeriksaan. |
| `SKD26-SET01-TKP-041` | Penanganan pengaduan | E | 2 | 3 | Menganggap laporan benar dan langsung menghukum petugas. |
| `SKD26-SET01-TKP-043` | Orientasi keberlanjutan | B | 4 | 2 | Menghabiskan anggaran tahun berjalan untuk memperluas kegiatan tanpa rencana lanjut. |
| `SKD26-SET01-TKP-043` | Orientasi keberlanjutan | E | 2 | 3 | Mengurangi dokumentasi agar program mudah diubah. |

## Langkah wajib

1. Gunakan [paket blind review kanonis](tkp-independent-review-packet.json) dan [template respons kanonis](tkp-independent-review-response-template.csv) sebagai bahan ronde pertama.
2. Minta minimal dua reviewer menilai 450 item secara independen. Jangan tunjukkan tabel konflik ini sebelum penilaian mereka dikunci.
3. Setelah penilaian mandiri diterima, cocokkan respons reviewer ke teks opsi kanonis, bukan huruf A–E pada paket acak atau urutan lama.
4. Rekonsiliasi seluruh konflik di atas bersama perbedaan lain yang ditemukan reviewer. Catat keputusan dan alasan untuk setiap perubahan.
5. Jalankan ulang audit skor, converter, test, dan preview; jangan deploy Production sebelum release gate ditutup.

**Peringatan:** Skor TKP A–E merupakan rubrik belajar internal. KepmenPANRB menetapkan domain kompetensi dan rentang skor TKP, bukan kunci skor resmi per opsi untuk soal orisinal ini.


## 6. Temuan tambahan dari seluruh sumber kanonis

Pemeriksaan frasa opsi pada sumber kanonis sendiri menemukan hanya 2 kelompok teks opsi yang berulang di antara 2.250 opsi (4 rekaman), dan tidak ada satu pun teks identik yang mendapat skor berbeda. Ini merupakan pemeriksaan konsistensi duplikasi, bukan validasi nilai untuk opsi unik.

Pemeriksaan peta skor per keluarga:
- 31/45 keluarga mempunyai 10 peta skor berbeda untuk 10 variasi;
- 13/45 mempunyai 9 peta skor berbeda;
- 1/45 mempunyai 8 peta skor berbeda.

Karena itu, jangan menyalin alasan atau bobot satu item ke sembilan variasi lain berdasarkan akhiran ID. Telaah setiap skenario dan opsi secara terpisah.

Daftar kandidat item yang perlu perhatian khusus disimpan pada TKP_CANONICAL_V3_PRIORITY_FLAGS.md. Dokumen itu bersifat internal dan tidak boleh diberikan kepada reviewer pada ronde blind pertama sebelum penilaian mandiri dikunci.


## Statistik konflik skor — pembaruan 14 Desember 2026

Ekstraksi ulang tabel per opsi yang sama persis menghasilkan 59 konflik di 30 soal Set 01. Skor kanonis lebih tinggi pada 35 kasus dan lebih rendah pada 24 kasus. Distribusi delta (kanonis dikurangi pembanding): +1 = 24; +2 = 9; +3 = 2; −1 = 23; −2 = 1. Lima konflik kanonis 4 vs pembanding 1/2 dimasukkan dalam prioritas tinggi. Register review buta: `question-bank/TKP_59_SCORE_CONFLICT_FIRST_PASS_REVIEW_2026-12-14.md`. Tidak ada skor yang diubah.


## Pembaruan cakupan alasan — 14 Desember 2026

Penulisan batch Set 06 item 001–008 menambah 40 alasan spesifik A–E. Cakupan kanonis kini 233/450; sisa 217/450. Statistik perbandingan tetap **59 konflik pada 171 opsi identik**, tersebar di 30 item Set 01. Tidak ada skor yang diubah pada batch alasan ini.


## Pembaruan alasan TKP — batch Set 06 item 009–016

Delapan item tambahan mendapat 40 alasan spesifik A–E; total cakupan menjadi 241/450 dan sisa 209/450. Statistik 59 konflik di Set 01 tidak berubah, dan tidak ada skor dalam konflik yang diubah.


## Pembaruan alasan TKP — batch Set 06 item 017–024

Penambahan 8 item menghasilkan 40 alasan A–E baru. Cakupan kini 249/450 dan sisa 201/450. Statistik konflik 59 opsi pada Set 01 tidak berubah; tidak ada bobot yang diubah dalam batch ini.


## Pembaruan alasan TKP — batch Set 06 item 025–032

Delapan item memperoleh 40 alasan baru. Total cakupan menjadi 257/450, sisa 193/450. Temuan 59 konflik pada Set 01 tetap belum berubah dan tidak ada skor konflik yang diubah.


## Pembaruan alasan TKP — batch Set 06 item 033–040

Delapan item memperoleh 40 alasan A–E spesifik; total cakupan menjadi 265/450 dengan sisa 185/450. Tidak ada skor dari 59 konflik Set 01 yang diubah.


## Pembaruan alasan TKP — batch akhir Set 06 item 041–045

Lima item terakhir Set 06 menerima 25 alasan tambahan. Cakupan menjadi 270/450; sisa 180/450 berada pada Set 07–10. Statistik konflik Set 01 tetap sama.


## Pembaruan alasan TKP — Set 07 item 001–008

Delapan item memperoleh 40 alasan spesifik. Total cakupan 278/450, sisa 172/450. Statistik 59 konflik skor Set 01 tidak berubah.


## Pembaruan alasan TKP — Set 07 item 009–016

Delapan item mendapat 40 alasan baru; cakupan menjadi 286/450 dan sisa 164/450. Konflik skor yang telah terdaftar tetap tidak diubah.


## Pembaruan alasan TKP — Set 07 item 017–024

Delapan item mendapat 40 alasan A–E. Total menjadi 294/450, sisa 156/450. Tidak ada perubahan pada peta skor.


## Pembaruan alasan TKP — Set 07 item 025–032

Delapan soal memperoleh 40 alasan spesifik A–E; cakupan 302/450 dan sisa 148/450. Register konflik skor Set 01 tidak diubah.


## Pembaruan alasan TKP — Set 07 item 033–040

Delapan item memperoleh 40 alasan. Total menjadi 310/450; sisa 140/450. Tidak ada peta skor diubah.


## Pembaruan alasan TKP — batch akhir Set 07 item 041–045

Lima item terakhir Set 07 mendapat 25 alasan. Total menjadi 315/450, sisa 135/450. Skor register konflik Set 01 tidak berubah.


## Pembaruan alasan TKP — Set 08 item 001–008

Delapan item mendapat 40 alasan A–E spesifik. Cakupan menjadi 323/450; sisa 127/450. Register skor konflik Set 01 tidak berubah.
