# Protokol Pemeriksaan Independen Rubrik TKP — Sumber Kanonis v3

**Status: menunggu reviewer eksternal.** Kalibrasi editorial internal tidak boleh disebut pemeriksaan independen.

## Tujuan dan batas klaim

Menilai kewajaran skor 1–5 pada setiap opsi dari 450 soal TKP di sumber kanonis v3, berdasarkan konteks, kompetensi, keselamatan, etika, proporsionalitas, hak warga, dan kewenangan ASN. KepmenPANRB Nomor 674 Tahun 2026 menetapkan kerangka kompetensi dan rentang skor TKP; keputusan tersebut tidak mempublikasikan kunci A–E untuk soal latihan orisinal Belajar SKD. Karena itu, skor pada bank ini adalah rubrik belajar internal, bukan skor resmi BKN/PANRB.

## Cakupan dan sumber

- 450 item TKP dari `data/BelajarSKD_QuestionBank_v3_draft.json`.
- 45 kelompok ID/archetype, masing-masing 10 variasi konteks.
- Blind packet: `question-bank/tkp-independent-review-packet.json`.
- Response template: `question-bank/tkp-independent-review-response-template.csv`.
- Matrix cakupan: `question-bank/tkp-independent-review-matrix.csv`.
- Paket dibuat dari sumber kanonis website; bukan dari bank editorial alternatif `question-bank/batch-02.js`.

## Kualifikasi panel

Minta sedikitnya dua reviewer bekerja secara independen sebelum diskusi bersama. Panel ideal mencakup praktisi/ahli administrasi publik atau manajemen ASN dan ahli asesmen/psikometri. Reviewer mengungkap konflik kepentingan dan memberi kualifikasi secukupnya.

## Proses

1. Reviewer hanya membuka blind packet dan response template. Tidak membuka bank sumber, skor, pembahasan, sidecar kalibrasi atau audit internal.
2. Opsi pada packet diacak secara deterministik. Setiap reviewer memberi skor 1–5 untuk setiap opsi dan menulis alasan berdasarkan perilaku yang dijelaskan.
3. Jangan memaksakan setiap butir harus memiliki satu opsi pada masing-masing skor 1, 2, 3, 4, dan 5. Apabila dua opsi sama-sama kuat/lemah atau satu tingkat skor tidak terwakili secara wajar, catat kondisi itu.
4. Reviewer menilai kejelasan konteks, kelayakan tindakan, risiko, proporsionalitas, legalitas, hak pengguna, keselamatan, dan ambiguitas.
5. Isi rekomendasi accept, revise atau hold; catat opsi terbaik, alasan, komentar, kode reviewer dan kualifikasi.
6. Setelah respons independen dikunci, rekonsiliasi skor berdasarkan teks opsi kanonis, bukan huruf yang ditampilkan pada paket.
7. Bandingkan hasil reviewer, catat perbedaan dan alasan penyelesaian. Gunakan weighted kappa untuk dua reviewer atau Krippendorff's alpha ordinal untuk lebih dari dua reviewer bila desain dan datanya sesuai; laporkan asumsi, sampel dan batas interpretasi.
8. Revisi butir yang ambigu/bermasalah, jalankan ulang tes, dan simpan jejak versi serta keputusan.

## Catatan status wajib

Sampai hasil penilaian independen diterima dan direkam, status harus tetap `independent_review_pending`. Jangan menulis “divalidasi ahli”, “disetujui BKN”, atau “kunci resmi”.


## Pengaman blinding ketika repositori bersifat publik

Repositori Belajar SKD berstatus publik. Karena itu, register perbedaan skor dan sumber kanonis dapat dibaca siapa pun yang membuka repositori; kerahasiaan daftar prioritas tidak dapat dijamin secara teknis hanya dengan memberi label "internal". Untuk menjaga blind review secara prosedural:

1. Kirim kepada reviewer hanya blind packet dan template respons, melalui kanal terpisah. Jangan mengarahkan reviewer ke repositori atau PR.
2. Minta reviewer menyatakan bahwa mereka belum melihat kunci, skor kanonis, skor pembanding, register konflik, atau priority flags sebelum mengunci respons.
3. Simpan waktu penerimaan dan hash/versi packet serta respons yang dikunci.
4. Jika reviewer sudah membuka repositori atau mengetahui skor, tandai penilaian sebagai tidak blind dan jangan masukkan ke perhitungan agreement blind.
5. Setelah dua respons terkunci, baru lakukan rekonsiliasi terhadap register skor internal.

Dengan kondisi repositori publik, klaim yang dapat dibuat adalah "prosedur review buta dengan pengendalian akses reviewer", bukan jaminan bahwa materi internal tersembunyi dari publik.
