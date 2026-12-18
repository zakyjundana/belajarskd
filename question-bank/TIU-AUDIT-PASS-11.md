# TIU AUDIT — PASS 11
## Redesign 50 soal silogisme verbal

### Tujuan dan cakupan
Pass 11 merombak 50 soal TIU nomor 019–023 pada 10 paket. ID dan kuota tiap paket dipertahankan. Redesign mengganti lima template berulang menjadi sepuluh keluarga inferensi yang lebih beragam.

### Temuan baseline
- 50/50 butir sebelumnya memakai lima struktur yang berulang lintas paket: universal–partikular, eksklusi kategori, modus tollens, partikular berantai, dan universal dengan partikular-negatif.
- Banyak stem memakai konteks pembuka dekoratif; konteks tidak membantu proses inferensi.
- Distraktor sering mengulang kesalahan yang sama: membalik relasi, menggeneralisasi “sebagian” menjadi “semua”, atau menyimpulkan terlalu jauh.

### Implementasi redesign 50/50
| Keluarga inferensi | Jumlah |
|---|---:|
| Universal + partikular (inklusi) | 5 |
| Eksklusi kategori | 5 |
| Implikasi dan modus tollens | 5 |
| Partikular berantai | 5 |
| Universal dan partikular-negatif | 5 |
| Eksklusi berantai | 5 |
| Partikular-negatif dan inklusi | 5 |
| Afirmasi konsekuen — menyadari kesimpulan tidak pasti | 5 |
| Disjungsi eksklusif dengan premis “tepat satu” | 5 |
| Irisan kategori yang tidak dapat dipastikan | 5 |
| **Total** | **50** |

Sepuluh pola disebar merata: masing-masing lima butir. Setiap paket memuat lima bentuk yang berbeda. Konteks dan istilah diganti sesuai domain tiap paket; premis dibuat cukup eksplisit agar inferensi tidak bergantung pada pengetahuan luar.

### Kunci jawaban setelah redesign
Posisi jawaban diseimbangkan agar tidak memberi petunjuk pola kunci: A–E masing-masing muncul 10 kali.

| Paket | Kunci (nomor:opsi) |
|---|---|
| SET01 | 19:A · 20:B · 21:C · 22:D · 23:E |
| SET02 | 19:A · 20:B · 21:C · 22:D · 23:E |
| SET03 | 19:A · 20:B · 21:C · 22:D · 23:E |
| SET04 | 19:A · 20:B · 21:C · 22:D · 23:E |
| SET05 | 19:A · 20:B · 21:C · 22:D · 23:E |
| SET06 | 19:A · 20:B · 21:C · 22:D · 23:E |
| SET07 | 19:A · 20:B · 21:C · 22:D · 23:E |
| SET08 | 19:A · 20:B · 21:C · 22:D · 23:E |
| SET09 | 19:A · 20:B · 21:C · 22:D · 23:E |
| SET10 | 19:A · 20:B · 21:C · 22:D · 23:E |

### Pemeriksaan internal
- [x] 50 ID sasaran diperbarui; ID tidak berubah.
- [x] Total bank tetap 1.100; total TIU tetap 350.
- [x] Seluruh ID unik.
- [x] Setiap butir memiliki lima opsi A–E; teks opsi unik; kunci tersedia.
- [x] Pembahasan menjelaskan relasi premis menuju simpulan atau alasan simpulan tidak dapat dipastikan.
- [x] Distribusi kunci A–E seimbang, masing-masing 10.
- [x] Status seluruh butir tetap `perlu_tinjauan_SME`.
- [x] Difficulty ditetapkan sementara sebagai `Belum dikalibrasi`; bukan klaim bahwa semua butir sama sulit.
- [ ] SME independen belum dilakukan.
- [ ] Browser/UI QA belum dilakukan.
- [ ] Kalibrasi tingkat kesulitan berbasis respons peserta belum dilakukan.

### Catatan kehati-hatian logika
- Pada bentuk kondisional, “jika P maka Q” bersama Q tidak membuktikan P; butir menguji kekeliruan afirmasi konsekuen.
- Pada bentuk disjungsi, premis menyebut “tepat satu” sehingga eksklusivitas dinyatakan, bukan diasumsikan dari kata “atau”.
- Pada bentuk partikular, “sebagian” dipakai sebagai pernyataan keberadaan; tidak boleh dinaikkan menjadi “semua”.
- Pada irisan kategori, keberadaan anggota B∩C tidak membuktikan adanya anggota A∩C meskipun A⊆B.
- Pemeriksaan ini adalah telaah internal bentuk inferensi dan konsistensi kunci, bukan validasi independen ahli atau pengujian psikometrik.

### CI dan perbaikan converter
Run Pass 10 `49526509730` gagal pada satu tes converter karena 10 subkategori deret angka dilaporkan terpisah, sedangkan tes mengharapkan agregat induk 30 butir. Converter disesuaikan agar subkategori deret angka diagregasi pada label induk serta pola kondisional/disjungtif tetap masuk kategori TIU verbal. Run setelah redesign Pass 11 pada commit `3411d041` (workflow #536, run ID `49527238167`) sukses: Node.js 90/90, tes converter Python, audit bank soal, dan audit konsistensi skor TKP seluruhnya lulus. Setelah penyeimbangan posisi kunci pada commit berikutnya, CI harus dijalankan kembali dan statusnya diperiksa sebelum PR dianggap lolos.

### Keputusan
Redesign editorial 50/50 selesai. Pertahankan PR dalam status Draft sampai CI untuk commit terakhir, browser/UI QA, dan SME review diselesaikan. Tidak ada klaim bahwa soal disahkan BKN atau telah dikalibrasi psikometrik.
