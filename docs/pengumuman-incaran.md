# Pengumuman incaran dan pencocokan nomor

Daftar mengikuti instansi dari formasi yang disimpan di akun. Satu instansi hanya dimuat sekali walaupun ada beberapa jabatan incaran. Cakupan awal meliputi BPK, BPS, Kejaksaan RI, Kemenkum, Kementan, Kemlu dan Kemendikdasmen. Daftar ini mengacu pada seleksi CPNS 2026. Cek tautan sumber untuk pembaruan atau lampiran yang dimuat lewat JavaScript.

Beranda dan Perjalanan Seleksi mengecek saat dibuka dan setiap jam saat aktif. Indikator belum dibaca bersifat lokal per akun dan browser. Tidak ada pengiriman email, notifikasi latar belakang, atau akses ke sesi SSCASN. Fungsi Pages menggunakan cache tepi per instansi selama satu jam. Jika ekstraksi gagal, cache terakhir dapat ditampilkan dengan peringatan hingga cache tersebut kedaluwarsa atau terhapus. Jeda percobaan ulang setelah gagal adalah 10 menit di sisi server.

## Menambah atau memperbaiki sumber

1. Periksa halaman daftar resmi, struktur tautan, penanda periode, dan asal berkas. Tambahkan kunci yang sesuai dengan nama pendek instansi di assets/competition.js ke sources di functions/_lib/announcements.js dan supported di assets/announcements.js.
2. Batasi URL pada host HTTPS dan awalan jalur yang telah diverifikasi. Tambahkan contoh tautan ke tests/announcements.test.mjs. Uji bahwa tautan lintas host dan dokumen periode sebelumnya ditolak.
3. Jalankan npm test dan npm run build. Uji manual dengan incaran tersimpan. Periksa juga jalur tanpa incaran, portal tidak tersedia, dan PDF pindaian.

## Privasi dan verifikasi

Mesin pembaca menggunakan pdfjs-dist 5.4.624 dari npm. Berkas pdf.min.mjs, pdf.worker.min.mjs dan lisensi Apache 2.0 disertakan di assets/pdfjs. Saat memperbarui, ganti kedua modul dari versi yang sama dan pertahankan lisensinya.

Berkas lokal tidak diunggah. Untuk tautan PDF langsung, server hanya mengambil dokumen publik dari daftar instansi yang diizinkan. Nomor dan isi hasil ekstraksi tetap di browser. Hanya centang kegiatan yang dikonfirmasi ikut sinkronisasi akun. Pencocokan membaca teks hingga 25 MB dan tidak menggunakan OCR. Periksa halaman, nama, jabatan, periode dan kode hasil di dokumen resmi. Kecocokan atau ketidakcocokan nomor tidak menentukan kelulusan.
