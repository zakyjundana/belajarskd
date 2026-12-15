# TIU Audit Pass 04 — Kecukupan Data & Interpretasi Data

**Branch:** `qa/tiu-audit-pass-01`  
**Canonical source inspected:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Scope:** 50 TIU items across 10 tryout sets  
**Status:** Automated/manual content audit completed for this pass; SME review remains required.

## 1. Ringkasan

| Area | Butir | Hasil pemeriksaan |
|---|---:|---|
| Kecukupan Data | 10 | 10 kunci sesuai dengan klasifikasi kecukupan |
| Interpretasi Data | 40 | 40 hasil hitung sesuai kunci dan penjelasan |
| Total | 50 | Tidak ditemukan kontradiksi kunci pada lingkup pass ini |

Tidak ada perubahan pada soal, opsi, kunci, penjelasan, maupun payload produksi.

## 2. Kecukupan Data — 10 butir

Seluruh sepuluh soal diperiksa dengan menguji (1) sendiri, (2) sendiri, lalu gabungan keduanya. Klasifikasi kunci yang ditemukan:

| ID | Kunci | Pemeriksaan |
|---|---|---|
| SKD26-SET01-TIU-025 | B | (2) langsung menentukan a+b=9; (1) hanya selisih |
| SKD26-SET02-TIU-025 | C | Persamaan harga perlu digabung dengan harga beras |
| SKD26-SET03-TIU-025 | C | x=2y belum cukup tanpa syarat y>0 |
| SKD26-SET04-TIU-025 | E | Gabungan menyisakan dua kemungkinan: 32 atau 37 |
| SKD26-SET05-TIU-025 | D | Keliling 44 cm atau diameter 14 cm masing-masing menentukan jari-jari 7 cm |
| SKD26-SET06-TIU-025 | C | Kedua pernyataan diperlukan untuk menentukan umur Rina 16 tahun |
| SKD26-SET07-TIU-025 | C | Kelipatan 3 dan 4 bersama-sama menjamin kelipatan 6; sendiri-sendiri tidak |
| SKD26-SET08-TIU-025 | A | Jarak 180 km dan waktu 3 jam sudah menentukan 60 km/jam |
| SKD26-SET09-TIU-025 | C | Persamaan menghasilkan p=2 atau 3; syarat genap memilih p=2 |
| SKD26-SET10-TIU-025 | B | Rasio 3:2 langsung memberi proporsi perempuan 2/5 atau 40% |

### Catatan editorial
- Pola klasifikasi sudah mencakup kasus pernyataan tunggal cukup, gabungan cukup, dan gabungan tetap tidak cukup.
- Untuk soal SET04, penjelasan sudah benar bahwa jumlah siswa yang mungkin adalah 32 atau 37. Sebaiknya redaksi “antara 30 dan 40” dipertahankan konsisten; secara editorial dapat diperjelas menjadi “lebih dari 30 dan kurang dari 40” agar tidak menimbulkan tafsir batas inklusif, meskipun hasil pada butir ini tidak berubah.
- Bank hanya memuat satu butir kecukupan data per paket; variasi tipe matematis masih terbatas. Pertimbangkan konteks geometri, aljabar, rasio, himpunan, dan bilangan dengan tingkat jebakan yang lebih beragam.

## 3. Interpretasi Data — 40 butir

Semua 40 butir dihitung ulang dari angka yang tercantum pada stem:
- 20 soal selisih jumlah berkas Senin dan Selasa.
- 20 soal total penyelesaian Unit A, B, dan C.

Hasil pemeriksaan:
- 40/40 hasil hitung sama dengan kunci.
- 40/40 hasil hitung muncul tepat pada satu opsi.
- 40/40 penjelasan memuat hasil hitung yang benar.
- Satuan “berkas” konsisten pada pertanyaan dan penjelasan.

### Catatan editorial utama
**Variasi stimulus sangat rendah.** Ke-40 butir hanya menggunakan dua pola operasi dasar (selisih dua angka dan penjumlahan tiga angka), dengan struktur kalimat yang hampir identik di seluruh paket. Angka berubah, tetapi kompetensi yang diukur nyaris sama.

Untuk meningkatkan kualitas interpretasi data, revisi/pengembangan berikutnya sebaiknya mencakup:
1. Tabel dengan beberapa kategori dan periode, lalu meminta perbandingan lintas baris/kolom.
2. Persentase kontribusi, proporsi, rata-rata, dan perubahan dari periode ke periode.
3. Data dengan satuan berbeda atau konversi yang eksplisit.
4. Pertanyaan inferensi yang benar-benar dapat disimpulkan dari data, sekaligus membedakan data yang tidak tersedia.
5. Stimulus yang cukup informatif tetapi tidak membocorkan operasi hitung hanya dari pola kalimat.

Catatan ini adalah temuan kualitas dan cakupan, bukan kesalahan kunci pada 40 soal yang diperiksa.

## 4. Kesimpulan dan tindak lanjut

- **Kesalahan kunci terdeteksi:** 0 dari 50 pada lingkup Pass 04.
- **Masalah penjelasan hitung terdeteksi:** 0 dari 40 soal interpretasi data.
- **Catatan editorial:** 1 klarifikasi redaksi minor yang disarankan pada `SKD26-SET04-TIU-025`.
- **Temuan kualitas dominan:** repetisi stimulus dan kompetensi pada 40 soal interpretasi data serta variasi tipe yang terbatas pada 10 soal kecukupan data.

Pass 04 tidak mengubah status `review_status`. Seluruh butir tetap memerlukan tinjauan SME independen. Audit ini bukan persetujuan rilis dan tidak menggantikan validasi ahli maupun uji coba peserta.
