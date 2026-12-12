# Permintaan Pemeriksaan Independen — Rubrik TKP Belajar SKD

**Tujuan:** meminta reviewer/panel independen menilai 450 soal TKP yang benar-benar menjadi sumber bank website Belajar SKD v3, mencakup 45 kelompok topik/ID × 10 variasi konteks.

## Status yang perlu diketahui

- Sumber kanonis: `data/BelajarSKD_QuestionBank_v3_draft.json`, versi 3.0.0-draft.
- Paket blind review dan template respons baru dibuat langsung dari 450 soal TKP pada sumber kanonis tersebut. Paket sebelumnya berasal dari bank editorial alternatif dan tidak boleh dipakai untuk menilai bank website.
- Belum ada reviewer independen yang menyelesaikan atau menandatangani penilaian.
- Skor A–E yang digunakan penyusun adalah rubrik editorial internal, bukan kunci skor resmi BKN/PANRB.
- Rujukan kerangka kompetensi: [KepmenPANRB Nomor 674 Tahun 2026](https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf), Lampiran I dan II bagian TKP. Keputusan tersebut menetapkan domain kompetensi dan rentang skor 1–5, bukan skor resmi per opsi untuk soal latihan orisinal ini.

## Ronde 1 — penilaian independen tanpa melihat skor internal

Sebelum penilaian dikunci, reviewer hanya menerima dua berkas:
1. [Paket blind review 450 soal kanonis v3 (JSON)](./tkp-independent-review-packet.json)
2. [Template respons 450 soal kanonis v3 (CSV)](./tkp-independent-review-response-template.csv)

Jangan membuka sumber JSON kanonis, `data/bank.json`, `question-bank/batch-02.js`, sidecar kalibrasi, manifest review, atau audit konflik skor sampai penilaian mandiri dikembalikan. Jangan menyampaikan angka skor lama atau arahan review internal.

Opsi dalam paket diacak secara deterministik per soal. Paket memuat prompt dan teks opsi yang persis sama dengan sumber kanonis, tetapi tidak memuat skor, kunci, pembahasan, tingkat kesulitan atau prioritas internal. Pemetaan kembali dilakukan berdasarkan teks opsi, bukan huruf tampilan.

### Instruksi reviewer

- Beri skor 1–5 untuk setiap opsi dan tulis alasan singkat yang merujuk perilaku pada opsi.
- Nilai setiap soal berdasarkan konteksnya; jangan memaksakan semua skor 1–5 harus muncul tepat satu kali.
- Periksa seluruh 10 variasi dalam setiap kelompok. Kesamaan tema tidak berarti konteks atau dampak tiap tindakan sama.
- Tandai ambiguitas, dua opsi sama-sama kuat, tindakan tidak realistis, risiko bias, keselamatan, privasi, aturan dan kewenangan.
- Isi `preferred_option`, `decision` (accept/revise/hold), komentar dan kualifikasi reviewer pada CSV.
- Ungkap konflik kepentingan sebelum review.

### Fokus penilaian

Efektivitas tindakan, relevansi kompetensi, kewenangan, kepatuhan, etika, keselamatan, hak warga, perlakuan setara, akuntabilitas, dan perbedaan mutu antaropsi yang berdekatan. Reviewer tidak boleh menjadikan urutan opsi atau skor internal sebagai petunjuk.

## Batasan independensi

Repositori bersifat publik; file internal secara teknis dapat diakses melalui penelusuran. Blind review ini prosedural, bukan pembatasan akses teknis. Kirimkan hanya dua berkas blind di atas secara langsung dan minta reviewer tidak mencari sumber lain sebelum menyerahkan hasil.

## Rekonsiliasi setelah ronde 1

Setelah respons reviewer diterima:
1. Cocokkan nilai reviewer ke teks opsi kanonis.
2. Bandingkan skor dan alasan antarreviewer.
3. Tinjau opsi yang memiliki perbedaan skor besar atau keputusan revise/hold.
4. Baru setelah penilaian independen dikunci, buka rubrik dan catatan konflik internal.
5. Catat keputusan, versi, tanggal, kualifikasi reviewer dan alasan setiap revisi.

Jangan mengubah bank Production sebelum penilaian independen direkonsiliasi, seluruh tes lulus, dan keputusan rilis dibuat terpisah.

## Disclaimer

Materi ini adalah latihan orisinal Belajar SKD, bukan soal resmi BKN/PANRB. Skor per opsi merupakan rubrik internal dan belum disahkan pemerintah atau reviewer eksternal.
