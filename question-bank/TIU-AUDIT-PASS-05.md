# TIU Audit Pass 05 — Deret Angka & Figural

**Branch:** `qa/tiu-audit-pass-01`  
**Canonical source:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Scope:** 70 TIU items (30 deret angka; 40 figural)  
**Status:** Automated logic and editorial audit; SME and visual QA remain mandatory.

## 1. Ringkasan hasil

| Area | Butir | Hasil |
|---|---:|---|
| Deret angka | 30 | 30 kunci dan penjelasan sesuai pola yang dinyatakan |
| Rotasi arah | 10 | 9 konsisten; 1 ketidaksesuaian istilah arah pada penjelasan |
| Pertambahan jumlah | 10 | 10 kunci dan penjelasan sesuai |
| Pola posisi | 10 | 10 kunci dan penjelasan sesuai |
| Matriks simbol | 10 | 10 kunci dan penjelasan sesuai |
| **Total** | **70** | **1 temuan editorial pada penjelasan rotasi** |

## 2. Deret angka — 30 butir

Seluruh 30 deret dihitung ulang berdasarkan pola eksplisit pada penjelasan:
- 10 pola aritmetika dengan beda tetap.
- 10 pola geometri dengan pengali tetap.
- 10 pola selisih berselang-seling.

Semua nilai berikutnya sesuai dengan kunci dan hasil perhitungan penjelasan. Tidak ditemukan jawaban kunci yang salah.

**Catatan editorial:** tipe pola berulang secara sistematis di seluruh paket. Variasi masih terbatas pada beda tetap, rasio tetap, dan dua selisih yang berselang-seling. Perlu ditambah pola kuadrat/selisih bertingkat, operasi campuran, bilangan prima, atau pola berselang lebih kompleks—dengan aturan yang cukup kuat agar tidak membuka banyak kemungkinan jawaban.

## 3. Figural — 40 butir

### 3.1 Rotasi arah — 10 butir

Sembilan butir konsisten antara urutan simbol, kunci, dan penjelasan. Satu temuan:
- **SKD26-SET10-TIU-032:** urutan `←, ↙, ↓, ↘` bergerak searah jarum jam pada delapan arah mata angin; jawaban berikutnya `→` benar. Namun penjelasan menyebut “berlawanan arah jarum jam”. Ubah istilah penjelasan menjadi **“searah jarum jam”**. Ini kesalahan penjelasan, bukan kesalahan kunci.

### 3.2 Pertambahan jumlah — 10 butir

Seluruh butir mengikuti dua aturan yang konsisten: bentuk bergantian dan jumlah simbol bertambah satu. Kunci menunjukkan bentuk yang tepat dengan jumlah enam. Tidak ditemukan kontradiksi.

**Catatan editorial:** semua butir menggunakan template identik dan hanya mengganti pasangan simbol. Perlu variasi pola jumlah dan perubahan bentuk agar tidak sekadar menghitung jumlah.

### 3.3 Pola posisi — 10 butir

Seluruh butir menunjukkan satu simbol khusus yang berpindah satu posisi ke kanan dalam empat posisi, lalu kembali ke awal. Kunci dan penjelasan sesuai.

**Catatan editorial:** kesepuluh butir pada dasarnya menguji satu siklus identik. Tambahkan variasi gerak ke kiri, lompatan posisi, perubahan arah, atau dua objek bergerak dengan aturan berbeda.

### 3.4 Matriks simbol — 10 butir

Seluruh matriks membentuk pola siklik 3×3: setiap baris dan kolom memuat tiga simbol berbeda masing-masing satu kali. Semua kunci dan penjelasan sesuai.

**Catatan editorial:** struktur matriks dan aturan pengisian sangat seragam. Perlu variasi transformasi baris/kolom, rotasi, refleksi, penambahan/pengurangan elemen, dan relasi antar-sel.

## 4. Batasan penting validasi figural

Figural pada file sumber direpresentasikan sebagai karakter Unicode dalam teks. Audit ini memeriksa konsistensi logika dan simbol yang tertulis, **bukan** memastikan tampilan visual aktual pada antarmuka pengguna. Perlu browser/UI QA untuk memastikan:
- glyph tampil dengan bentuk yang benar pada font dan perangkat berbeda;
- simbol yang tampak mirip (mis. ◐, ◑, ◒) tidak tertukar atau berubah fallback;
- spasi, urutan, dan alignment matriks/deret tetap terbaca;
- opsi dan stimulus tidak terpotong pada layar kecil.

## 5. Kesimpulan dan tindak lanjut

- 30/30 deret angka: kunci sesuai.
- 9/10 rotasi: kunci dan penjelasan konsisten; 1 penjelasan perlu koreksi istilah arah.
- 30/30 butir figural lainnya: kunci dan penjelasan sesuai pada representasi teks.
- Tidak ada perubahan pada soal kanonis, opsi, kunci, penjelasan, atau payload produksi dalam pass ini.

**Perbaikan yang disarankan:** koreksi penjelasan `SKD26-SET10-TIU-032` dari “berlawanan arah jarum jam” menjadi “searah jarum jam”. Catat sebagai editorial fix terpisah agar perubahan bank soal dapat ditinjau sebelum diterapkan.

Semua 70 butir tetap berstatus `perlu_tinjauan_SME`. Temuan ini bukan persetujuan SME, dan audit figural belum menggantikan pengujian visual di browser.
