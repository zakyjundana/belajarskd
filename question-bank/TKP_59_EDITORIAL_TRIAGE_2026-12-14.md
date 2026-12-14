# Triage Editorial — 59 Konflik Skor TKP Set 01

**Tanggal:** 14 Desember 2026  
**Status:** pemeriksaan awal internal; bukan review independen dan bukan putusan skor final.  
**Sumber:** canonical v3 dan `TKP_59_SCORE_CONFLICT_FIRST_PASS_REVIEW_2026-12-14.md`.

## Temuan terverifikasi

- 59 konflik skor ditemukan pada 171 teks opsi yang cocok persis.
- Konflik tersebar pada 30 dari 45 item TKP Set 01.
- Skor kanonis lebih tinggi daripada pembanding pada 35 baris; lebih rendah pada 24.
- Delta kanonis − pembanding: +1 = 24; +2 = 9; +3 = 2; −1 = 23; −2 = 1.
- Lima konflik prioritas tinggi dan tujuh konflik prioritas menengah; 47 sisanya berbeda satu poin.
- Skor pembanding berasal dari bank alternatif dan **bukan acuan resmi atau kunci yang benar**. Tidak ada skor diubah dalam triage ini.

## Lima prioritas tinggi — tahan untuk keputusan bersama

| ID / opsi | Kanonis vs pembanding | Pembacaan konteks | Status |
|---|---:|---|---|
| SET01-TKP-012 C | 4 vs 1 | Tugas baru di layanan kesehatan harus dikerjakan dengan tenggat. "Mengerjakan dengan cara sendiri tanpa memeriksa standar" berisiko menimbulkan kesalahan; alasan lama menyebut tanggung jawab tetapi tidak memberi bobot cukup pada standar kerja. | Hold; skor 4 patut diuji ulang. |
| SET01-TKP-025 C | 4 vs 1 | Stem menyebut risiko kesalahan data secara eksplisit. Penerapan penuh hanya karena manfaat kecepatan terlihat tidak disertai uji, kontrol, atau pemulihan. Alasan lama sudah menyebut kekurangan ini, sehingga bobot 4 tidak selaras dengan uraian. | Hold; skor 4 patut diuji ulang. |
| SET01-TKP-028 C | 4 vs 2 | Program bencana ditolak karena kebutuhan warga belum dipahami. Persetujuan pimpinan tidak dengan sendirinya membenarkan pemaksaan sebelum dialog dengan kelompok terdampak. | Hold; telaah bobot dan kemungkinan kebutuhan revisi stem. |
| SET01-TKP-039 D | 4 vs 2 | Dua basis data memberi angka penerima manfaat berbeda. Memakai data yang paling baru tanpa memeriksa definisi, periode, dan sumber belum menyelesaikan perbedaan yang diketahui. | Hold; alasan "heuristik wajar" perlu diuji terhadap kewajiban akurasi data. |
| SET01-TKP-043 B | 4 vs 2 | Skenario secara eksplisit menyebut program berisiko berhenti setelah pendanaan berakhir. Menghabiskan anggaran untuk ekspansi tanpa rencana lanjut berpotensi memperbesar risiko keberlanjutan. | Hold; skor 4 dan redaksi opsi perlu ditelaah. |

## Tujuh prioritas menengah — periksa ambang skor

| ID / opsi | Kanonis vs pembanding | Isu yang perlu diuji | Status |
|---|---:|---|---|
| SET01-TKP-006 B | 3 vs 1 | Mengakhiri percakapan dan meminta warga membaca pengumuman sendiri merupakan respons tanpa penyelesaian. Apakah ini lebih dekat ke skor 1–2 daripada 3? | Hold |
| SET01-TKP-011 E | 3 vs 1 | Membiarkan proses berulang karena "sudah lama digunakan" menunjukkan pasivitas; skor 3 mungkin terlalu lunak untuk kompetensi inisiatif. | Hold |
| SET01-TKP-013 B | 1 vs 3 | Mengalihkan pemohon yang bingung ke loket lain tanpa penjelasan sangat buruk, tetapi apakah cukup untuk skor terendah, atau skor 2? Pembanding 3 juga tampak terlalu tinggi. | Hold |
| SET01-TKP-019 C | 3 vs 1 | Mengambil semua pekerjaan sendiri tanpa koordinasi menunjukkan tanggung jawab tetapi berisiko menciptakan bottleneck dan melewatkan tenggat. Skor 2 mungkin perlu dipertimbangkan. | Hold |
| SET01-TKP-023 A | 3 vs 1 | Mengambil semua keputusan tanpa mendengar informasi lapangan memberi arah tetapi mengabaikan informasi operasional. Skor 3 mungkin terlalu tinggi/rendah bergantung tingkat urgensi dalam skenario. | Hold; stem mungkin perlu memperjelas konteks |
| SET01-TKP-026 E | 3 vs 1 | Membagi waktu sama rata saat tenggat berdekatan tidak mempertimbangkan urgensi dan dampak. Perlu dibedakan dari respons yang sepenuhnya tidak bertindak. | Hold |
| SET01-TKP-033 A | 3 vs 1 | Memaksakan kebutuhan unit sendiri karena target lebih tinggi bersifat posisional dan tidak kolaboratif; skor 3 mungkin terlalu tinggi jika mengorbankan unit lain. | Hold |

## 47 perbedaan satu poin

Simpan untuk blind review reguler. Selisih satu poin tidak otomatis menunjukkan kesalahan. Reviewer perlu menilai tindakan pada konteks, tingkat risiko, hak warga, kewenangan, proporsionalitas, dampak pada tim, dan apakah opsi masih dapat diperbaiki.

## Keputusan dan larangan perubahan otomatis

1. Jangan mengganti skor kanonis dengan skor alternatif.
2. Dua reviewer harus menilai 450 item secara mandiri sebelum register konflik dibuka untuk rekonsiliasi.
3. Setelah respons dikunci, bahas 12 opsi di atas lebih dahulu; catat alasan, keputusan, dan apakah stem/opsi perlu diubah.
4. Untuk setiap perubahan skor, perbarui lima alasan A–E sekaligus, canonical v3, runtime bank, audit log, dan regression test.
5. Jika skenario ambigu atau dua opsi sama-sama dapat dipertahankan, revisi stem/opsi atau tahan item daripada memaksakan urutan 1–5.

## Batas klaim review

Ini adalah triage editorial berbantuan model berdasarkan konteks dan alasan yang ada. Ini bukan penilaian SME, bukan review independen, dan tidak membuktikan skor yang benar. Seluruh bobot TKP adalah rubrik editorial latihan Belajar SKD; KepmenPANRB No. 674 Tahun 2026 menetapkan domain kompetensi dan rentang skor TKP, bukan kunci A–E untuk soal orisinal ini.
