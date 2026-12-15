# TKP Set 02 — Audit Substantif dan Revisi Terarah
Tanggal: 15 Desember 2026
Cakupan: SKD26-SET02-TKP-001 s.d. 045 (45 butir)
Branch kerja: qa/tkp-deep-editorial-sets01-02-20261215

## Status eksekusi
**Audit baseline 45/45: selesai. Implementasi redesign bank soal: belum selesai.**
Dokumen ini mencatat hasil pemeriksaan dan spesifikasi revisi. Jangan menafsirkan audit ini sebagai persetujuan SME atau bukti bahwa teks bank soal sudah diperbarui.

## Reinspection struktural baseline
| Pemeriksaan | Hasil |
|---|---:|
| Jumlah butir TKP | 45/45 |
| Lima opsi A–E per butir | 45/45 |
| Kunci scoring berisi A–E dan skor 1–5 masing-masing sekali | 45/45 |
| Pembahasan tersedia | 45/45 |
| Pembahasan generik yang belum menguraikan alasan tiap opsi | 45/45 |
| Opsi skor 5 merupakan opsi terpanjang | 12/45 |
| Distribusi opsi skor 5 | A: 9, B: 6, C: 9, D: 9, E: 12 |

Validasi di atas bersifat struktural. Skor 1–5 yang valid secara format tidak membuktikan urutan kualitas respons sudah tepat secara substantif.

## Temuan dan prioritas revisi

### P1 — Revisi wajib
- **001 — Pelayanan Publik:** frasa “bila prosedur membolehkan” membuat skor tertinggi bergantung pada SOP yang tidak dijelaskan. Nyatakan eksplisit bahwa SOP mengizinkan pemindaian KTP asli sebagai pengganti fotokopi; opsi skor 5 harus mencakup verifikasi identitas dan pengembalian dokumen asli.
- **005 — Pelayanan Publik:** opsi A dan D hampir sama. Bedakan skor 5 sebagai akomodasi segera di lokasi aman plus pelaporan hambatan akses; skor 4 sebagai pelayanan segera tanpa tindak lanjut perbaikan akses. Jangan menyarankan pengguna kursi roda menaiki tangga atau dipindahkan ke area tidak aman.
- **039–045 — Anti Radikalisme:** ubah fokus dari keyakinan, kritik, simbol, atau perubahan sikap ke perilaku konkret: ancaman kekerasan, ajakan melakukan kekerasan, intimidasi, atau diskriminasi. Bedakan kritik damai dan perbedaan tafsir dari ancaman. Pelaporan harus faktual, proporsional, melalui kanal resmi, dan menjaga kerahasiaan.
  - 039: jadikan ancaman kekerasan terhadap rekan sebagai fakta skenario; respons tertinggi melindungi pihak terancam dan melapor rahasia.
  - 040: sebut ajakan eksplisit melakukan kekerasan; minta pengelola menelaah koleksi melalui prosedur, bukan melarang buku sepihak.
  - 041: simbol/grafiti saja tidak cukup. Tambahkan ancaman tertulis yang kredibel; jangan menyebarkan foto atau menghilangkan bukti.
  - 042: pertegas ancaman pengusiran/penghalangan layanan berdasarkan suku; respons tertinggi menjaga akses setara dan menindaklanjuti ancaman.
  - 043: jangan menguji perbedaan tafsir agama. Ubah menjadi larangan diskriminatif terhadap siswa dari agama tertentu untuk mengikuti kegiatan kebangsaan.
  - 044: pertahankan penolakan diskriminasi, tetapi opsi terbaik juga mengusulkan kriteria peserta yang netral dan relevan.
  - 045: pertahankan prinsip merit; nyatakan bahwa pengelompokan didasarkan pada suku/agama dan tidak terkait kompetensi atau kinerja.

### P2 — Revisi terarah
- **004:** tambahkan bahwa tidak ada pengecualian antrean yang sah. Skor 5 perlu menyatakan keberatan secara profesional, menolak keistimewaan, dan menjaga urutan layanan; skor 4 cukup menunggu giliran tanpa menanggapi tekanan atasan.
- **008:** skor 5 perlu mencakup penolakan pungutan, penjelasan dasar layanan gratis, dan pelaporan melalui kanal yang berlaku. Skor 4 hanya tidak memungut biaya.
- **019:** jelaskan bahwa waktu ibadah sudah dijadwalkan dan beban layanan memungkinkan pengaturan giliran. Nilai kemampuan melakukan penggantian dan serah terima, bukan sikap terhadap ibadah.
- **021:** tegaskan bahwa persetujuan tetua adat tidak menggantikan izin formal yang diwajibkan. Skor tertinggi harus memenuhi keduanya dan menyepakati jadwal.
- **023:** penerima sudah menyatakan tidak nyaman difoto. Hormati penolakan; sediakan bukti alternatif nonidentifikasi. Jangan meminta izin berulang atau mengambil foto diam-diam.
- **026:** respons insiden harus mencakup laporan segera, pencabutan sesi/akses, penguncian perangkat, dan penghapusan jarak jauh bila tersedia.
- **028:** cantumkan metadata, tanggal pembaruan, lisensi/ketentuan penggunaan, sumber, dan tanggal akses.
- **030:** surat permohonan saja bukan dasar membuka data. Pastikan kewenangan, tujuan, minimisasi data, otorisasi, dan anonimisasi/agregasi sebelum berbagi.
- **031:** serah terima akses harus melalui akun individual dan prosedur resmi; jangan berbagi daftar kata sandi. Cabut akses pejabat lama sesuai jadwal.
- **037:** penilaian harus seimbang, berbasis bukti, periode, dan kriteria yang sama, serta menjaga kerahasiaan evaluasi.

## Gate redesign dan pemeriksaan ulang
1. Terapkan revisi stem/opsi untuk 19 butir di atas tanpa mengubah nilai skor secara otomatis.
2. Lakukan blind review atas ketunggalan respons terbaik dan urutan kualitas skor 1–5.
3. Tulis ulang pembahasan setiap butir dengan alasan spesifik untuk masing-masing skor 1–5; hindari template rubrik generik.
4. Jalankan validator: 45 butir, 5 opsi, scoring permutation 1–5, label opsi dan pembahasan sinkron, ID unik.
5. Periksa petunjuk jawaban berbasis panjang opsi dan sebaran posisi skor 5. Jangan memaksa distribusi seimbang dengan mengorbankan substansi.
6. Pertahankan `review_status: perlu_tinjauan_SME` dan `difficulty: Belum dikalibrasi` sampai ada bukti review/pilot yang sah.

## Batasan
Ini merupakan audit editorial berbantuan AI. Bukan sign-off SME independen, bukan validasi hukum, dan bukan kalibrasi psikometrik berbasis respons peserta. Status 45 butir tetap memerlukan tinjauan SME.
