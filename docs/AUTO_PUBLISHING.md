# Auto-publishing artikel Belajar SKD 2026

## Cara kerja

1. Naskah Markdown berada di `content/articles/`, satu file untuk satu artikel.
2. GitHub Actions berjalan setiap hari pukul **08.17 WIB (Asia/Jakarta)**.
3. Hanya artikel dengan tanggal publikasi sama dengan atau lebih awal dari tanggal Jakarta saat workflow berjalan yang dibuat menjadi halaman publik.
4. Workflow memperbarui `blog/index.html`, halaman artikel, `blog/feed.xml`, dan `sitemap.xml`.
5. Jika ada halaman baru, workflow commit hasil publikasi ke branch `main`.
6. Repository sudah terhubung ke Cloudflare Pages dengan automatic deployments pada push ke `main`; push dari GitHub Actions itu otomatis membangun Production. Tidak perlu Deploy Hook atau token Cloudflare tambahan.

URL artikel: `/blog/<slug>/`. Halaman indeks: `/blog/`.

## Tes manual sebelum jadwal aktif

1. Pastikan PR sudah di-merge ke `main`, karena GitHub hanya menjalankan jadwal dari default branch.
2. Buka tab **Actions** di repository.
3. Pilih workflow **Publish scheduled SKD articles**.
4. Klik **Run workflow** dan biarkan `dry_run` tercentang.
5. Untuk simulasi tanggal, isi `preview_date` dengan format `YYYY-MM-DD`. Tanggal masa depan hanya diizinkan saat dry-run.
6. Periksa log untuk melihat jumlah artikel yang akan diterbitkan. Dry-run tidak commit dan tidak memicu deployment.

Untuk publikasi manual sungguhan, matikan `dry_run` dan kosongkan `preview_date`. Workflow akan membuat halaman yang tanggal tayangnya sudah tiba lalu melakukan push ke `main`.

## Pemeliharaan konten

Tambahkan satu file `.md` ke `content/articles/`. Pertahankan metadata: `Tanggal`, `Kategori`, `Estimasi baca`, `Slug`, `Keyword utama`, `SEO title`, `Meta description`, `Excerpt`, `## Isi artikel`, dan `**CTA:**`. Tanggal menggunakan nama bulan Bahasa Indonesia, misalnya `10 Desember 2026`.

Jangan mengubah tanggal artikel yang sudah terbit tanpa memeriksa efek URL dan sitemap. Workflow idempotent: menjalankan ulang pada tanggal yang sama tidak membuat halaman duplikat.

## Catatan operasional

- Workflow harus berada di default branch `main` sebelum jadwal berjalan.
- Jadwal 08.17 WIB menghindari menit tepat jam, tetapi GitHub dapat menunda eksekusi saat beban tinggi.
- Jika workflow gagal, periksa log pada tab Actions. Menjalankan ulang dengan `dry_run` tercentang aman untuk diagnosis.
- `SITE_URL` saat ini `https://belajarskd.pages.dev`, domain Production aktif. Alamat lama `belajar-skd-2026.pages.dev` hanya dipertahankan sebagai redirect 308, jadi jangan dipakai untuk canonical, sitemap, atau feed. Perbarui di workflow bila domain Production berubah.
- Belum ada CMS/editor admin. Artikel dikelola melalui Markdown di GitHub.
