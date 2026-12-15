# TIU Audit Pass 06 — Konsolidasi Temuan & Perbaikan Terkontrol

**Branch:** `qa/tiu-audit-pass-01`  
**PR:** #46 (tetap Draft)  
**Sumber kanonis:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Status:** konsolidasi selesai; dua koreksi editorial diterapkan; SME dan UI QA tetap wajib.

## 1. Tujuan dan prinsip

Pass 06 menggabungkan temuan Pass 01–05, memisahkan kesalahan kunci dari isu penjelasan/redaksi dan catatan kualitas, lalu menerapkan hanya koreksi yang deterministik dan tidak mengubah kompetensi atau jawaban benar.

## 2. Rekap hasil Pass 01–05

| Pass | Cakupan | Hasil utama |
|---|---|---|
| 01 | Struktur TIU 350 + persentase 60 | Struktur 350 item lolos pemeriksaan dasar; 60/60 hitung persentase cocok |
| 02 | Rasio 50 + kecepatan kerja 40 | 90/90 hasil hitung cocok dan satu opsi tepat |
| 03 | Penalaran 80 | Tidak ada kontradiksi kunci; temuan “atau” pada SET06-TIU-026 ditinjau ulang dan dicabut |
| 04 | Kecukupan data 10 + interpretasi data 40 | 10/10 klasifikasi dan 40/40 hitung sesuai |
| 05 | Deret angka 30 + figural 40 | 30/30 deret sesuai; 39/40 figural konsisten, satu kesalahan istilah arah pada penjelasan |

Total cakupan substantif per kategori pada Pass 01–05 adalah seluruh 350 TIU. Angka ini tidak berarti seluruh 350 telah melalui tingkat validasi yang sama: sebagian diperiksa secara aritmetika, sebagian secara logika, dan sebagian secara editorial.

## 3. Koreksi audit yang perlu dicatat

### 3.1 Temuan Pass 03 yang dicabut

`SKD26-SET06-TIU-026` sebelumnya ditandai seolah penggunaan “atau” harus eksklusif. Setelah ditinjau ulang, temuan itu **tidak valid**.

Premis “Kepala Bagian atau Sekretaris” membentuk disjungsi. Dari pernyataan bahwa notula bukan dibuat Rina, modus tollens menyimpulkan rapat tidak dipimpin Sekretaris. Dengan disjungsi dan negasi salah satu alternatif, Kepala Bagian mengikuti melalui silogisme disjungtif. Inferensi ini tetap valid pada pembacaan “atau” inklusif; tidak diperlukan eksklusivitas.

**Tindakan:** tidak ada perubahan pada butir kanonis. Laporan Pass 03 diperbarui untuk menarik temuan keliru tersebut.

## 4. Perbaikan kanonis yang diterapkan

| ID | Jenis | Sebelum | Sesudah | Dampak kunci |
|---|---|---|---|---|
| SKD26-SET04-TIU-025 | Klarifikasi redaksi | “Jumlah siswa antara 30 dan 40 orang.” | “Jumlah siswa lebih dari 30 dan kurang dari 40 orang.” | Tidak berubah; kemungkinan tetap 32 atau 37 |
| SKD26-SET10-TIU-032 | Koreksi penjelasan | “berlawanan arah jarum jam” | “searah jarum jam” | Tidak berubah; jawaban tetap → |

Kedua perubahan bersifat editorial/deterministik. Tidak ada perubahan opsi, jawaban, skor, ID, topik, atau struktur payload. File bank diperbarui melalui satu commit.

## 5. Temuan yang belum diperbaiki — perlu keputusan editorial/SME

Temuan berikut tidak boleh “diperbaiki” secara otomatis dengan sekadar mengganti kata atau angka karena membutuhkan desain ulang dan/atau keputusan ahli:

1. **Interpretasi data (40 item):** hanya dua template operasi dasar—selisih dua nilai dan penjumlahan tiga nilai. Perlu desain ulang stimulus dan kompetensi (tabel multi-kategori, persentase, rata-rata, perubahan antarperiode, inferensi berbasis data).
2. **Deret angka (30 item):** didominasi beda tetap, pengali tetap, dan selisih berselang-seling. Perlu variasi pola yang lebih luas dengan aturan tunggal yang dapat dipertanggungjawabkan.
3. **Figural pertambahan jumlah, posisi, dan matriks:** masing-masing mengulang pola template serupa. Perlu variasi transformasi, pergeseran, refleksi, rotasi, dan relasi antarobjek.
4. **Silogisme verbal (50 item):** lima pola inferensi berulang dengan variasi konteks terbatas. Perlu pengembangan variasi premis dan distraktor.
5. **Induktif:** pertahankan bahasa probabilistik dan batas inferensi sampel/observasi pada item yang telah ditandai dalam Pass 03.

Ini adalah isu kualitas dan cakupan, bukan bukti kunci salah.

## 6. Batasan yang masih terbuka

- Seluruh 350 TIU tetap `review_status: perlu_tinjauan_SME`.
- Audit figural belum memverifikasi rendering glyph pada browser/perangkat; perlu UI QA.
- Belum ada uji coba peserta untuk kalibrasi tingkat kesulitan, diskriminasi, atau analisis distraktor.
- Pemeriksaan otomatis/AI tidak menggantikan pemeriksaan independen SME.
- Tidak ada persetujuan rilis yang diberikan melalui pass ini.

## 7. Validasi pascaperbaikan

Pemeriksaan pascaperbaikan harus memastikan:
- JSON valid dan tetap berisi 1.100 item (350 TIU).
- Kedua ID target tetap unik dan ditemukan tepat satu kali.
- Jawaban `E` pada SET04-TIU-025 dan `A` pada SET10-TIU-032 tetap.
- `review_status` seluruh TIU tetap `perlu_tinjauan_SME`.
- Tidak ada field lain yang berubah pada kedua item selain teks yang disebutkan.

**Keputusan:** koreksi editorial terkontrol diterapkan pada branch audit. PR #46 tetap Draft; jangan merge atau deploy sebagai persetujuan rilis.