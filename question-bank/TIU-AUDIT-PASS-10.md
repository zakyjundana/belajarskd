# TIU AUDIT — PASS 10
## Editorial redesign: deret angka — 30/30 butir

### Ringkasan
- Target: 30 butir deret angka (3 butir × 10 paket).
- Hasil: seluruh 30 butir didesain ulang pada bank kanonis; ID dipertahankan.
- Konteks dekoratif “kode registrasi batch” dihapus.
- Setiap butir memiliki lima opsi A–E yang unik, satu kunci yang tersedia, dan pembahasan langkah demi langkah.
- Status seluruh butir tetap `perlu_tinjauan_SME`; label difficulty “Sedang” bersifat sementara, bukan hasil kalibrasi.

### Variasi kompetensi
| Pola | Jumlah |
|---|---:|
| Beda bertingkat / beda kedua konstan | 3 |
| Dua barisan berselang-seling | 3 |
| Bilangan segitiga | 3 |
| Operasi bergantian | 3 |
| Bilangan prima berurutan | 3 |
| Bilangan kuadrat | 3 |
| Bilangan kubik | 3 |
| Rekursif dua suku | 3 |
| Perkalian dengan faktor berurutan | 3 |
| Selisih berupa bilangan prima berurutan | 3 |
| **Total** | **30** |

### Daftar butir yang diubah
| ID | Kompetensi | Jawaban |
|---|---|---:|
| SKD26-SET01-TIU-001 | Beda bertingkat | 37 |
| SKD26-SET01-TIU-002 | Dua barisan berselang-seling | 28 |
| SKD26-SET01-TIU-003 | Bilangan segitiga | 22 |
| SKD26-SET02-TIU-001 | Operasi bergantian | 29 |
| SKD26-SET02-TIU-002 | Bilangan prima berurutan | 13 |
| SKD26-SET02-TIU-003 | Bilangan kuadrat | 38 |
| SKD26-SET03-TIU-001 | Bilangan kubik | 216 |
| SKD26-SET03-TIU-002 | Rekursif dua suku | 13 |
| SKD26-SET03-TIU-003 | Perkalian faktor berurutan | 1.440 |
| SKD26-SET04-TIU-001 | Selisih bilangan prima | 33 |
| SKD26-SET04-TIU-002 | Beda bertingkat | 53 |
| SKD26-SET04-TIU-003 | Dua barisan berselang-seling | 33 |
| SKD26-SET05-TIU-001 | Bilangan segitiga | 24 |
| SKD26-SET05-TIU-002 | Operasi bergantian | 40 |
| SKD26-SET05-TIU-003 | Bilangan prima berurutan | 23 |
| SKD26-SET06-TIU-001 | Bilangan kuadrat | 40 |
| SKD26-SET06-TIU-002 | Bilangan kubik | 432 |
| SKD26-SET06-TIU-003 | Rekursif dua suku | 21 |
| SKD26-SET07-TIU-001 | Perkalian faktor berurutan | 2.160 |
| SKD26-SET07-TIU-002 | Selisih bilangan prima | 36 |
| SKD26-SET07-TIU-003 | Beda bertingkat | 69 |
| SKD26-SET08-TIU-001 | Dua barisan berselang-seling | 38 |
| SKD26-SET08-TIU-002 | Bilangan segitiga | 26 |
| SKD26-SET08-TIU-003 | Operasi bergantian | 51 |
| SKD26-SET09-TIU-001 | Bilangan prima berurutan | 37 |
| SKD26-SET09-TIU-002 | Bilangan kuadrat | 42 |
| SKD26-SET09-TIU-003 | Bilangan kubik | 648 |
| SKD26-SET10-TIU-001 | Rekursif dua suku | 29 |
| SKD26-SET10-TIU-002 | Perkalian faktor berurutan | 2.880 |
| SKD26-SET10-TIU-003 | Selisih bilangan prima | 39 |

### Pemeriksaan internal
- [x] Total bank tetap 1.100 butir.
- [x] Total TIU tetap 350 butir.
- [x] Seluruh ID tetap unik.
- [x] Tepat 30 butir nomor 001–003 TIU diperbarui.
- [x] Sepuluh keluarga pola masing-masing digunakan tiga kali.
- [x] Lima opsi unik pada setiap butir.
- [x] Kunci jawaban tersedia pada opsi.
- [x] Pembahasan menyebutkan hasil dan aturan yang digunakan.
- [x] Status review seluruh butir tetap `perlu_tinjauan_SME`.
- [ ] Review independen untuk ambiguitas pola dan kualitas distraktor belum dilakukan.
- [ ] Pipeline CI pada commit Pass 10 perlu dijalankan dan diperiksa.
- [ ] Browser/UI QA dan pilot peserta belum dilakukan.

### Catatan koreksi saat validasi
Validasi awal menemukan tiga kunci pada pola beda bertingkat yang menghitung satu langkah terlalu jauh. Kunci dan pembahasan pada `SKD26-SET01-TIU-001`, `SKD26-SET04-TIU-002`, dan `SKD26-SET07-TIU-003` dikoreksi sebelum laporan ini dibuat. Nilai akhir masing-masing adalah 37, 53, dan 69. Ini dicatat sebagai bukti pentingnya pemeriksaan hitung independen.

### Batas klaim
Pass 10 adalah redesign editorial dan pemeriksaan internal, bukan sertifikasi bahwa setiap pola hanya mungkin ditafsirkan satu cara. Khusus pola bilangan prima, kubik, segitiga, dan rekursif, SME perlu menilai apakah instruksi cukup eksplisit dan tingkat kesulitan sesuai sasaran. Jangan menaikkan status review atau mengklaim kalibrasi psikometrik sebelum review ahli dan pilot peserta.

### Keputusan
Redesign editorial 30/30 butir selesai dan invariant bank terjaga. Lanjutkan audit silang seluruh 30 butir, kemudian Pass 11 (silogisme verbal) dan Pass 12 (figural/UI).
