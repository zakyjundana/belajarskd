# Analitik Belajar SKD

## Rilis

Gunakan alur backup dan migrasi D1 di pages-d1-operations.md. Periksa urutan semua migrasi, termasuk 0010 untuk newsletter, sebelum menerapkan 0011_site_analytics.sql. Periksa preview lebih dulu. Jika riwayat belum sesuai, selesaikan rekonsiliasi sebelum rilis. Siapkan ANALYTICS_ADMIN_USER_IDS pada setiap environment Pages untuk ID akun pemilik laporan, dipisahkan koma. Tanpa daftar tersebut API menolak akses. Jangan menaruh ID di repo.

Setelah deploy, login sebagai admin di /admin/analytics. Uji sumber lewat tautan bertanda di tab baru, klik beranda, dan hasil tryout yang memenuhi ambang. Cek laporan setelah memperbarui halaman. Jangan melakukan pembayaran dalam tes.

## Tautan untuk dibagikan

- Instagram — https://belajarskd.pages.dev/?utm_source=instagram
- Threads — https://belajarskd.pages.dev/?utm_source=threads
- WhatsApp — https://belajarskd.pages.dev/?utm_source=whatsapp
- Newsletter — https://belajarskd.pages.dev/?utm_source=newsletter

## Membaca laporan

Periode berdasarkan hari kalender WIB, termasuk hari ini. Pengumpulan dimulai saat fitur aktif. Kunjungan adalah sesi per tab yang dimulai dari aplikasi, akun, halaman newsletter, atau blog. Sesi baru setelah 30 menit tanpa aktivitas terpantau atau pergantian kanal. UTM sumber diutamakan, termasuk pada parameter next setelah redirect ke login. Tanpa UTM gunakan domain perujuk eksternal. Situs tidak dikenal masuk Lainnya. Tanpa petunjuk baru pertahankan sumber sesi atau gunakan Langsung / tidak diketahui. Sumber tidak dilacak lintas perangkat. Sesi publik merupakan estimasi, bisa termasuk bot dan bisa kurang akibat pemblokiran, kegagalan jaringan, DNT atau GPC.

Kartu tercatat ketika minimal separuh terlihat menurut IntersectionObserver. Klik kartu juga membuktikan tayangan bila event tayangan tidak diterima. Rasio klik = akun unik yang klik kartu dibagi akun unik yang melihat kartu. Klik beranda hanya masuk metrik beranda dan total akun yang mengeklik Trakteer. Data klik tidak membuktikan donasi. Satu akun bisa muncul di dua kanal dan dihitung sekali untuk total. Total klik kartu mencakup pengulangan.

Tabel site_analytics menyimpan hitungan harian per kanal dan jenis event. Kunjungan tidak menyimpan identitas. Untuk interaksi dukungan, server memakai pseudonim HMAC dari ID akun dengan SESSION_SECRET. Rotasi secret mengubah pseudonim. Sistem tidak menyimpan URL, IP, email, skor atau ID akun mentah di tabel ini. Data lebih lama dari 90 hari dibersihkan saat event berikutnya masuk. Pembatasan trafik memakai mekanisme rate limit aplikasi. Tidak ada SDK pihak ketiga.
