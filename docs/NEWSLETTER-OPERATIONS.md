# Newsletter operations runbook

Prosedur operasional untuk mengaktifkan sistem newsletter setelah PR #74 di-merge. **Semua langkah di bawah butuh izin eksplisit pemilik.** Selama izin belum diberikan: `NEWSLETTER_ENABLED=false`, `NEWSLETTER_SEND_ENABLED=false`, `NEWSLETTER_SCHEDULER_ENABLED=false`, `NEWSLETTER_DRY_RUN=true`, `PAYMENTS_ENABLED=false`, dan tidak ada cron yang memanggil scheduler.

Aturan D1 (backup, pemulihan, Time Travel, dan drill) mengikuti [pages-d1-operations.md](pages-d1-operations.md). Runbook ini melengkapinya untuk newsletter dan tidak pernah menyarankan impor ke database aktif, `DROP`, atau penulisan manual ke `d1_migrations`.

## 0. Preflight konfigurasi (read-only)

```bash
node scripts/newsletter-ops-check.mjs --env-file docs/newsletter-env.example
```

Skrip hanya mencetak boolean flag, angka kuota, dan pesan kesalahan — nilai secret tidak pernah ditampilkan. Untuk memeriksa konfigurasi Cloudflare tanpa menyalin secret ke file, set variabel di shell lalu jalankan tanpa `--env-file`.

Kesalahan yang membuat preflight gagal (semuanya juga menghentikan pengiriman di runtime sebelum klaim atau panggilan provider):

- `NEWSLETTER_SEND_ENABLED=true` tanpa `NEWSLETTER_ENABLED=true`
- pengiriman nyata (`DRY_RUN=false`) tanpa `RESEND_API_KEY` + `EMAIL_FROM`
- `NEWSLETTER_ENABLED=true` tanpa `NEWSLETTER_TOKEN_SECRET` maupun `SESSION_SECRET`
- `NEWSLETTER_SCHEDULER_ENABLED=true` dengan secret scheduler < 16 karakter
- `NEWSLETTER_DAILY_QUOTA` bukan bilangan bulat 1..100000 (mis. `abc`, `10.5`, `1e2`)
- `NEWSLETTER_TRANSACTIONAL_RESERVE` bukan bilangan bulat 0..100000, atau ≥ `NEWSLETTER_DAILY_QUOTA`

Override kuota internal hanya boleh menurunkan batas; nilai override yang tidak valid juga memblokir pengiriman.

## 1. Migrasi selektif 0010 dan 0011

Konteks ledger berbeda per environment:

- **Preview (`belajar-skd-payments`)**: ledger sudah `0001–0009`, **termasuk 0008** (redeem sudah ada).
- **Produksi (`belajar-skd-production`)**: ledger `0001–0007` + `0009`; **0008 (redeem) sengaja ditunda** sehingga objek redeem belum ada.

Guardrail `scripts/d1-ops.mjs` tidak diubah dan akan menolak `migrate` selama riwayat belum lengkap — itu disengaja. 0010 (objek newsletter) dan 0011 (`newsletter_quota_usage` untuk hitungan email transaksional harian) diterapkan manual dan terpisah, hanya setelah backup terverifikasi. Jangan memakai `wrangler migrations apply` dan jangan menulis ke `d1_migrations`.

### 1.1 Verifikasi lokal (sudah dijalankan di lingkungan terisolasi)

`node --test tests/newsletter-migration.test.mjs` dan `node --test tests/newsletter-quota.test.mjs` membuktikan pada SQLite lokal:

- 0010 dan 0011 terpasang di atas 0001–0007 + 0009 tanpa 0008, dan tidak membuat objek `redeem_*`.
- 0010 dan 0011 juga terpasang di atas ledger Preview `0001–0009` termasuk 0008, tanpa konflik dengan objek redeem.
- Baris lama (`users`, `auth_sessions`, `auth_tokens`, `user_learning_progress`, `skd_attempts`, `skd_targets`, `skd_alias`) identik sebelum dan sesudah.
- Tidak ada tabel/index/view non-newsletter yang dibuat, diubah, atau dihapus.
- Menjalankan file dua kali aman (`IF NOT EXISTS`).
- Tidak ada subscriber otomatis; view `newsletter_audience` dan tabel `newsletter_quota_usage` kosong.
- Skema preview yang sudah punya 0008 juga menerima 0010 dan 0011.

### 1.2 Prosedur produksi (butuh izin pemilik)

Semua perintah dijalankan operator di mesin tepercaya dengan env `CLOUDFLARE_ACCOUNT_ID` dan `CLOUDFLARE_API_TOKEN` yang punya izin D1. Ganti `<db>` dengan nama tepat: `belajar-skd-payments` (preview) atau `belajar-skd-production` (produksi). Jalankan di luar jam ramai karena ekspor bisa mengganggu query.

1. **Backup terverifikasi** lewat workflow yang ada, mode `backup-only`, target `preview` lalu `production`. Workflow ini mengekspor SQL, mengenkripsi, dan memverifikasi hasilnya. Jangan lanjut bila langkah itu tidak sukses. Catat `bookmark.json` dan nama artefak terenkripsi.
2. **Konfirmasi target dan titik pemulihan dengan pemilik** sebelum menyentuh apa pun: nama database, environment (preview/produksi), dan artefak backup yang menjadi titik pemulihan. Periksa target:
   ```bash
   wrangler d1 list --json | jq -r '.[] | [.name, .uuid] | @tsv'
   wrangler d1 execute <db> --remote --command "SELECT name FROM d1_migrations ORDER BY id" --json
   ```
   Prasyarat ledger per environment:
   - **Preview (`belajar-skd-payments`, UUID `9888a45f-9247-4028-b4a7-44342e0a80b1`)**: ledger `0001–0009` **termasuk 0008**; objek `redeem_*` memang ada. Jangan abort hanya karena 0008.
   - **Produksi (`belajar-skd-production`)**: ledger `0001–0007` + `0009`, **tanpa 0008**; objek `redeem_*` memang belum ada. Abort bila 0008 muncul atau urutan lain tidak diharapkan.

   Pada keduanya, ledger sebelum migrasi tidak boleh memuat 0010/0011.
3. **Terapkan selektif** (hanya file ini, bukan `wrangler migrations apply`):
   ```bash
   wrangler d1 execute <db> --remote --file migrations/0010_newsletter.sql
   wrangler d1 execute <db> --remote --file migrations/0011_newsletter_quota_usage.sql
   ```
4. **Validasi**:
   ```bash
   wrangler d1 execute <db> --remote --command \
     "SELECT type, name FROM sqlite_master WHERE name LIKE 'newsletter_%' OR name LIKE 'idx_newsletter_%' ORDER BY type, name" --json
   wrangler d1 execute <db> --remote --command \
     "SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM newsletter_subscribers) AS subscribers, (SELECT COUNT(*) FROM newsletter_quota_usage) AS quota_rows" --json
   wrangler d1 execute <db> --remote --command "PRAGMA foreign_key_check" --json
   ```
   Yang diharapkan: **8 tabel** (`newsletter_subscribers`, `newsletter_campaigns`, `newsletter_deliveries`, `newsletter_events`, `newsletter_suppressions`, `newsletter_consent_logs`, `newsletter_acquisition`, `newsletter_quota_usage`), **1 view** (`newsletter_audience`), dan **9 indeks eksplisit** `idx_newsletter_*`. Semua tabel newsletter harus 0 baris (`subscribers = 0`, `quota_rows = 0`), `PRAGMA foreign_key_check` kosong, dan hitungan tabel lama (termasuk `users`) sama dengan sebelum migrasi. Di Preview yang sudah punya 0008, pastikan `redeem_batches`, `redeem_codes`, dan `redeem_events` tetap ada beserta hitungannya; di produksi yang belum, objek redeem memang belum ada.
5. **Rekonsiliasi ledger**: jangan menulis apa pun ke `d1_migrations` secara manual tanpa persetujuan pemilik. Ledger akan direkonsiliasi terpisah saat 0008 diaktifkan nanti; sampai saat itu guardrail tetap menolak `migrate` dan itu benar.
6. **Rollback / pemulihan bila validasi tidak sesuai** — ikuti `docs/pages-d1-operations.md`, jangan mengimpor backup ke database aktif dan jangan `DROP` objek:
   - Hentikan semua penulisan dan pengiriman: `NEWSLETTER_ENABLED=false`, `NEWSLETTER_SEND_ENABLED=false`, `NEWSLETTER_SCHEDULER_ENABLED=false`, **`NEWSLETTER_DRY_RUN=true`** (dry-run wajib `true` selama rollback), `PAYMENTS_ENABLED=false`.
   - Jangan deploy perubahan aplikasi yang bergantung pada skema baru.
   - **Simulasi terisolasi dulu**: di mesin tepercaya, direktori privat kosong dengan `umask 077`, dekripsi artefak (`gpg --output snapshot.tar --decrypt snapshot.tar.gpg`, ekstrak `backup.sql` + `bookmark.json`) lalu impor ke database D1 **disposable** yang kosong (`wrangler d1 execute <disposable-db> --remote --file=backup.sql` dengan config pencocokan eksplisit). Verifikasi skema, jumlah baris, integritas, foreign key, dan perilaku aplikasi di sana. Hapus plaintext sementara dengan aman; jangan pernah commit data atau mencetaknya ke log CI.
   - **Konfirmasi target dan recovery point dengan pemilik**. Catat juga bookmark baru dan pertahankan data saat ini sebelum tindakan apa pun.
   - **Restore ke database live hanya setelah persetujuan pemilik** memakai Time Travel: cek retensi dengan `wrangler d1 time-travel info <database> --timestamp=<UTC>`, lalu `wrangler d1 time-travel restore <database> --bookmark=<verified-bookmark>`. Ini mengganti state live; simpan bookmark sebelumnya untuk undo. Untuk pemulihan selektif, rekonsiliasi baris dari impor terisolasi, bukan dari impor langsung ke database aktif.
   - **Verifikasi data setelah restore**: cek akun, progres, dan bahwa sesi yang perlu dicabut memang tidak berlaku lagi, sebelum menulis dilanjutkan. Karena 0010/0011 aditif dan semua flag masih mati, fix-forward lebih disarankan daripada restore.
   Referensi: [Cloudflare D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/).

## 2. Konfigurasi Resend (placeholder)

Belum ada yang diisi. Nilai di bawah adalah placeholder; isi hanya setelah izin.

| Variabel | Nilai | Catatan |
| --- | --- | --- |
| `RESEND_API_KEY` | sudah ada untuk email transaksional | Dipakai ulang; jangan buat kunci kedua. Jangan pernah commit. |
| `EMAIL_FROM` | sudah ada | Format `Belajar SKD <no-reply@domain>`; alamat pengirim harus di domain terverifikasi. |
| `EMAIL_REPLY_TO` | sudah ada | Balasan masuk ke inbox pemilik. |
| `PUBLIC_APP_URL` | `https://belajarskd.pages.dev` | Basis tautan email. |
| `RESEND_WEBHOOK_SECRET` | `whsec_…` dari dashboard Resend | Wajib format `whsec_`; disimpan sebagai secret Pages. |
| `NEWSLETTER_DAILY_QUOTA` | `100` di Free | Batas bersama email newsletter + transaksional per hari UTC. |
| `NEWSLETTER_TRANSACTIONAL_RESERVE` | `20` | Slot harian yang disisihkan untuk verifikasi/reset. |

### Domain

- Gunakan domain yang sama dengan email transaksional. Bila pengiriman diletakkan di subdomain (mis. `mail.belajarskd.pages.dev`), tetap perlu record SPF, DKIM, dan DMARC, dan `EMAIL_FROM` harus memakai domain itu.
- Cek `RESEND_API_KEY` sudah dapat mengirim dari domain tersebut (status domain *Verified* di dashboard Resend). Jangan mengubah DNS tanpa izin pemilik.

### Webhook

- URL: `https://belajarskd.pages.dev/api/webhooks/resend` (Preview: URL Preview sesuai deployment).
- Event wajib: `email.delivered`, `email.bounced`, `email.complained`, `email.failed`, `email.delivery_delayed`.
- Secret signing ditampilkan Resend sebagai `whsec_…`; simpan ke `RESEND_WEBHOOK_SECRET` di environment target. Handler memverifikasi Svix (toleransi 5 menit) dan idempoten per `svix-id`.
- Bounce/complaint menambah suppression dan mengubah subscriber menjadi `unsubscribed`. Email transaksional tidak terpengaruh karena memakai `functions/_lib/email.js`.

### Unsubscribe & header

- Footer email: `https://belajarskd.pages.dev/newsletter.html?token=…` (halaman preferensi, hanya membaca status).
- Header: `List-Unsubscribe: <https://belajarskd.pages.dev/api/newsletter/unsubscribe?token=…>` dan `List-Unsubscribe-Post: List-Unsubscribe=One-Click`; POST tanpa login, idempoten, GET hanya redirect.
- Token memuat `subscriberId` dan `deliveryId` bertanda tangan; tidak pernah ditulis ke log.

### Kuota bersama dengan email verifikasi/reset

Resend Free memberi 3.000 email/bulan dan **100/hari (UTC)** yang dipakai bersama email verifikasi, reset password, dan newsletter. Anggaran newsletter dihitung ketat:

```
allowance newsletter = min(NEWSLETTER_DAILY_QUOTA, override) - NEWSLETTER_TRANSACTIONAL_RESERVE - email transaksional terkirim hari ini
```

- Validasi dilakukan satu tempat (`functions/_lib/newsletter-config.js`) dan dipakai runtime, overview admin, serta preflight. Nilai tidak valid (mis. `NEWSLETTER_DAILY_QUOTA=abc`) menghentikan pengiriman sebelum klaim delivery atau panggilan provider, di jalur manual, scheduler, maupun override.
- `NEWSLETTER_TRANSACTIONAL_RESERVE` (default 20) tidak bisa dilewati override; override hanya bisa menurunkan batas. Jika reserve ≥ kuota, preflight gagal dan pengiriman diblokir.
- Email transaksional **tidak pernah** ditahan, ditunda, atau ditolak oleh logika newsletter. Setiap pengiriman verifikasi/reset menaikkan penghitung `newsletter_quota_usage` (tabel dari migrasi 0011) secara best-effort; kegagalan menulis penghitung diabaikan.
- Delivery newsletter yang sudah diterima provider hari ini tetap dihitung walau statusnya kemudian menjadi `bounced` atau `complained`; klaim `processing` yang masih aktif dihitung sekali per baris.
- Pemakaian transaksional dan reservasi newsletter dibaca ulang dalam satu snapshot SQL menjelang setiap pengiriman, sehingga email verifikasi/reset yang masuk di tengah batch langsung mengurangi sisa anggaran dan menghentikan batch pada batas yang benar.
- Biarkan `NEWSLETTER_DAILY_QUOTA=100` selama di Free. Saat naik ke Pro ($20/bulan), kuota bisa dinaikkan setelah persetujuan biaya; naikkan juga reserve bila volume verifikasi/reset ikut naik.

Batas jaminan yang perlu diketahui:

- Reserve adalah angka statis, bukan pantauan real-time. Lonjakan email verifikasi/reset melebihi reserve dalam satu hari bisa membuat total pemakaian menyentuh batas 100/hari Resend; Resend akan menolak sisanya dengan 429 (newsletter memperlakukannya sebagai retryable, email transaksional tetap dicoba lebih dulu oleh pengguna).
- Penghitung transaksional hanya mencatat pengiriman yang lewat aplikasi ini sejak 0011 terpasang; pengiriman lain di akun Resend yang sama atau sebelum deploy tidak terlihat.
- Jika tabel/penghitung tidak bisa dibaca, hanya reserve statis yang berlaku (`transactionalUsageAvailable: false` di overview).
- Tidak ada jaminan keras tingkat provider selain kuota Resend sendiri; monitor dashboard Resend dan naikkan reserve bila perlu.

## 3. Scheduler nonaktif

- Default: `NEWSLETTER_SCHEDULER_ENABLED=false` → endpoint `POST /api/newsletter/scheduler/tick` menjawab 404.
- Tidak ada cron di repo yang memanggil endpoint ini.
- Saat diaktifkan nanti: set `NEWSLETTER_SCHEDULER_SECRET` ≥ 16 karakter acak, aktifkan flag, sambungkan pemicu (mis. workflow terjadwal) dengan header `Authorization: Bearer <secret>`, dan pastikan secret hanya tersimpan di environment Pages/secret store.
- Selama pengiriman masih terkunci (`NEWSLETTER_SEND_ENABLED=false` atau `DRY_RUN=true`), tick hanya rehearsal: baris ditandai `dry_run`, status campaign tidak berubah, tidak ada panggilan provider. Konfigurasi kuota yang tidak valid tetap membuat tick menjawab 503 tanpa menyentuh campaign.
- Bukti lokal: `node --test tests/newsletter-ops.test.mjs` (mode terkunci: nol panggilan provider), `tests/newsletter-quota.test.mjs` (validasi ketat, cadangan kuota, hitungan bounce), dan `tests/newsletter-delivery.test.mjs` (scheduler multi-batch saat pengiriman nyata dengan provider stub).

## 4. Urutan aktivasi bertahap (butuh izin di setiap langkah)

1. Migrasi 0010 dan 0011 (bagian 1.2).
2. Isi env admin + token + webhook; semua switch tetap `false`/`true`.
3. `NEWSLETTER_ENABLED=true` → uji panel akun dan `/newsletter.html` di Preview.
4. Buat draft di dashboard, jalankan dry-run, periksa preview dan angka.
5. Hanya setelah izin: `NEWSLETTER_SEND_ENABLED=true` dan `NEWSLETTER_DRY_RUN=false` → pengiriman nyata.
6. Hanya setelah izin: `NEWSLETTER_SCHEDULER_ENABLED=true` + pemicu.

Rollback di setiap langkah (langsung berlaku tanpa deploy): `NEWSLETTER_SEND_ENABLED=false`, `NEWSLETTER_SCHEDULER_ENABLED=false`, **`NEWSLETTER_DRY_RUN=true`**, lalu `NEWSLETTER_ENABLED=false`; `PAYMENTS_ENABLED` tetap `false`. Jangan pernah menghapus consent/suppression saat rollback. Bila insiden melibatkan data, ikuti prosedur pemulihan di bagian 1.2.6 (backup terverifikasi, simulasi terisolasi, persetujuan pemilik, verifikasi data dan pencabutan sesi).
