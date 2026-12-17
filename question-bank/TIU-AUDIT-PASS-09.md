# TIU AUDIT — PASS 09
## Deret angka: pola repetisi dan redesign specification

### Tujuan dan batas
Pass 09 menelaah 30 butir deret angka (10 paket × 3 butir) pada bank kanonis di branch `qa/tiu-audit-pass-01`. Pemeriksaan ini menginventarisasi pola yang benar-benar dipakai dan menetapkan kriteria redesign. Pass ini tidak mengubah stem, opsi, kunci, atau pembahasan; tidak merupakan persetujuan SME atau kalibrasi psikometrik.

### Hasil inventaris 30/30
| Pola | Jumlah | ID per paket |
|---|---:|---|
| Beda tetap (barisan aritmetika) | 10 | SET01–SET10-TIU-001 |
| Rasio tetap (barisan geometri) | 10 | SET01–SET10-TIU-002 |
| Dua beda berselang-seling | 10 | SET01–SET10-TIU-003 |

Seluruh 30 butir memakai pembuka konteks yang sama, yaitu “urutan kode registrasi batch”, yang tidak memberi informasi matematis dan dapat dihapus pada redesign.

### Bukti pola
- **001:** seluruh 10 butir menggunakan beda tetap. Contoh SET01: 5, 9, 13, 17, 21 (beda +4); SET10: 14, 21, 28, 35, 42 (beda +7).
- **002:** seluruh 10 butir menggunakan perkalian tetap. Contoh SET01: 4, 8, 16, 32, 64 (×2); SET10: 3, 9, 27, 81, 243 (×3).
- **003:** seluruh 10 butir menggunakan dua beda yang berulang. Contoh SET01: 6, 9, 15, 18, 24 ( +3, +6, +3, +6 ); SET10: 15, 18, 24, 27, 33 ( +3, +6, +3, +6 ).

### Penilaian editorial
1. Cakupan pola terlalu sempit: tidak ada pola beda bertingkat, interleaving dua barisan, bilangan figuratif, pola prima, atau operasi campuran yang dibuktikan oleh lebih dari satu transisi.
2. Kesulitan antar-paket tidak terdiferensiasi secara bermakna; perubahan angka/konstanta bukan variasi kompetensi.
3. Konteks “kode registrasi batch” bersifat dekoratif dan tidak relevan dengan proses penalaran.
4. Penjelasan benar untuk aturan yang dimaksud, tetapi hanya menyebut aturan dan operasi akhir; tidak menguji alternatif pola atau menunjukkan mengapa aturan tersebut paling konsisten.
5. Distraktor umumnya berupa angka acak di sekitar hasil. Perlu distraktor diagnostik yang mewakili kesalahan meneruskan beda, salah rasio, atau membaca posisi suku.

### Spesifikasi redesign — Pass 10
Redesign seluruh 30 butir dengan tetap mempertahankan ID dan kuota 3 butir per paket. Gunakan variasi kompetensi yang nyata, bukan sekadar mengganti angka:
- Beda bertingkat / beda kedua yang konsisten.
- Dua barisan berselang-seling dengan aturan masing-masing yang dinyatakan melalui cukup banyak suku.
- Pola bilangan figuratif (mis. segitiga/persegi) dengan pemetaan suku yang eksplisit.
- Operasi bergantian atau siklus operasi yang terverifikasi.
- Pola berbasis bilangan prima atau komposit hanya bila aturan tunggal jelas dan semua suku mendukungnya.
- Pola rekursif sederhana dengan dua suku sebelumnya bila tidak membuka aturan alternatif yang menghasilkan opsi berbeda.

### Kriteria penerimaan per butir
- Sedikitnya lima suku stimulus; aturan yang dimaksud didukung oleh beberapa transisi, bukan satu kebetulan.
- Satu jawaban terbaik; tidak ada aturan alternatif sederhana yang menghasilkan opsi lain.
- Opsi A–E unik, satu opsi benar, dan distraktor merepresentasikan miskonsepsi yang masuk akal.
- Pembahasan menjabarkan pola secara bertahap dan memeriksa suku berikutnya.
- Angka tidak menghasilkan ambiguitas pembulatan atau domain yang tidak dinyatakan.
- Metadata difficulty tidak dinaikkan hanya karena angka lebih besar; tetap perlu penilaian SME dan data pilot.
- ID stabil, jumlah bank 1.100 dan jumlah TIU 350 tidak berubah.

### Status gate
- [x] Inventaris 30/30 butir.
- [x] Pola dominan dan repetisi lintas paket didokumentasikan.
- [x] Spesifikasi redesign dan kriteria penerimaan ditetapkan.
- [ ] Redesign isi 30 butir belum diterapkan pada Pass 09.
- [ ] Validasi converter/schema dan tes regresi setelah redesign belum dijalankan.
- [ ] Browser/UI QA figural belum dilakukan.
- [ ] SME review independen belum dilakukan.
- [ ] Pilot peserta dan kalibrasi psikometrik belum dilakukan.

### Keputusan
Pass 09 selesai sebagai audit pola dan spesifikasi. Lanjutkan Pass 10 untuk redesign 30 butir deret angka. PR tidak boleh dinyatakan siap rilis hanya berdasarkan audit pola; status `perlu_tinjauan_SME` harus dipertahankan.
