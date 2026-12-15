# Pass 20 — Paket SME Review dan Kalibrasi Kesulitan

Tanggal: 15 Desember 2026
Branch: `qa/tiu-audit-pass-01`
PR: #46 (Draft)
Sumber kanonis: `data/BelajarSKD_QuestionBank_v3_draft.json`
SHA sumber saat paket dibuat: `f19cec3b6ad7f95897f409dbf0ee5a4d0951a76c`

## Tujuan dan batasan
Paket ini menyiapkan proses review manusia yang dapat diaudit. Pembuatan template **tidak** mengubah status review maupun label kesulitan pada bank kanonis. Tidak ada soal yang dinyatakan lolos SME atau terkalibrasi hanya berdasarkan pemeriksaan otomatis/model.

## Snapshot
- Total: 1100 soal
- SME pending: 1100
- Queue kalibrasi: 805 soal berlabel Belum dikalibrasi
- Bagian: TWK 300, TIU 350, TKP 450

## A. Protokol SME — wajib untuk setiap soal
Reviewer menilai secara independen sebelum melihat jawaban yang ditandai:
1. **Substansi & cakupan:** sesuai kompetensi/topik, akurat, tidak ambigu, konteks relevan.
2. **Kunci:** selesaikan/analisis soal secara mandiri; pastikan tepat satu jawaban terbaik (TWK/TIU) atau urutan kualitas respons yang dapat dipertanggungjawabkan (TKP).
3. **Pembahasan:** alur penalaran benar, menjelaskan mengapa kunci benar, tidak mengandung klaim/regulasi keliru.
4. **Distraktor A–E:** masuk akal, homogen, tidak tumpang tindih; setiap opsi salah memiliki alasan jelas; tidak ada petunjuk gramatikal/panjang.
5. **Bahasa & aksesibilitas:** jelas, bebas typo, tidak diskriminatif, tidak memerlukan asumsi budaya yang tidak relevan.
6. **Keputusan:** APPROVE / REVISE / REJECT. APPROVE hanya jika seluruh aspek kritis lolos. Catat alasan dan usulan revisi untuk lainnya.

## B. Reviewer coverage
- Minimal satu SME bidang yang relevan untuk setiap soal; idealnya reviewer kedua untuk soal yang berisiko tinggi, kunci disengketakan, atau menyangkut hukum/konstitusi/kebijakan.
- TWK: reviewer substansi kewarganegaraan, Pancasila, konstitusi, sejarah, dan kebijakan terkait.
- TIU: reviewer penalaran/verbal/numerik/figural; hitung ulang secara independen.
- TKP: reviewer psikometri/SDM/asesmen perilaku; validasi konstruk dan rubrik skor 1–5, bukan sekadar preferensi moral.
- Konflik reviewer diselesaikan oleh adjudicator; simpan keputusan dan alasan.

## C. Kalibrasi kesulitan — 805 item
1. Jangan mengubah label hanya dari intuisi penulis. Lakukan expert rating independen (mis. 2 reviewer) dan, bila memungkinkan, pilot dengan peserta yang mewakili target.
2. Catat jumlah peserta valid (N), jumlah benar, proporsi benar (p), indeks diskriminasi, median waktu, dan catatan reviewer.
3. Periksa kualitas butir terlebih dahulu: kunci tunggal, distraktor berfungsi, tidak ada cacat bahasa/konten. Butir cacat tidak boleh diberi label kesulitan final.
4. Sebagai **ambang kerja awal untuk dibahas reviewer, bukan standar resmi**: p >= 0,70 kandidat Mudah; 0,40–0,69 kandidat Sedang; p < 0,40 kandidat Sulit. Evaluasi kembali menurut jenis soal, ukuran sampel, dan daya pembeda; jangan gunakan ambang ini sendirian.
5. Tanpa data pilot, tandai sebagai estimasi ahli/provisional, bukan kalibrasi empiris. Label final hanya setelah reviewer menyetujui alasan dan bukti.
6. Untuk TKP, analisis distribusi skor dan fungsi opsi; proporsi memilih kunci tertinggi tidak otomatis menjadi indeks kesulitan yang valid.

## D. Gate penutupan
- Semua 1.100 baris memiliki keputusan SME, reviewer, tanggal, dan catatan bila REVISE/REJECT.
- Semua 805 item memiliki metode kalibrasi (expert/pilot), bukti, level final, dan persetujuan reviewer.
- Perubahan disalin kembali ke bank kanonis setelah adjudikasi; jalankan ulang validasi struktur dan audit regresi.
- PR #46 tetap Draft sampai gate SME, kalibrasi, browser QA, dan CI terpenuhi.

## Artefak
- `question-bank/SME-REVIEW-MATRIX-PASS-20.csv`: 1.100 baris untuk review.
- `question-bank/DIFFICULTY-CALIBRATION-QUEUE-PASS-20.csv`: 805 item untuk kalibrasi.
