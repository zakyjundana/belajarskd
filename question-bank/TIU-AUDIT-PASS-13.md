# TIU AUDIT — PASS 13
## Konsolidasi Audit 350 Soal TIU

**Tanggal:** 15 Desember 2026  
**Branch:** `qa/tiu-audit-pass-01`  
**PR:** #46 — Draft, target `main`  
**Sumber kanonis:** `data/BelajarSKD_QuestionBank_v3_draft.json`  
**Laporan ini:** konsolidasi status dan release gate; tidak mengubah isi bank soal.

## 1. Ringkasan eksekutif

Bank memuat 1.100 butir, termasuk 350 butir TIU dalam 10 paket. Inventaris topik Pass 07 mencakup seluruh 350 ID. Redesign editorial yang terdokumentasi pada Pass 10–12 mencakup 120 butir:
- Deret angka: 30/30 (Pass 10).
- Silogisme verbal: 50/50 (Pass 11).
- Figural: 40/40 (Pass 12).

Dengan demikian, **120/350 butir TIU (34,3%) telah menjalani redesign editorial terdokumentasi pada tiga batch tersebut**. Ini bukan berarti 230 butir lainnya belum pernah diaudit: Pass 01–09 mencakup audit awal/struktural dan pemetaan kategori. Namun, laporan yang tersedia tidak membuktikan bahwa seluruh 350 butir telah memperoleh validasi substansi independen atau SME sign-off.

## 2. Rekap inventaris 350 butir

Distribusi topik dari inventaris Pass 07:

| Topik | Jumlah | Status redesign terdokumentasi |
|---|---:|---|
| Numerik – Persentase | 60 | Belum ada batch redesign khusus yang tercatat di Pass 10–12 |
| Numerik – Perbandingan | 50 | Belum ada batch redesign khusus yang tercatat di Pass 10–12 |
| Verbal – Silogisme | 50 | 50/50 — Pass 11 |
| Numerik – Kecepatan kerja | 40 | Belum ada batch redesign khusus yang tercatat di Pass 10–12 |
| Numerik – Interpretasi data | 40 | Temuan repetisi dan prioritas redesign sudah dipetakan; redesign khusus belum tercatat di Pass 10–12 |
| Numerik – Deret angka | 30 | 30/30 — Pass 10 |
| Penalaran induktif | 10 | Belum ada batch redesign khusus yang tercatat di Pass 10–12 |
| Kecukupan data | 10 | Belum ada batch redesign khusus yang tercatat di Pass 10–12 |
| Silogisme tiga premis | 10 | Belum ada batch redesign khusus yang tercatat di Pass 10–12 |
| Penalaran analitis | 10 | Belum ada batch redesign khusus yang tercatat di Pass 10–12 |
| Figural – Rotasi arah | 10 | Termasuk 40/40 redesign figural — Pass 12 |
| Figural – Pertambahan jumlah | 10 | Termasuk 40/40 redesign figural — Pass 12 |
| Figural – Pola posisi | 10 | Termasuk 40/40 redesign figural — Pass 12 |
| Figural – Matriks simbol | 10 | Termasuk 40/40 redesign figural — Pass 12 |
| **Total** | **350** | **120/350 redesign terdokumentasi pada Pass 10–12** |

Catatan: angka per topik merupakan taksonomi inventaris Pass 07. Empat kelompok figural berjumlah 40 butir dan telah ditangani sebagai satu batch Pass 12.

## 3. Status per pass

| Pass | Cakupan / hasil | Kesimpulan konsolidasi |
|---|---|---|
| 01–06 | Audit awal dan pemeriksaan struktur/kategori; 350 TIU terpetakan. Koreksi terdokumentasi: SET04-TIU-025 dan SET10-TIU-032. | Lulus pemeriksaan struktur yang dilaporkan; bukan SME sign-off 350 butir. |
| 07 | Inventaris 350 butir dan blueprint prioritas editorial. | Pemetaan lengkap; redesign belum dilakukan pada pass ini. |
| 08–09 | Lanjutan audit dan konsolidasi awal; CI terakhir yang tercatat: Node 90/90 dan Python 12/12, structural errors 0. | Bukti CI/struktur pada commit terkait; bukan bukti bahwa semua substansi benar. |
| 10 | Redesign 30/30 deret angka; 10 keluarga pola × 3. Tiga kunci hitung dikoreksi sebelum laporan final. | Redesign selesai; review independen ambiguitas dan SME masih terbuka. |
| 11 | Redesign 50/50 silogisme verbal; 10 keluarga inferensi × 5; kunci A–E masing-masing 10. | Redesign selesai; SME dan kalibrasi masih terbuka. |
| 12 | Redesign 40/40 figural; kunci A–E masing-masing 8; fixture QA desktop/mobile. | Redesign dan content/responsive QA awal selesai; pemeriksaan visual manusia, SME, dan kalibrasi masih terbuka. |
| 13 | Konsolidasi lintas pass, status risiko, dan release gate 350 butir. | Dokumen konsolidasi dibuat; tidak menaikkan status SME atau mengubah status rilis. |

## 4. Pemeriksaan lintas 350 butir

### 4.1 Integritas bank dan identitas

Hasil validasi sebelumnya yang tercatat:
- 1.100 butir dalam bank.
- 350 butir TIU.
- ID unik untuk seluruh 1.100 butir.
- Koreksi Pass 10 dan redesign Pass 11–12 mempertahankan ID sasaran dan total bank.
- Pass 10: 30 butir sasaran, lima opsi unik, kunci tersedia, pembahasan tersedia.
- Pass 11: 50 butir sasaran, lima opsi unik, kunci tersedia, pembahasan tersedia.
- Pass 12: 40 butir sasaran, lima opsi unik, kunci tersedia, pembahasan tersedia.

**Batas bukti:** hasil tersebut adalah hasil validasi internal/otomatis pada commit yang dilaporkan. Konsolidasi ini tidak mengklaim telah menjalankan ulang seluruh test suite pada HEAD branch saat ini.

### 4.2 Validitas kunci dan penalaran

Kriteria audit yang harus berlaku untuk semua 350 soal:
1. Kunci cocok dengan stem, data, aturan, dan seluruh opsi.
2. Tepat satu opsi benar/terbaik berdasarkan informasi yang tersedia.
3. Tidak ada asumsi tersembunyi atau pengetahuan luar yang diperlukan.
4. Semua operasi hitung ditelusuri ulang secara independen.
5. Pola deret memiliki aturan yang cukup kuat dan tidak membuka jawaban alternatif yang sama-sama masuk akal.
6. Silogisme mengikuti premis secara formal; kuantor, negasi, implikasi, dan disjungsi tidak bergeser makna.
7. Soal figural memiliki stimulus, transformasi, opsi, kunci, dan pembahasan yang konsisten secara visual.
8. Distraktor masuk akal tetapi tetap salah dengan alasan yang dapat dijelaskan.

Pass 10 mencatat tiga koreksi hitung pada:
- `SKD26-SET01-TIU-001`
- `SKD26-SET04-TIU-002`
- `SKD26-SET07-TIU-003`

Temuan ini menjadi alasan wajib untuk melakukan pemeriksaan hitung kedua pada seluruh soal numerik, bukan hanya soal yang sudah diredesign.

### 4.3 Pembahasan dan kualitas distraktor

Kehadiran teks pembahasan tidak otomatis berarti kualitas pembahasan memadai. Audit harus memeriksa:
- alasan jawaban benar;
- mengapa setiap distraktor A, B, C, D, dan E salah;
- kesalahan konsep atau langkah yang diwakili setiap distraktor;
- konsistensi antara pembahasan, kunci, dan opsi.

Peringatan lintas bank dari Pass 09 menyebut 820/1.100 butir belum memiliki lima penjelasan opsi yang spesifik. Angka ini **tidak boleh langsung diterjemahkan menjadi jumlah soal TIU**, karena distribusi per kategori/ID belum dibuktikan pada laporan yang tersedia. Karena itu, audit pembahasan A–E per ID TIU masih menjadi gate terbuka.

### 4.4 Kesulitan dan kalibrasi

- Pass 07 mencatat metadata awal: Sedang 260, Sulit 50, Belum dikalibrasi 40.
- Pass 11 dan Pass 12 menetapkan status butir yang diredesign menjadi `Belum dikalibrasi`.
- Label kesulitan tidak boleh dianggap terkalibrasi hanya berdasarkan penilaian editor.
- Kalibrasi final memerlukan review ahli dan data pilot peserta (misalnya tingkat kesukaran, daya pembeda, dan fungsi distraktor).

## 5. Risiko dan prioritas penutupan

| Prioritas | Risiko / gap | Tindakan penutupan | Bukti wajib |
|---|---|---|---|
| P0 | Belum ada SME sign-off independen untuk 350 butir | Review per butir oleh reviewer kompeten; catat keputusan dan alasan | Matriks SME 350 ID dengan status dan reviewer |
| P0 | Audit pembahasan A–E belum terbukti lengkap untuk semua TIU | Audit tiap opsi; tulis alasan salah yang spesifik dan tidak generik | Checklist pembahasan A–E per ID |
| P0 | Potensi salah kunci/perhitungan atau lebih dari satu jawaban | Re-solve independen dan uji ketunggalan jawaban | Lembar verifikasi kunci per ID |
| P0 | Figural belum mendapat visual sign-off manusia lintas browser/perangkat | Periksa screenshot dan render aktual pada browser/perangkat tambahan | Bukti visual dan checklist glyph/stimulus |
| P1 | 230 butir belum termasuk batch redesign khusus Pass 10–12 | Triage berdasarkan temuan, repetisi, kejelasan, dan cakupan kompetensi; jangan redesign tanpa temuan | Daftar keputusan keep/revise/replace per ID |
| P1 | Variasi interpretasi data dan numerik belum dibuktikan memadai | Audit pola soal, satuan, tabel, grafik, rasio, persentase, dan langkah hitung | Matriks pola dan verifikasi per ID |
| P1 | Distraktor bisa terlalu mudah, ambigu, atau tidak diagnostik | Review fungsi dan kualitas distraktor | Catatan opsi per ID |
| P2 | Difficulty belum terkalibrasi | Pilot peserta dan analisis butir | Dataset pilot dan laporan psikometrik |

## 6. Release gate — status saat Pass 13

| Gate | Status |
|---|---|
| Inventaris 350 ID TIU | **Lulus — tercatat lengkap pada Pass 07** |
| Integritas jumlah bank dan ID unik | **Lulus pada validasi sebelumnya; perlu rerun pada HEAD final** |
| Redesign deret angka 30/30 | **Selesai secara editorial** |
| Redesign silogisme verbal 50/50 | **Selesai secara editorial** |
| Redesign figural 40/40 | **Selesai secara editorial** |
| Validasi ulang kunci seluruh 350 butir secara independen | **Belum terbukti selesai** |
| Pembahasan spesifik untuk semua opsi A–E pada 350 butir | **Belum terbukti selesai** |
| SME review independen 350 butir | **Belum selesai** |
| Visual sign-off figural oleh manusia | **Belum selesai** |
| Pilot dan kalibrasi psikometrik | **Belum selesai** |
| CI ulang pada HEAD terbaru | **Perlu diverifikasi** |
| PR #46 siap merge | **Belum — pertahankan Draft** |

## 7. Rekomendasi urutan kerja berikutnya

1. Buat matriks audit 350 ID yang menggabungkan status struktur, kunci, hitung/logika, opsi A–E, pembahasan, ambiguitas, stimulus visual, difficulty, dan SME.
2. Jalankan ulang validasi bank dan CI pada HEAD branch terkini; simpan commit SHA dan run URL.
3. Audit ulang kunci dan pembahasan semua 350 butir, dengan pemeriksaan hitung/logika independen.
4. Prioritaskan 40 interpretasi data, 60 persentase, 50 perbandingan, dan 40 kecepatan kerja untuk pemeriksaan variasi numerik; lanjutkan kelompok penalaran lain sesuai temuan.
5. Selesaikan pemeriksaan visual manual untuk 40 figural.
6. Jalankan SME review independen atas semua 350 butir dan dokumentasikan keputusan per ID.
7. Setelah seluruh gate dipenuhi, perbarui laporan, minta review PR, lalu baru pertimbangkan perubahan PR dari Draft menjadi Ready for review.

## 8. Batas klaim

Audit ini adalah proses editorial dan quality assurance internal untuk bank latihan Belajar SKD. Dokumen ini tidak menyatakan soal telah disahkan BKN, merupakan soal resmi, telah diuji pada peserta, atau telah dikalibrasi psikometrik. Status `perlu_tinjauan_SME` harus dipertahankan sampai reviewer ahli benar-benar menyelesaikan penilaian.

## Keputusan Pass 13

**Konsolidasi status 350 soal TIU selesai sebagai laporan. Rilis belum lolos gate.** Redesign editorial terdokumentasi 120/350; inventaris seluruh 350 telah dipetakan; validasi SME, pembahasan A–E per butir, pemeriksaan independen kunci, visual sign-off figural, rerun CI pada HEAD, dan kalibrasi masih menjadi pekerjaan terbuka. PR #46 tetap Draft.
