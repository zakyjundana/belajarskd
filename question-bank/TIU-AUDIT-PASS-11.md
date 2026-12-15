# TIU AUDIT — PASS 11
## Redesign 50 soal silogisme verbal

### Tujuan dan cakupan
Pass 11 merombak 50 soal TIU nomor 019–023 pada 10 paket. ID dan kuota tiap paket dipertahankan. Redesign mengganti pola berulang yang sebelumnya didominasi lima bentuk inferensi dengan sepuluh keluarga penalaran.

### Temuan baseline
- 50/50 butir memakai topik "Verbal – Silogisme".
- Lima template berulang di seluruh 10 paket: universal–partikular; eksklusi kategori; modus tollens; rantai partikular; dan inferensi dari negasi.
- Konteks pembuka sering dekoratif dan tidak menambah informasi untuk menyelesaikan logika.
- Distraktor banyak mengulang kesalahan yang sama (membalik relasi, memperluas "sebagian" menjadi "semua", dan menegasikan terlalu jauh).

### Implementasi redesign 50/50
Sepuluh keluarga baru, masing-masing 5 butir:
1. Silogisme kategoris universal–partikular.
2. Silogisme kategoris dengan eksklusi.
3. Negasi partikular: semua A adalah B; sebagian C bukan B.
4. Rantai partikular: sebagian A adalah B; semua B adalah C.
5. Kondisional modus tollens.
6. Penalaran disjungtif dengan premis "tepat satu".
7. Konversi terbatas dari konstruksi "hanya A yang termasuk B" (B → A).
8. Irisan dan eksklusi kategori.
9. Rantai tiga premis universal dengan keberadaan partikular.
10. Partikular negatif dengan kelas induk.

Distribusi seimbang: 5 butir per keluarga (10 keluarga × 5 = 50). Tiap paket memuat lima bentuk yang berbeda; rotasi pola mencegah satu paket hanya berisi satu jenis silogisme.

### Kunci jawaban setelah redesign
| Paket | Kunci (nomor:opsi) |
|---|---|
| SET01 | 19:D · 20:A · 21:C · 22:E · 23:B |
| SET02 | 19:B · 20:D · 21:A · 22:C · 23:E |
| SET03 | 19:E · 20:B · 21:D · 22:A · 23:C |
| SET04 | 19:C · 20:E · 21:B · 22:D · 23:A |
| SET05 | 19:A · 20:C · 21:E · 22:B · 23:D |
| SET06 | 19:D · 20:A · 21:C · 22:E · 23:B |
| SET07 | 19:B · 20:D · 21:A · 22:C · 23:E |
| SET08 | 19:E · 20:B · 21:D · 22:A · 23:C |
| SET09 | 19:C · 20:E · 21:B · 22:D · 23:A |
| SET10 | 19:A · 20:C · 21:E · 22:B · 23:D |

### Pemeriksaan internal
- [x] 50 ID sasaran ditemukan dan diperbarui; ID tidak berubah.
- [x] Total bank tetap 1.100; total TIU tetap 350.
- [x] Seluruh ID unik.
- [x] Setiap butir memiliki lima opsi A–E, teks opsi unik, dan kunci yang tersedia.
- [x] Pembahasan menjelaskan relasi premis menuju kesimpulan.
- [x] Status seluruh butir tetap `perlu_tinjauan_SME`.
- [x] Sepuluh keluarga pola tersebar 5 butir per keluarga.
- [ ] SME independen belum dilakukan.
- [ ] Browser/UI QA belum dilakukan.
- [ ] Tingkat kesulitan belum dikalibrasi dengan data respons peserta.

### Catatan kehati-hatian
Pemeriksaan internal memeriksa bentuk inferensi dan konsistensi kunci terhadap premis tertulis. Ini bukan bukti validasi psikometrik atau persetujuan ahli. Khusus bentuk "tepat satu dari dua kondisi", asumsi eksklusif dinyatakan eksplisit dalam premis agar tidak dibaca sebagai disjungsi inklusif.

### CI dan perbaikan converter
Run Pass 10 `49526509730` gagal pada satu tes converter, bukan karena konten soal tidak valid: converter melaporkan 10 subkategori deret angka secara terpisah, sementara tes mengharapkan agregat induk "TIU: Numerik – Deret angka: 30". Pass 11 menyesuaikan ringkasan converter agar varian generator deret angka tetap diagregasi pada label induk, dan memetakan modus kondisional serta disjungtif ke kategori TIU verbal. Perbaikan terverifikasi pada GitHub Actions run #535: Node.js 90/90 lulus, tes converter Python lulus, audit bank soal structural errors 0, dan audit TKP lulus. Run: https://github.com/zakyjundana/belajarskd/actions/runs/49527180730.

### Keputusan
Pass 11 selesai sebagai redesign editorial dan pemeriksaan internal. Pertahankan PR dalam status Draft sampai CI terbaru, browser/UI QA, dan SME review diselesaikan. Tidak ada klaim bahwa soal telah disahkan BKN atau dikalibrasi psikometrik.
