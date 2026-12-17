# Audit Konsistensi Penjelasan TKP — Batch 01 (Set 01)

**Tanggal:** 15 Desember 2026  
**Cakupan:** 45 soal TKP pada `SKD26-SET01`  
**Status:** triase editorial berbantuan AI; bukan validasi SME dan bukan putusan perubahan skor.

## 1. Hasil pemeriksaan struktural seluruh 450 TKP

Pemeriksaan otomatis pada bank kanonis menemukan:

- 450/450 soal memiliki pembahasan.
- 450/450 memiliki lima skor opsi.
- 450/450 pembahasan menyebut kelima label skor (1–5) tepat satu kali.
- 450/450 label skor di pembahasan cocok dengan skor pada objek `scoring`.
- 450/450 kunci jawaban menunjuk opsi dengan skor tertinggi.
- Tidak ditemukan skor di luar rentang 1–5 atau duplikasi nilai skor pada satu soal.
- Urutan penulisan pembahasan tidak seragam: Set 01–05 dan 09–10 umumnya 5→1; Set 06–07 memakai 1→5; Set 08 memiliki dua pola. Ini masalah konsistensi editorial/kemudahan baca, bukan kesalahan skor otomatis.

Pemeriksaan panjang menemukan 32 pembahasan Set 01 di bawah 350 karakter. Ambang panjang bukan standar mutu; temuan ini hanya penanda untuk memastikan alasan setiap opsi cukup menjelaskan perilaku dan dampaknya.

## 2. Temuan substantif awal pada Set 01

Temuan di bawah adalah kandidat yang perlu dibahas reviewer, bukan rekomendasi skor pengganti.

### Prioritas tinggi — hubungan alasan dan tingkat skor tampak tidak seimbang

| ID | Skor/opsi yang perlu ditinjau | Temuan editorial | Pemeriksaan yang diminta |
|---|---|---|---|
| `SKD26-SET01-TKP-011` | B = 4 | Opsi B hanya “mengeluh kepada rekan tetapi tidak mengumpulkan bukti”. Pembahasan sendiri mengakui tidak ada bukti maupun tindakan, tetapi menempatkannya satu tingkat di bawah opsi terbaik dan di atas opsi pasif E = 3. Belum terlihat perilaku efektif yang mendukung skor 4. | Uji apakah keluhan tanpa bukti/tindak lanjut layak berada di skor 4, dan bandingkan dengan sikap pasif E. |
| `SKD26-SET01-TKP-039` | D = 4; C = 3 | D menggunakan angka terbaru tanpa pemeriksaan; C mengambil rata-rata dua angka tanpa menelusuri penyebab. Keduanya menghindari validasi. Penjelasan menyebut D “heuristik wajar”, tetapi stem secara eksplisit menghadirkan dua basis data yang berbeda. | Uji apakah recency saja memberi dasar yang cukup untuk skor 4 dan apakah jarak D–C dapat dibenarkan. |
| `SKD26-SET01-TKP-042` | A = 4; C = 3 | A menyimpan alat di unit sendiri agar selalu tersedia (penimbunan sumber daya), sedangkan C membeli alat baru tanpa mengecek pemanfaatan yang sudah ada. Pembahasan menyebut A “tidak kolaboratif” dan C “boros”, tetapi alasan mengapa penimbunan layak lebih tinggi belum kuat. | Bandingkan dampak pada unit lain, efisiensi anggaran, dan tanggung jawab pengelolaan aset. |
| `SKD26-SET01-TKP-044` | B = 4; A = 3 | B hanya membahas penyalahgunaan dengan rekan tanpa tindak lanjut; A membiarkan karena dianggap sebentar. Pembahasan memberi B skor 4 karena “tidak ikut serta”, tetapi belum ada tindakan untuk mencegah atau melaporkan penyalahgunaan. | Uji apakah percakapan informal tanpa tindakan layak mendapat skor 4 dibanding pembiaran. |

### Prioritas menengah — batas antartingkat perlu dipertegas

| ID | Skor/opsi yang perlu ditinjau | Temuan editorial | Pemeriksaan yang diminta |
|---|---|---|---|
| `SKD26-SET01-TKP-024` | C = 4 | Mewajibkan pengguna tunanetra membawa pendamping setiap kali datang membebankan akses kepada pengguna dan mengurangi kemandirian. Pembahasan sudah mengakui masalah ini, tetapi skor 4 tampak tinggi. | Bandingkan dengan alternatif yang memberi akses sementara secara langsung; pastikan prinsip aksesibilitas dan akomodasi yang layak diterapkan konsisten. |
| `SKD26-SET01-TKP-026` | A = 4; E = 3 | Memilih tugas termudah dan membagi waktu sama rata sama-sama mengabaikan urgensi serta dampak. Penjelasan belum cukup menunjukkan mengapa memilih tugas termudah satu tingkat lebih baik. | Perjelas konsekuensi dan apakah opsi A mengandung kemajuan yang relevan atau sekadar kemajuan semu. |
| `SKD26-SET01-TKP-033` | B = 4; A = 3 | Membagi sumber daya sama rata tanpa melihat kebutuhan diberi skor 4, sedangkan memaksakan kebutuhan unit sendiri karena target lebih tinggi diberi 3. Keduanya tidak memakai kriteria dampak yang disepakati; pembagian rata dapat menghasilkan alokasi tidak adil. | Uji perbedaan antara kompromi egaliter dan negosiasi berbasis kebutuhan; apakah stem cukup memberi dasar untuk menilai pembagian sama rata. |
| `SKD26-SET01-TKP-035` | D = 4; E = 3 | Memilih ide paling menarik tanpa mengukur manfaat mendapat skor 4, sementara mengubah proses tanpa persetujuan pemilik proses mendapat 3. Kedua tindakan memiliki kelemahan berbeda (mutu keputusan vs tata kelola). | Pastikan tingkat risiko, kewenangan, dan kemungkinan dampak pada proses dijelaskan cukup untuk mengurutkan keduanya. |

## 3. Catatan konsistensi penjelasan

1. Hindari memberi skor tinggi hanya karena opsi menunjukkan aktivitas atau niat baik; ukur apakah aktivitas tersebut menghasilkan tindak lanjut yang relevan.
2. Bedakan tindakan parsial yang masih aman dan berguna dari tindakan yang mengabaikan risiko, prosedur, atau hak pengguna.
3. Jika dua opsi sama-sama memiliki kelemahan berbeda, jelaskan dasar pembobotannya secara eksplisit; jangan hanya memberi label seperti “wajar”, “kurang”, atau “pasif”.
4. Penjelasan harus konsisten dengan fakta dalam stem. Contohnya, ketika stem menyatakan dua sumber data berbeda, penggunaan data terbaru tanpa verifikasi tidak boleh diasumsikan valid.
5. Hindari menyamakan “tidak melakukan pelanggaran aktif” dengan tindakan positif yang efektif.

## 4. Keputusan dan batas rilis

- Tidak ada skor, kunci, stem, opsi, atau data runtime yang diubah.
- Semua 45 soal tetap `review_status: perlu_tinjauan_SME`.
- Temuan ini belum dapat dianggap selesai tanpa dua penilaian blind independen.
- Jika reviewer menemukan bahwa stem tidak menyediakan konteks yang cukup untuk membedakan dua opsi, revisi stem/opsi dapat lebih tepat daripada memaksakan skor.
- Perubahan bank harus dibuat melalui PR terpisah setelah keputusan reviewer didokumentasikan.
