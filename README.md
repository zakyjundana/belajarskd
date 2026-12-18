# Belajar SKD

**Kandidat beta latihan mandiri.** Skor TKP memakai rubrik editorial. Bank masih menunggu validasi ahli independen dan kalibrasi empiris. Lihat [syarat rilis beta #61 dan validasi penuh](docs/rilis-beta-61.md).

Website belajar mandiri untuk persiapan Seleksi Kompetensi Dasar (SKD) CPNS. Materi, latihan, tryout, dan riwayat progres dikelola dalam satu aplikasi yang berjalan di Cloudflare Pages.

## Fitur

- Materi dan latihan per topik TWK, TIU, dan TKP.
- Tryout 110 soal dengan durasi simulasi 100 menit.
- Bank soal modular: batch editorial 01 dan batch editorial 02.
- Akun pengguna dengan verifikasi email dan pemulihan kata sandi.
- Progres latihan dan riwayat tryout tersimpan lokal, lalu disinkronkan ke akun untuk pemulihan lintas perangkat saat pengguna masuk.
- Artikel panduan di `/blog/` dengan publikasi terjadwal.

## Arsitektur

- **Frontend:** `index.html`, `assets/`, dan file JavaScript di `question-bank/`.
- **Backend:** Cloudflare Pages Functions di `functions/`.
- **Database:** Cloudflare D1 untuk akun, sesi, event operasional, dan progres belajar.
- **Migrations:** SQL forward-only bernomor di `migrations/`.
- **Tests:** Node.js built-in test runner di `tests/`.
- **Publishing:** GitHub Actions untuk audit/test dan publikasi artikel terjadwal.

## Cloudflare Pages

- Project: `belajarskd`
- Production branch: `main`
- Root directory: `/`
- Build command: kosong (static assets dan Pages Functions)
- Build output directory: `/`
- Preview deployments: aktif untuk branch non-production

Push ke `main` memicu Production deployment. Push ke branch lain membuat Preview deployment.

Website Production: https://belajarskd.pages.dev

## Licensing and open-source policy

- Software code owned by the project: [MIT License](LICENSE).
- Educational question bank, answer keys, explanations, study materials, and editorial content are separate from the software license. Reuse is allowed only where the item's source license or written permission permits it; see [CONTENT-LICENSE.md](CONTENT-LICENSE.md).
- Content provenance categories, required source metadata, and clearance rules are documented in [CONTENT-PROVENANCE.md](CONTENT-PROVENANCE.md).
- Third-party dependencies and media remain under their own licenses and terms.
- User data, credentials, secrets, and production database contents are never open-source assets.

## Redeem access

The purchase-based manual redeem foundation is documented in [docs/REDEEM_SYSTEM.md](docs/REDEEM_SYSTEM.md). It is separate from voluntary donations and requires the server-side `REDEEM_ADMIN_USER_IDS` allowlist before an admin can issue codes. Do not enable sales until the migration and Preview verification are complete.

## Menjalankan pemeriksaan lokal

Gunakan Node.js 22 atau lebih baru. Repository tidak membutuhkan paket npm tambahan untuk test runner bawaan.

```bash
npm test
npm run audit:questions
```

`npm test` menjalankan regresi aplikasi, API, otorisasi, dan bank soal. `npm run audit:questions` membuat ringkasan struktur bank, distribusi TWK/TIU/TKP, keunikan prompt, pemerataan posisi kunci, cakupan penjelasan per opsi, serta pengulangan rationale.

Audit membedakan **kesalahan struktural** (menggagalkan command) dari **catatan editorial** (ditampilkan untuk ditinjau, tidak otomatis mengubah kunci jawaban).

## Publikasi artikel terjadwal

- Sumber artikel: `content/articles/*.md`
- Workflow: `.github/workflows/publish-scheduled-articles.yml`
- Workflow berjalan setiap hari pukul 08:17 WIB (Asia/Jakarta).
- Halaman di `/blog/` dibuat ketika tanggal publikasi artikel sudah tiba.
- Cloudflare Pages otomatis deploy saat workflow mengirim commit hasil publikasi ke `main`.

## Pembayaran

Integrasi donasi/pembayaran disimpan dalam codebase untuk kemungkinan penggunaan di masa depan, tetapi **transaksi saat ini dinonaktifkan**. Konfigurasi Production dan Preview menggunakan `PAYMENTS_ENABLED=false` dan `KLIKQRIS_MODE=sandbox`. Jangan mengaktifkan pembayaran live tanpa keputusan platform dan verifikasi konfigurasi baru.
