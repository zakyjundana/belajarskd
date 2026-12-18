# Pass 21A — TWK Multi-Perspective Pre-SME Audit

Tanggal: 15 Desember 2026
Branch: `qa/tiu-audit-pass-01`
PR: #46 (Draft)
Bank snapshot SHA: `f19cec3b6ad7f95897f409dbf0ee5a4d0951a76c`

## Cakupan
Audit awal seluruh 300 soal TWK dari 10 paket. Ini adalah **pre-SME triage** berbantuan pemeriksaan terstruktur, bukan persetujuan ahli manusia dan bukan verifikasi hukum final.

## Hasil inventaris dan pemeriksaan
- Jumlah soal TWK: 300
- Seluruh status masih `perlu_tinjauan_SME`.
- Soal dengan pembahasan di bawah 80 karakter: 82. Ini indikator pembahasan terlalu ringkas untuk diperiksa lebih lanjut, bukan otomatis salah.
- Soal/pembahasan yang menyebut dasar hukum/konstitusi: 100. Semua perlu pemeriksaan nomor pasal, ayat, status perubahan, dan penerapan konteks.
- Butir yang memiliki jejak `v2_audit_status=REVISE`: 30; perlu dipastikan revisi v3 benar-benar menutup temuan sebelumnya.
- Duplikasi redaksi stem identik: 7 kelompok.
- Sitasi pasal yang belum menyebut instrumen hukum secara eksplisit dalam pembahasan: 25 kandidat; perlu klarifikasi sumber rujukan.

## Temuan prioritas
1. **Kualitas pembahasan:** 82 butir memiliki pembahasan sangat singkat (di bawah 80 karakter). Prioritas tertinggi adalah pembahasan yang hanya menyebut nomor pasal atau mengulang inti jawaban tanpa menjelaskan alasan opsi lain.
2. **Akurasi dasar hukum:** 100 butir memakai rujukan hukum/konstitusi. Rujukan harus diperiksa terhadap teks resmi yang berlaku, termasuk perubahan undang-undang dan pasal yang tepat.
3. **Jejak revisi:** 30 butir pernah ditandai REVISE pada audit v2. Pastikan perubahan v3 substantif, bukan hanya perubahan redaksi.
4. **Kunci dan opsi:** distribusi kunci dan struktur opsi lolos pemeriksaan format sebelumnya; hal ini tidak membuktikan kebenaran substansi atau keunikan jawaban terbaik.

## Hasil pemeriksaan multi-perspektif awal
- Perspektif substansi TWK: cek kesesuaian konsep Pancasila, konstitusi, nasionalisme, integritas, bela negara, dan bahasa.
- Perspektif legal: seluruh kutipan pasal/UU perlu verifikasi terhadap sumber resmi; temuan sitasi di atas adalah antrean verifikasi, bukan pernyataan bahwa kutipan salah.
- Perspektif pedagogis: pembahasan singkat dan butir hafalan satu-baris perlu diprioritaskan untuk pengayaan alasan dan konteks.
- Perspektif editorial: periksa ambiguitas, absolutisme opsi, petunjuk jawaban, serta homogenitas opsi A–E.

## Keputusan Pass 21A
**Status: IN PROGRESS — PRE-SME TRIAGE.** Tidak ada soal yang dinaikkan menjadi APPROVED. Tidak ada perubahan pada bank kanonis. Butir berisiko harus diperiksa dan direvisi sebelum meminta pengesahan SME.

## Lampiran
Lihat `TWK-PRE-SME-TRIAGE-PASS-21A.csv` untuk daftar 300 soal dan indikator awal per butir.


## Temuan tambahan — pengulangan pola stem
Ditemukan 7 kelompok stem identik lintas paket pada subtopik bahasa/ejaan. Ini belum tentu duplikasi soal penuh karena opsi dapat berbeda, tetapi menunjukkan variasi konstruksi soal perlu ditingkatkan:
- "Kelompok kata berikut yang seluruhnya baku adalah ...": 3 butir.
- "Semua kata dalam kelompok berikut sudah ditulis dalam bentuk baku, yaitu ...": 4 butir.
- "Penulisan huruf kapital yang tepat terdapat pada kalimat ...": 6 butir.
- "Penggunaan tanda koma yang tepat terdapat pada kalimat ...": 3 butir.
- "Penulisan kata yang tepat terdapat pada kalimat ...": 2 butir.
- "Kalimat berikut yang efektif adalah ...": 8 butir.
- "Deretan kata yang seluruhnya sesuai KBBI adalah ...": 3 butir.

Tindak lanjut: cek apakah opsi dan kompetensi yang diuji benar-benar berbeda. Jika hanya mengganti kata/kalimat pada pola identik, lakukan redesign untuk memperkaya variasi konteks dan mengurangi efek hafalan pola.
