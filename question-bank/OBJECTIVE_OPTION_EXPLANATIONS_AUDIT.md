# Audit penjelasan opsi A–E — Batch 02

**Tanggal:** 12 Desember 2026  
**Cakupan:** 650 soal objektif Batch 02 (300 TWK, 350 TIU).  
**Status pekerjaan:** first-pass editorial explanations added; human subject-matter review remains required.

## Hasil cakupan

- Lima soal TWK sudah memiliki penjelasan opsi A–E dari sidecar editorial sebelumnya.
- 645 soal yang sebelumnya belum lengkap kini memperoleh lima penjelasan opsi A–E: 295 TWK dan 350 TIU.
- Total penjelasan yang ditambahkan pada pass ini: 3.225.
- Penjelasan diterapkan berdasarkan ID soal dan teks opsi aslinya.
- Stem, opsi, kunci jawaban, dan pembahasan utama tidak diubah.
- Sidecar dimuat setelah `batch-02-editorial-explanations.js` dan sebelum logika aplikasi.

## Metode penulisan

Penjelasan jawaban benar menghubungkan opsi dengan kaidah/pembahasan soal. Penjelasan distraktor menggunakan karakter opsi dan domain kompetensi; pada TIU, alasan merujuk pola, operasi hitung, hubungan premis, urutan, atau transformasi yang dinyatakan dalam pembahasan.

## Batasan dan status

Ini merupakan **first-pass editorial draft**, bukan hasil pemeriksaan independen. Penjelasan yang terbentuk dari pola redaksional masih harus diperiksa manusia, terutama:
- kecermatan setiap alasan terhadap konteks skenario spesifik;
- apakah distraktor benar-benar salah dan tidak memiliki interpretasi alternatif;
- kebenaran langkah numerik, silogisme, urutan analitis, dan transformasi figural;
- ketepatan klaim TWK bila menyentuh hak konstitusional, peraturan, atau fakta sejarah.

Jangan menyebut penjelasan ini telah disahkan BKN/PANRB atau telah divalidasi ahli. Bank tetap berstatus `review_required`.

## Validasi otomatis yang ditambahkan

Tes memeriksa 650 soal objektif, cakupan A–E, jumlah 645 × 5 penjelasan baru, panjang minimum penjelasan, dan tidak berubahnya stem, opsi, kunci, maupun pembahasan utama. Tes ini mengukur integritas data dan kelengkapan field, bukan ketepatan substantif seluruh penjelasan.


## Pass lanjutan — kekhususan distraktor TWK

Setelah pass pertama, audit teks menemukan 595 penjelasan TWK masih memakai kalimat fallback yang terlalu generik walaupun telah menyebut teks opsi. Kelima ratus sembilan puluh lima catatan itu kemudian diganti dengan alasan konseptual yang lebih spesifik berdasarkan opsi dan kompetensi, termasuk keseimbangan hak/kewajiban, pembagian kewenangan, anti-diskriminasi, konflik kepentingan/gratifikasi, akuntabilitas, bahasa resmi, partisipasi publik, kebebasan berpendapat, wawasan nusantara, akses layanan, pembatasan hak, keterbukaan informasi, lingkungan, kebijakan berbasis bukti, serta netralitas ASN.

Tes regresi kini menolak placeholder generik tersebut. Perubahan ini meningkatkan kekhususan editorial, namun tetap belum menggantikan review manusia atas seluruh opsi, konteks skenario, dan dasar hukum.


## Pass lanjutan — kekhususan penjelasan TIU

Seluruh 350 soal TIU kini memiliki penjelasan benar/salah yang dirangkai menurut tipe penalarannya. Penjelasan distraktor diperinci untuk deret, perhitungan persentase, perbandingan, laju kerja, silogisme, analitis, penalaran induktif, analogi arah, serial simbol, dan matriks. Pemeriksaan contoh khusus memperbaiki pembedaan kesalahan silogisme (kontradiksi terhadap premis, pembalikan arah relasi, dan generalisasi kuantor) serta menghindari duplikasi satuan pada soal laju kerja. Tes regresi ditambahkan untuk melindungi contoh-contoh tersebut.

Ini memperbaiki kejelasan editorial, tetapi belum menggantikan pengecekan manual setiap soal dan semua distraktor oleh reviewer TIU independen. Untuk pola figural dan soal dengan beberapa kemungkinan aturan, reviewer tetap perlu memeriksa apakah satu aturan yang dimaksud memang cukup tegas dari stimulus.


## Batas cakupan runtime website — temuan 12 Desember 2026

**Penting:** cakupan 650 soal dan 3.225 catatan A–E di atas mengacu pada bank editorial alternatif **question-bank/batch-02.js**. Itu bukan bukti bahwa penjelasan yang sama sudah terpasang pada sumber kanonis website.

Website mengonversi **data/BelajarSKD_QuestionBank_v3_draft.json** menjadi **data/bank.json** melalui **tools/convert_bank.py**. Dua bank menggunakan banyak ID yang sama, tetapi isi tidak identik. Perbandingan berdasarkan ID menemukan hanya **141/1.100 stem** dan **195/1.100 kumpulan teks opsi** yang sama persis. Oleh karena itu, penjelasan hanya dipindahkan saat ID, stem, dan seluruh opsi cocok persis.

Setelah seluruh sidecar editorial Batch 02 dimuat dan aturan transfer aplikasi diterapkan terhadap bank ringkas aktif:
- Bank ringkas website memiliki 580 soal objektif (300 TWK + 280 TIU) dan 450 TKP.
- **300/580** soal objektif memuat penjelasan A–E langsung dari sumber kanonis v3 (seluruh TWK Set 01–10).
- **93/580** soal lain menerima catatan dari bank alternatif melalui exact-match import.
- Total runtime saat ini **393/580**; masih **187/580** soal tanpa penjelasan A–E yang tampil, seluruhnya TIU.
- Pembahasan utama per soal tidak sama dengan lima alasan per opsi. Sumber kanonis v3 masih memerlukan penulisan/kurasi pada 187 TIU yang dimuat ke bank ringkas, serta audit terpisah untuk 70 TIU generator.

Temuan ini memperjelas cakupan dokumen: klaim 645 × 5 merupakan cakupan sidecar bank alternatif, bukan cakupan runtime website. Contoh mismatch: ID SKD26-SET01-TWK-024 di sumber kanonis menguji anti-radikalisme/penolakan kekerasan, sedangkan ID yang sama di bank alternatif menguji kesiapsiagaan bencana. Transfer berbasis ID tanpa pemeriksaan isi akan menempelkan penjelasan yang keliru; aturan exact-match aplikasi mencegah sebagian besar transfer tersebut.

**Release blocker:** tulis atau kurasi penjelasan A–E yang spesifik untuk sumber kanonis v3 dan jalur generator TIU secara terpisah. Jangan mengklaim 580 soal objektif website telah lengkap sebelum audit runtime menunjukkan 100% dan pemeriksaan manusia menyatakan alasan setiap opsi tepat. Status editorial tetap draft dan bukan validasi BKN/PANRB.


## Sinkronisasi penjelasan pada sumber kanonis — 12 Desember 2026

Pass sebelumnya melengkapi penjelasan A–E pada bank editorial alternatif. Pass lanjutan kemudian menyimpan catatan yang benar-benar relevan ke sumber kanonis website:
- Seluruh 300 TWK sudah memiliki lima alasan A–E langsung pada sumber v3.
- Sebanyak 93 TIU yang sudah memiliki exact-match notes telah dipindahkan ke sumber kanonis setelah pemeriksaan ID, stem, dan semua opsi.
- Sebanyak 187 TIU lainnya yang masuk bank ringkas telah memperoleh alasan per opsi yang ditulis berdasarkan rumus, premis, atau kondisi analitis soal.
- Total yang sekarang tersedia pada sumber v3 dan data/bank.json adalah **580/580 soal objektif aktif**, dengan 2.900 catatan A–E.

70 soal deret/figural tidak dihitung dalam 580 karena aplikasi memproses kategori tersebut melalui generator tersendiri. Generator memiliki logika penjelasan pada output dinamis; kesesuaian seluruh pola, opsi salah, dan pembahasan aktual tetap harus dibuktikan melalui tes/e2e tersendiri.

Penjelasan 187 TIU yang baru ditambahkan merupakan draft editorial berbasis analisis item. Kebenaran setiap opsi belum mendapat persetujuan reviewer TIU independen. Kelengkapan tidak sama dengan validasi substansi.
