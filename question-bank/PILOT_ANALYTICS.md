# Prosedur pilot dan analisis psikometrik awal

**Status:** alat analisis disiapkan; belum ada hasil statistik karena belum tersedia respons pilot nyata.

## Format data

Gunakan satu baris per jawaban:
`participant_id,session_id,question_id,option_index`

- `participant_id`: ID pseudonim acak, bukan nama, alamat email, atau NIK. ID yang sama menandai peserta/browser yang sama antar-sesi.
- `session_id`: ID satu sesi tryout, agar peserta yang sama dapat mengikuti sesi berbeda.
- `question_id`: ID stabil soal.
- `option_index`: indeks opsi asli di bank sebelum opsi diacak aplikasi, mulai dari 0 sampai 4. Jangan memakai huruf A–E yang terlihat setelah pengacakan. Saat merekam jawaban, aplikasi perlu mengubah posisi tampilan melalui `optionIndexes[displayIndex]` untuk mendapatkan indeks kanonis.

Template kosong: `data/pilot-response-template.csv`.

## Menjalankan analisis

```bash
node scripts/analyze-pilot-responses.mjs --input data/pilot-responses.csv --output data/pilot-analysis.json --min-sample 100
```

## Statistik yang dihitung

Untuk TWK/TIU:
- proporsi jawaban benar sebagai indeks kesulitan empiris;
- distribusi pilihan A–E dan distraktor tidak berfungsi (dipilih kurang dari 5%);
- indeks daya pembeda kelompok atas 27% dikurangi kelompok bawah 27%, dengan total subtes tanpa butir yang sedang dihitung;
- korelasi item-rest dan sinyal distraktor yang berkorelasi positif dengan kemampuan.

Untuk TKP:
- distribusi pilihan dan skor editorial 1–5;
- rerata dan simpangan baku skor yang dipilih;
- selisih rerata kelompok atas/bawah dan korelasi item-rest.

## Aturan kehati-hatian

- Analisis ini bersifat eksploratif; hasil psikometrik bukan pengesahan kunci pemerintah.
- Sampel di bawah 100 respons per butir ditandai; di bawah 30 sangat tidak stabil. Target pilot idealnya mencakup peserta yang beragam. Untuk analisis utama, gunakan satu sesi per peserta pada satu gelombang pilot; sesi berulang dari ID peserta yang sama akan ditandai karena tidak independen. Jangan menyimpulkan kesulitan/ketepatan hanya dari sampel kecil.
- Item yang terlalu mudah/sulit, daya pembeda rendah/negatif, distraktor yang hampir tidak dipilih, atau opsi salah yang berkorelasi positif dengan skor kemampuan harus masuk antrian review.
- TKP tidak mempunyai kunci resmi A–E yang dipublikasikan untuk soal orisinal. Statistik pilihan dapat menunjukkan pola respons, tetapi tidak membuktikan bahwa urutan skor editorial benar.
- Laporan memisahkan jumlah peserta unik dan jumlah sesi, serta memberi peringatan bila ID peserta yang sama mengirim lebih dari satu sesi.
- Jangan mengumpulkan identitas sensitif. Gunakan ID pseudonim acak dan minimalkan data peserta.

## Cara mengumpulkan respons pilot melalui website

Pada halaman Tryout kini tersedia dua pilihan: tryout biasa dan **Mode pilot anonim**.

Mode pilot:
- memilih 110 item yang memiliki ID sumber stabil (TWK 30, TIU 35, TKP 45); soal generator tanpa ID tetap tidak dimasukkan;
- mengacak posisi opsi seperti tryout biasa, lalu merekam indeks opsi asli (0–4) saat diekspor;
- setelah peserta menyelesaikan sesi, peserta dapat secara sukarela menekan tombol **Unduh CSV respons**;
- menghasilkan file lokal dengan ID pseudonim acak, ID sesi, ID soal, dan indeks opsi. Tidak memuat nama, email, isi jawaban, atau identitas akun;
- tidak mengirim respons ke server dan tidak merekam jawaban secara otomatis. Peserta harus secara sadar mengunduh dan menyerahkan file tersebut kepada pengelola pilot;
- menyertakan baris dengan `option_index` kosong untuk butir yang dilewati. Omission dihitung sebagai skor 0 dan tetap masuk denominator analisis.

ID pseudonim peserta disimpan di local storage agar sesi berulang pada browser yang sama dapat dihubungkan. Laporan membedakan peserta unik dan sesi; sesi berulang dari peserta yang sama diberi peringatan dan tidak boleh dianggap sebagai sampel independen. Pada perangkat bersama, gunakan tombol **Ganti ID peserta anonim** sebelum peserta berikutnya. Jangan menggabungkan file yang berasal dari satu perangkat bersama tanpa mengecek ID peserta.

## Batasan implementasi dan interpretasi

Mode pilot menyediakan jalur ekspor respons kanonis, tetapi **tidak membuat respons peserta**. Sampai file pilot nyata dikumpulkan dan dianalisis, tidak ada angka empiris untuk tingkat kesulitan, fungsi distraktor, atau daya pembeda. Analisis bersifat eksploratif; hasil tidak mengesahkan kunci objektif, skor editorial TKP, atau bank sebagai materi resmi pemerintah.
