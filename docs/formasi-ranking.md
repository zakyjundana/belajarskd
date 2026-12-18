# Formasi dan peringkat Belajar SKD

## Cakupan data

Katalog 18 Desember 2026 mencakup BPK. Firecrawl membaca PDF pengadaan 2026 dan lampiran jurusan 2 Desember. Tautan di data/formasi.json merujuk ke naskah asli. Sebanyak 45 baris regional dipecah menurut jenis kebutuhan menjadi 51 kelompok. Jumlahnya 920 umum, 12 Putra/Putri Papua, dan 20 penyandang disabilitas. Jurusan sepadan tidak menambah kuota. Status dibuka mengikuti jadwal WIB 27 November sampai 21 Desember. Perubahan, penutupan lebih awal dan kelayakan administratif wajib dicek di SSCASN.

Firecrawl membaca awal PDF BPK 2024. Untuk mengecek seluruh kelompok terkait, gunakan Python dengan PyMuPDF dan jalankan `python3 scripts/check-bpk-history.py /path/to/bpk.pdf` dari root dengan dokumen dari kolom historical. Skrip memeriksa hash PDF, lokasi, jabatan, jenis, pendidikan dan dua total setiap kelompok. Jangan memasukkan lampiran mentah atau identitas peserta ke Git. Untuk pembaruan data, pertahankan ID kelompok lama dan cocokkan kembali data per wilayah. Perbarui teks cakupan di assets/competition.js serta pengujian saat mengubah periode.

Untuk 20 kelompok Pemeriksa Ahli Pertama umum, lowSKB adalah skor SKD terendah peserta tahap SKB. Rentang dan rata-rata adalah SKD peserta berstatus P/L pada hasil integrasi tersebut. Sebagian hanya memiliki satu lulusan. Jika cakupan pendidikan berbeda, kartu menyebutkan jurusan pembanding. Indikator ini tidak memprediksi kelulusan. Tidak ada imputasi untuk 31 kelompok lainnya.

## Operasi

- #61 sudah masuk main. File 0008 identik dengan #39 demi urutan migrasi. Penerapan 0008 membuat tabel dan mengisi produk redeem. Jangan jalankan migrasi produksi sebelum prasyarat rilis #39 terpenuhi. Periksa perbedaan tabel Preview dengan catatan d1_migrations, cadangkan dan verifikasi sebelum menjalankan prosedur migrasi repo. 0009 menambahkan tabel incaran, percobaan dan alias. Tidak ada perubahan pada progres lama.
- Google menggunakan OAuth web dengan redirect HTTPS tepat ke /api/auth/google di origin lingkungan terkait. Daftarkan URI tersebut pada klien Google. Konfigurasikan GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET sebagai secret, dan GOOGLE_REDIRECT_URI dengan URL lengkap. Jangan ganti SESSION_SECRET. Tanpa konfigurasi, tombol disembunyikan dan password tetap bisa dipakai. Uji akun baru, batal, penautan akun lama dan login kembali pada origin yang didaftarkan.
- Tryout peringkat bersifat pilihan. Hanya nilai yang dihitung ulang dari 110 jawaban lengkap pada paket yang ditetapkan server yang ikut. Timer 100 menit dengan toleransi pengiriman 30 detik. Soal dan pembahasan tersedia pada aplikasi belajar, sehingga ini bukan ujian terkendali. Skor biasa dan pilot tidak diimpor ke leaderboard.
- Alias acak, posisi dan nilai ditampilkan ke peserta yang login. Kelompok mengikuti incaran saat ini, termasuk untuk perbandingan dengan awal hari. Peringkat seri memakai rank yang sama. Persentase menyatakan proporsi peserta berskor lebih rendah. Minggu dimulai Senin WIB. Menghapus skor peringkat tidak mengubah riwayat latihan atau tryout pribadi.
