# Pass 15 — Perbaikan Pembahasan dan Distraktor A–E

Tanggal: 15 Desember 2026  
Branch: `qa/tiu-audit-pass-01`  
Pull request: #46 (Draft)

## Tujuan
Memperbaiki pembahasan soal TIU agar memuat langkah penyelesaian, alasan kunci benar, evaluasi setiap distraktor A–E, dan pemeriksaan balik bila relevan.

## Cakupan dan hasil
- Bank TIU diperiksa secara inventaris: **350 soal**.
- Perbaikan substantif pada pass ini: **4 soal Numerik – Persentase** yang ditandai memiliki pembahasan terlalu singkat pada Pass 14.
- Empat pembahasan kini memuat rumus/operasi, hasil, alasan kunci, alasan setiap opsi salah, serta verifikasi balik.
- Opsi, kunci jawaban, ID, topik, dan metadata soal tidak diubah.
- Status seluruh soal tetap `perlu_tinjauan_SME`.

## Butir yang diperbaiki
| ID | Kunci | Fokus pembahasan |
|---|---:|---|
| SKD26-SET02-TIU-006 | B | 25% dari 320 = 80; evaluasi A–E dan cek balik |
| SKD26-SET04-TIU-008 | E | 35% dari 400 = 140; uraian 30% + 5% dan evaluasi A–E |
| SKD26-SET06-TIU-006 | E | 25% dari 388 = 97; evaluasi A–E dan perkalian balik |
| SKD26-SET10-TIU-006 | B | 25% dari 456 = 114; evaluasi A–E dan perkalian balik |

## Batasan audit
Pass ini bukan validasi SME atas keseluruhan 350 soal. Audit menyeluruh atas kualitas alasan tiap distraktor untuk seluruh TIU masih menjadi pekerjaan lanjutan; empat butir di atas adalah perbaikan langsung dari temuan Pass 14. Penjelasan yang lebih panjang tidak otomatis berarti substansinya telah disetujui. Semua soal tetap menunggu review SME.

## Validasi setelah perubahan
- Jumlah soal TIU: 350.
- ID unik: PASS.
- Empat target ditemukan dan tersimpan: PASS.
- Seluruh target memiliki lima opsi A–E: PASS.
- Kunci target tetap cocok dengan opsi: PASS.
- Status SME seluruh TIU: tetap perlu_tinjauan_SME.

## Next step
Pass 16: audit ulang numerik perbandingan, kecepatan kerja, dan interpretasi data; cek ketepatan perhitungan, kecukupan informasi, kualitas distraktor, serta pembahasan per opsi.
