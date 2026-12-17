# Protokol pilot psikometrik bank soal Belajar SKD

**Status: alat dan Mode Pilot Anonim sudah tersedia; belum ada respons peserta yang diserahkan untuk dianalisis.** Karena belum ada data nyata, belum boleh ada klaim empiris tentang tingkat kesulitan, fungsi distraktor, atau daya pembeda.

## Tujuan

Mengumpulkan respons tryout secara sukarela untuk menilai:
- tingkat kesulitan/fasilitas soal objektif;
- daya pembeda soal;
- frekuensi pemilihan setiap distraktor;
- rerata dan variasi skor editorial TKP 1–5;
- sinyal item yang perlu ditinjau ulang.

## Pemetaan indeks opsi

Ekspor web menyertakan penanda `compact` pada kolom `option_index_basis`. Kedua alat analisis menerjemahkan urutan skor TKP pada bank ringkas ke huruf sumber A–E sebelum menghitung hasil. Untuk input manual berbasis huruf sumber, gunakan `canonical`. Kosongkan indeks bila peserta melewati soal.

Ekspor lama tanpa penanda dengan sesi berbentuk `pilot-…-SET01` hingga `pilot-…-SET10` dibaca sebagai indeks ringkas. Baris lainnya tanpa penanda diasumsikan kanonis. Verifikasi versi bank dan asal indeks sebelum memasukkan CSV lama. Gunakan hanya baris TKP Set 08 untuk analisis khusus Set 08.

## Pengumpulan data melalui website

Halaman Tryout menyediakan **Mode Pilot Anonim**. Mode ini memakai **paket tetap**: satu dari 10 set kanonis bank v3 (`SKD26-SET01` s.d. `SET10`). Setiap set berisi 110 soal ber-ID stabil dengan komposisi TWK 30, TIU 35, dan TKP 45.

- Paket dipilih secara deterministik dari ID peserta anonim, sehingga peserta yang sama selalu mendapat paket yang sama, sedangkan peserta berbeda tersebar ke 10 paket.
- Urutan soal diacak di dalam masing-masing subtes, dan pilihan jawaban diacak seperti tryout biasa.
- ID sesi diberi akhiran nama paket (misalnya `-SET03`).
- Setelah peserta menyelesaikan sesi, yang diekspor adalah indeks sebelum pengacakan pada bank ringkas (0–4).

Alasan memakai paket tetap: bila tiap peserta mendapat soal acak dari 1.100 butir, setiap soal hanya akan dijawab segelintir orang, sehingga statistik per butir tidak dapat dihitung. Selain itu, kategori generator `hit`/`fan` tidak memiliki butir ber-ID. Dengan paket tetap, setiap butir dalam satu paket dijawab oleh semua peserta yang mendapat paket itu, sehingga skor sisa subtes untuk *item-rest correlation* dihitung pada himpunan soal yang sama.

Mode pilot hanya tersedia setelah bank v3 termuat lengkap; mode ini tidak pernah memakai pool lama atau soal generator.

Ekspor:
- terjadi hanya setelah peserta secara sadar menekan tombol **Unduh CSV respons**;
- dibuat lokal pada browser dan tidak mengirim jawaban ke server;
- memakai ID peserta pseudonim dan ID sesi;
- tidak memuat nama, email, nomor identitas, atau isi jawaban;
- tetap menyertakan butir yang dilewati dengan \`option_index\` kosong agar omission masuk denominator dan dihitung nol.

Pada perangkat bersama, peserta berikutnya perlu memakai tombol **Ganti ID peserta anonim**. File yang berasal dari browser bersama harus ditinjau agar beberapa orang tidak tercampur dalam satu ID peserta.

## Format CSV kanonis

Gunakan satu baris per respons soal dengan kolom:

\`participant_id,session_id,question_id,option_index,option_index_basis\`

- \`participant_id\`: kode pseudonim acak, bukan nama/email/NIK.
- \`session_id\`: pengenal satu sesi tryout.
- \`question_id\`: ID stabil soal.
- \`option_index\`: indeks opsi asli bank 0–4, bukan huruf A–E yang terlihat setelah pengacakan.
- Nilai kosong untuk \`option_index\` berarti soal dilewati. Jangan menghapus baris tersebut.

Template: \`data/pilot-response-template.csv\`.

## Menjalankan analisis

Setelah file CSV pilot nyata dikumpulkan, jalankan:

\`\`\`bash
npm run audit:psychometrics -- --input data/pilot-responses.csv --output data/pilot-analysis.json --min-sample 100
\`\`\`

Analyzer kanonis: \`scripts/analyze-pilot-responses.mjs\`. Hasilnya memuat jumlah peserta unik/sesi, validasi baris, laporan per soal, ringkasan subtes, serta peringatan untuk sampel kecil dan ID peserta yang berulang.

## Statistik yang dihitung

Untuk TWK/TIU:
- proporsi benar sebagai indeks kesulitan empiris; semakin tinggi nilai, semakin mudah soal;
- distribusi pemilihan A–E dan distraktor yang dipilih kurang dari 5%;
- selisih proporsi benar kelompok atas 27% dan bawah 27% berdasarkan skor subtes tanpa soal yang sedang dihitung;
- korelasi Pearson antara skor soal dan skor sisa subtes (*item-rest correlation*);
- sinyal distraktor salah yang dipilih lebih sering oleh kelompok berkemampuan lebih tinggi.

Untuk TKP:
- distribusi pilihan dan skor editorial 1–5;
- rerata dan simpangan baku skor yang dipilih;
- selisih rerata kelompok atas/bawah dan korelasi item-rest.

Skor TKP dalam analisis adalah rubrik editorial internal. Statistik pilihan tidak menjadikannya kunci resmi dan tidak membuktikan kebenaran rubrik tersebut.

## Sampel dan kehati-hatian

- Respons di bawah 30 peserta unik per item sangat tidak stabil; di bawah 100 diberi flag untuk pemeriksaan awal. Sampel 200–300 peserta yang beragam lebih membantu, tetapi bukan standar universal.
- Satu peserta yang mengirim beberapa sesi tidak boleh dihitung sebagai beberapa peserta independen. Analyzer memberi peringatan atas ID peserta yang berulang; analisis utama sebaiknya menggunakan satu sesi per peserta pada satu gelombang pilot.
- Opsi yang jarang dipilih, nilai p ekstrem, korelasi item-rest rendah/negatif, atau distraktor berkorelasi positif dengan kemampuan adalah sinyal telaah, bukan aturan otomatis untuk menghapus soal.
- Pastikan peserta memahami tujuan, penggunaan, retensi, serta akses terhadap data sebelum meminta mereka menyerahkan CSV.
- Jangan mengumpulkan identitas sensitif. Simpan file mentah dengan akses terbatas dan tetapkan masa retensi yang wajar.

## Batas klaim

Analisis ini bersifat eksploratif dan tidak menggantikan review materi, ahli asesmen, reliabilitas tes, atau proses validasi yang lebih luas. Data sintetis untuk menguji kode tidak boleh dilaporkan sebagai hasil peserta. Sampai CSV respons nyata dikumpulkan dan dianalisis, status psikometrik bank tetap **belum diuji melalui pilot peserta**.
