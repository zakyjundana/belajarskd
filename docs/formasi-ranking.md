# Formasi dan peringkat Belajar SKD

## Cakupan data

Firecrawl membaca [daftar formasi SSCASN](https://sscasn.bkn.go.id/daftar-formasi/) pada 18 Desember 2026. [Jadwal nasional](https://sscasn.bkn.go.id/) berlaku 27 November hingga 21 Desember 2026. Katalog ini merupakan salinan pada tanggal pemeriksaan. Cek kembali persyaratan dan perubahan jadwal di SSCASN sebelum mendaftar.

Untuk Seleksi CASN Nasional 2026, [data publik SSCASN](https://api-rekrutmen.bkn.go.id/portal/api/spf/01a1f6d0-b9de-7098-8ffc-ea929f5ad285) memuat 28.683 baris CPNS unik di 23 instansi dengan jumlah 142.954 kursi. Dua seleksi Sekolah Rakyat lainnya hanya memuat PPPK. Jumlah kursi dihitung dari baris portal, terpisah dari angka perencanaan nasional. File data/cpns-2026.json memuat kolom sesuai fields. Lima indeks setelah ID merujuk ke dicts dalam urutan instansi, jabatan, lokasi, jenis, dan pendidikan. Kuota, usia minimum, usia maksimum dan tanda STR disimpan langsung. ID adalah 12 digit heksadesimal awal ID formasi SSCASN, kecuali 51 ID BPK lama yang dipertahankan. data/cpns-ids.json hanya memuat ID non-BPK untuk validasi server. Uji integritas memeriksa keunikan dan kecocokan keduanya.

SSCASN tidak merinci pendidikan pada 263 baris guru. Untuk 97 baris Sekolah Nasional Terintegrasi, persyaratan umum mengikuti [siaran Kemendikdasmen](https://www.kemendikdasmen.go.id/siaran-pers/16588-kemendikdasmen-buka-1154-formasi-cpns-guru-untuk-sekolah-nasional-terintegrasi) dan [FAQ](https://casn.kemendikdasmen.go.id/cpns/cpns2026). Untuk 166 baris SMA Unggul Garuda, arahkan peserta ke [perubahan syarat Kemdiktisaintek](https://osdm.kemdiktisaintek.go.id/pengadaan/pengumuman-detail.php?id=23). Jangan menebak jurusan yang diterima.

### Data pelengkap BPK
 Firecrawl membaca PDF pengadaan 2026 dan lampiran jurusan 2 Desember. Tautan di data/formasi.json merujuk ke naskah asli. Sebanyak 45 baris regional dipecah menurut jenis kebutuhan menjadi 51 kelompok. Jumlahnya 920 umum, 12 Putra/Putri Papua, dan 20 penyandang disabilitas. Jurusan sepadan tidak menambah kuota. Status dibuka mengikuti jadwal WIB 27 November sampai 21 Desember. Perubahan, penutupan lebih awal dan kelayakan administratif wajib dicek di SSCASN.

Firecrawl membaca awal PDF BPK 2024. Untuk mengecek seluruh kelompok terkait, gunakan Python dengan PyMuPDF dan jalankan `python3 scripts/check-bpk-history.py /path/to/bpk.pdf` dari root dengan dokumen dari kolom historical. Skrip memeriksa hash PDF, lokasi, jabatan, jenis, pendidikan dan dua total setiap kelompok. Jangan memasukkan lampiran mentah atau identitas peserta ke Git. Untuk pembaruan data, pertahankan ID kelompok lama dan cocokkan kembali data per wilayah. Perbarui teks cakupan di assets/competition.js serta pengujian saat mengubah periode.

Untuk 20 kelompok Pemeriksa Ahli Pertama umum, lowSKB adalah skor SKD terendah peserta tahap SKB. Rentang dan rata-rata adalah SKD peserta berstatus P/L pada hasil integrasi tersebut. Sebagian hanya memiliki satu lulusan. Jika cakupan pendidikan berbeda, kartu menyebutkan jurusan pembanding. Indikator ini tidak memprediksi kelulusan. Tidak ada imputasi untuk 31 kelompok lainnya.

## Operasi

- Migrasi 0009 hanya memakai users dari skema dasar. Preview sudah memiliki 0008 dan 0009. Untuk rilis tanpa redeem, gunakan hanya 0009 setelah backup dan uji pemulihan, periksa tabel serta indeks, lalu catat nama file di d1_migrations. Jangan terapkan 0008 ke produksi sebelum verifikasi operator dan pembeli pada Preview.
- Saat 0008 tertunda, operasi backup tetap tersedia. Workflow migrasi umum menolak perubahan baru hingga operator menyelesaikan 0008 setelah persetujuan, memverifikasi skema dan mencatat migrasi tersebut. Pemeriksaan riwayat kemudian menerima kedua urutan khusus pasangan 0008 dan 0009.
- Tryout peringkat bersifat pilihan. Hanya nilai yang dihitung ulang dari 110 jawaban lengkap pada paket yang ditetapkan server yang ikut. Timer 100 menit dengan toleransi pengiriman 30 detik. Soal dan pembahasan tersedia pada aplikasi belajar, sehingga ini bukan ujian terkendali. Skor biasa dan pilot tidak diimpor ke peringkat terverifikasi.
- Alias acak atau username pilihan, posisi dan nilai ditampilkan ke peserta yang login. Kelompok mengikuti incaran saat ini, termasuk untuk perbandingan dengan awal hari. Peringkat seri memakai rank yang sama. Persentase menyatakan proporsi peserta berskor lebih rendah. Minggu dimulai Senin WIB. Menghapus skor peringkat tidak mengubah riwayat latihan atau tryout pribadi.

## Posisi komunitas

Papan nasional juga menampilkan posisi pribadi dari riwayat lengkap yang tersinkron. Setiap akun dihitung satu kali berdasarkan skor terbaik yang masih tersimpan dalam riwayat (maksimal 10 entri). Hasil kosong, bertanggal masa depan, atau tidak konsisten dengan ringkasan 110 jawaban dikeluarkan. Ini bukan validasi ulang jawaban pada server. Posisi seri sama. Riwayat privat tidak dimasukkan ke kelompok formasi atau tabel terverifikasi.

Mulai lima peserta, API mengirim jumlah peserta per skor total dan per rentang, serta posisi pribadi pemanggil. Tabel menampilkan satu baris per peserta. Nomor anonim mengikuti urutan baris dan tidak terikat ke akun. Untuk skor seri, tanda “Kamu” muncul di samping username sendiri atau pada baris anonim pertama di posisi tersebut. Nama akun, email, ID akun dan rincian jawaban tidak ditampilkan. Skor unik masih bisa dikenali oleh orang yang sudah mengetahui nilai peserta. Data diperbarui setiap 60 detik selama halaman terlihat, ketika halaman kembali aktif, atau saat tombol Perbarui ditekan.

## Profil leaderboard dan badge

Profil anonim secara default. Peserta bisa mengaktifkan username di panel Profil leaderboard. Pilihan ini berlaku untuk skor lama dan baru pada kedua tabel, termasuk filter formasi. Alias yang dimulai dengan @ menandakan persetujuan untuk tampil. Username unik memakai huruf kecil, angka dan garis bawah sepanjang 3–20 karakter, diawali huruf. Kembali anonim mengganti alias dengan kode acak dan melepas username lama. Profil ini terpisah dari akun login.

Badge dihitung ulang sesuai periode dan kelompok. Top 3 dan Top 10 mengikuti nomor peringkat. Top 10% memakai batas jumlah peserta dibagi sepuluh, dibulatkan ke atas. Peserta seri mendapat badge yang sama. Beberapa badge bisa muncul sekaligus.

## Pemberitahuan setelah login

Akun yang dibuat sebelum rilis profil pada 18 Desember 2026 pukul 15.50.29 WIB mendapat pengenalan leaderboard setelah login berhasil. Penanda login berlaku 10 menit dalam tab yang sama dan sekali pakai. Akses belajar dan akun diperiksa ulang. Pilihan username atau anonim disimpan di skd_alias dan berlaku lintas perangkat. Alias otomatis berawalan Peserta belum berarti pengguna memilih. Alias pilihan anonim berawalan Anonim. Nanti saja menunda hingga login berikutnya.

Pengingat formasi di dialog menuju perbandingan incaran tersimpan atau pencarian. FAQ BPK 2026 bagian 1.2.2 menjelaskan jumlah pelamar sementara per jabatan tidak tersedia. Kuota adalah jumlah posisi.

## Peminat di Belajar SKD

Setiap kartu menampilkan jumlah akun unik yang saat ini menyimpan kelompok formasi tersebut, termasuk akun sendiri. Satu akun boleh menyimpan beberapa kelompok. Total per kelompok dimuat saat membuka halaman Formasi dan diperbarui dari server setelah menyimpan atau menghapus incaran tersebut. Identitas peminat lain tidak dikirim. Jika data gagal dimuat, jumlah ditandai belum tersedia. Angka ini tidak mewakili pendaftaran resmi SSCASN.

## Arsip hasil integrasi SKD dan SKB tahun 2024

Firecrawl digunakan untuk menelusuri pengumuman instansi dan membuka lampiran resmi. Tautan dan SHA-256 untuk setiap berkas ada di [manifest sumber](../scripts/skd-sources.json). Arsip mencakup sebagian kelompok hasil 2024. Perubahan setelah versi tiap lampiran dapat memengaruhi hasil. Angka menggambarkan status kelulusan dalam dokumen, tanpa verifikasi pengangkatan.

| Sumber 2024 | Kelompok arsip | Formasi 2026 dengan pembanding |
| --- | ---: | ---: |
| BIN | 113 | 4 |
| BPK | 49 | 20 |
| BPKP | 15 | 6 |
| BPS | 118 | 0 |
| Kejaksaan | 48 | 7 |
| Kemenkumham Sulawesi Tengah | 1 | 0 |
| KKP | 65 | 4 |
| Kemenkes | 1.315 | 17 |
| Kemenkeu | 53 | 2 |
| Kemendikbudristek | 3.512 | 77 di Kemdiktisaintek dan 9 di Kemendikdasmen |
| Kementan | 622 | 51 |
| Mahkamah Agung | 29 | 4 |

Untuk BIN, [Lampiran III hasil seleksi](https://www.bin.go.id/Karir/Detail_Karir?x=4DF641FA-5D19-4E37-AFDA-6B3D9FFA4CEC) memuat rincian nilai. [Pengumuman pascasanggah](https://www.bin.go.id/Karir/Detail_Karir?x=74510F4F-229E-4363-BA99-B8E933FABF4C) tanggal 22 Januari 2025 bagian 2b menyatakan hasil akhir tetap. Dari kelompok yang memenuhi validasi, 230 peserta lulus. Empat kelompok dapat dipadankan dengan katalog 2026.

[Pengumuman KKP B.157/SJ.3/KP.320/II/2025](https://sdmao.kkp.go.id/article/pengumuman/pengumuman-hasil-pengolahan-nilai-kembali-pengadaan-cpns-kkp-ta-2024/detail/) menautkan Lampiran I di Google Drive. Gunakan dokumen pengolahan ulang nilai ini sebagai 12.pdf. Sebanyak 184 lulusan masuk dalam 65 kelompok yang lolos pemeriksaan. Empat kelompok di halaman 45, 48, 198 dan 265 memiliki jabatan, lokasi dan jenis yang sama dengan katalog 2026. Daftar pendidikan berubah sehingga semuanya ditandai serupa.

BPS belum memiliki padanan yang memenuhi seluruh syarat. Lampiran daerah Kemenkumham tidak dipetakan ke KemenHAM, Kemenkum atau Kemenimipas. Lampiran rinci untuk Kemenag dan Kemenhut belum berhasil diakses. Belum ada rincian hasil akhir yang bisa diverifikasi untuk BGN, BSSN, Kemendukbangga/BKKBN, Kemenkop, Kemlu dan Polri.

Rata-rata memakai total SKD mentah peserta berkode P/L dan variasi kelulusan yang didukung parser, dibagi jumlah lulusan. Skor diperiksa terhadap kolom konversi pada baris yang sama. Kelompok hanya disertakan jika jumlah skor dan jumlah yang lulus cocok dengan kedua angka pada rekap dan ada sedikitnya satu lulusan. Satu lulusan berarti nilai rata-rata sama dengan nilai orang tersebut. Arsip hanya berisi agregat dan deskripsi formasi. Simpan PDF dan data per peserta di luar repositori.

Untuk membangun ulang, siapkan PyMuPDF dan simpan setiap PDF sesuai kunci manifest (misalnya 3post.pdf). Jalankan `python3 scripts/compile-skd-history.py /lokasi/pdf` dari root. Skrip memeriksa hash, mengenali dua tata letak Panselnas, lalu menulis arsip dan indeks pembanding. Arsip dimuat ketika panel dibuka. Pembanding BPK tetap mengikuti pemeriksaan khusus di atas.

Pencocokan otomatis mensyaratkan satu kelompok dengan jabatan, jenis, unit dan setidaknya satu kualifikasi pendidikan yang sesuai. Ada normalisasi nama lokasi Kejaksaan dan MA, singkatan prodi serta jalur unit kampus pendahulu Kemdiktisaintek. Perbedaan unit, instansi pendahulu atau daftar jurusan ditandai sebagai kelompok serupa. Satu kelompok lama dapat membandingkan beberapa formasi baru. Hindari menjumlahkan lulusan dari kartu 2026. Nilai historis tidak menentukan ambang resmi atau peluang kelulusan.

### Peninjauan unit Kemenkes dan Kemendikdasmen

Daftar [padanan yang ditinjau](../scripts/skd-reviewed-units.json) menghubungkan ID formasi dengan kunci dokumen dan halaman rekap. Seluruhnya berlabel kelompok serupa. Pemeriksaan memakai arsip 2024 yang sudah ada dan tidak menambah jumlah lulusan.

- Dari 203 kandidat Kemenkes, 17 memiliki rumah sakit, direktorat medik dan keperawatan, jabatan, jenis dan pendidikan yang sama. Nama kelompok staf medis (KSM) 2024 berbeda dari departemen 2026. Nilai ini hanya untuk pembanding di tingkat rumah sakit. Penempatan pada RSUD lain dan unit yang belum jelas tidak disertakan.
- Dari 19 kandidat Kemendikdasmen, 9 memiliki nama unit akhir, jabatan dan jenis yang sama serta irisan pendidikan dengan data Kemendikbudristek. Sepuluh kandidat lain berbeda subunit. Dua formasi merujuk kelompok yang sama pada halaman 18099 sehingga 9 formasi menggunakan 8 kelompok historis.
- Pencarian Firecrawl lanjutan untuk 13 instansi lain menghasilkan empat pembanding KKP. Dua belas instansi masih belum punya padanan terverifikasi. Pengumuman formasi, hasil administrasi dan hasil SKD sebelum SKB tidak dapat digunakan untuk menghitung rata-rata lulusan akhir.
