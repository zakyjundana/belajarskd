# Newsletter operations runbook

Prosedur operasional untuk mengaktifkan sistem newsletter setelah PR #74 di-merge. **Semua langkah di bawah butuh izin eksplisit pemilik.** Selama izin belum diberikan: `NEWSLETTER_ENABLED=false`, `NEWSLETTER_SEND_ENABLED=false`, `NEWSLETTER_SCHEDULER_ENABLED=false`, `NEWSLETTER_DRY_RUN=true`, dan tidak ada cron yang memanggil scheduler.

## 0. Preflight konfigurasi (read-only)

```bash
node scripts/newsletter-ops-check.mjs --env-file docs/newsletter-env.example
```

Skrip hanya mencetak boolean flag dan peringatan — nilai secret tidak pernah ditampilkan. Untuk memeriksa konfigurasi Cloudflare tanpa menyalin secret ke file, set variabel di shell lalu jalankan tanpa `--env-file`.

Kesalahan yang membuat preflight gagal:

- `NEWSLETTER_SEND_ENABLED=true` tanpa `NEWSLETTER_ENABLED=true`
- pengiriman nyata (`DRY_RUN=false`) tanpa `RESEND_API_KEY` + `EMAIL_FROM`
- `NEWSLETTER_ENABLED=true` tanpa `NEWSLETTER_TOKEN_SECRET` maupun `SESSION_SECRET`
- `NEWSLETTER_SCHEDULER_ENABLED=true` dengan secret scheduler < 16 karakter

## 1. Migrasi selektif 0010

Konteks ledger: produksi sudah menjalankan 0001–0007 dan 0009; 0008 (redeem) sengaja ditunda. Guardrail `scripts/d1-ops.mjs` tidak diubah dan akan menolak `migrate` selama riwayat belum lengkap — itu disengaja. 0010 diterapkan manual dan terpisah.

### 1.1 Verifikasi lokal (sudah dijalankan di lingkungan terisolasi)

`node --test tests/newsletter-migration.test.mjs` membuktikan pada SQLite lokal:

- 0010 terpasang di atas 0001–0007 + 0009 tanpa 0008, dan tidak membuat objek `redeem_*`.
- Baris lama (`users`, `auth_sessions`, `auth_tokens`, `user_learning_progress`, `skd_attempts`, `skd_targets`, `skd_alias`) identik sebelum dan sesudah.
- Tidak ada tabel/index/view non-newsletter yang dibuat, diubah, atau dihapus.
- Menjalankan 0010 dua kali aman (`IF NOT EXISTS`).
- Tidak ada subscriber otomatis; view `newsletter_audience` kosong.
- Skema preview yang sudah punya 0008 juga menerima 0010.

### 1.2 Prosedur produksi (butuh izin pemilik)

Semua perintah dijalankan operator di mesin tepercaya dengan env `CLOUDFLARE_ACCOUNT_ID` dan `CLOUDFLARE_API_TOKEN` yang punya izin D1. Ganti `<db>` dengan nama tepat: `belajar-skd-payments` (preview) atau `belajar-skd-production` (produksi).

1. **Backup terverifikasi** lewat workflow yang ada, mode `backup-only`, target `preview` lalu `production`. Workflow ini mengekspor SQL, mengenkripsi, menguji round-trip dekripsi, dan menjalankan `scripts/verify-d1-backup.py`. Jangan lanjut bila langkah itu tidak sukses. Catat `bookmark.json` dan nama artefak.
2. **Periksa target** sebelum menyentuh apa pun:
   ```bash
   wrangler d1 list --json | jq -r '.[] | [.name, .uuid] | @tsv'
   wrangler d1 execute <db> --remote --command "SELECT name FROM d1_migrations ORDER BY id" --json
   ```
   Pastikan nama database tepat, dan ledger berisi 0001–0007 + 0009 (tanpa 0008). Abort bila ada 0008 atau urutan lain yang tidak diharapkan.
3. **Terapkan selektif** (hanya file ini, bukan `wrangler migrations apply`):
   ```bash
   wrangler d1 execute <db> --remote --file migrations/0010_newsletter.sql
   ```
4. **Validasi**:
   ```bash
   wrangler d1 execute <db> --remote --command \
     "SELECT name, type FROM sqlite_master WHERE name LIKE 'newsletter_%' ORDER BY type, name" --json
   wrangler d1 execute <db> --remote --command \
     "SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM newsletter_subscribers) AS subscribers, (SELECT COUNT(*) FROM redeem_codes) AS redeem_codes" --json
   ```
   Yang diharapkan: 7 tabel + 1 view (`newsletter_audience`), `subscribers = 0`, jumlah `users` sama dengan sebelum migrasi, dan `redeem_codes` tetap ada pada database yang memang sudah punya 0008 (di produksi yang belum, query ini akan gagal — itu normal dan justru bukti 0008 masih tertunda).
5. **Jangan** menulis apa pun ke `d1_migrations` secara manual tanpa persetujuan pemilik. Ledger akan direkonsiliasi saat 0008 diaktifkan nanti; sampai saat itu guardrail tetap menolak `migrate` dan itu benar.
6. **Pemulihan** bila validasi tidak sesuai: hentikan, jangan deploy perubahan aplikasi, tetap semua flag `false`. Pulihkan dari artefak terenkripsi sesuai `docs/pages-d1-operations.md` (dekripsi → `wrangler d1 execute <db> --remote --file=backup.sql`). Karena 0010 aditif, alternatif ringan adalah menghapus objek newsletter (`DROP VIEW newsletter_audience; DROP TABLE newsletter_subscribers; …`) setelah memastikan tidak ada pengiriman berjalan.

## 2. Konfigurasi Resend (placeholder)

Belum ada yang diisi. Nilai di bawah adalah placeholder; isi hanya setelah izin.

| Variabel | Nilai | Catatan |
| --- | --- | --- |
| `RESEND_API_KEY` | sudah ada untuk email transaksional | Dipakai ulang; jangan buat kunci kedua. Jangan pernah commit. |
| `EMAIL_FROM` | sudah ada | Format `Belajar SKD <no-reply@domain>`; alamat pengirim harus di domain terverifikasi. |
| `EMAIL_REPLY_TO` | sudah ada | Balasan masuk ke inbox pemilik. |
| `PUBLIC_APP_URL` | `https://belajarskd.pages.dev` | Basis tautan email. |
| `RESEND_WEBHOOK_SECRET` | `whsec_…` dari dashboard Resend | Wajib format `whsec_`; disimpan sebagai secret Pages. |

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

### Kuota

Resend Free: 3.000 email/bulan dan 100/hari (UTC) yang dipakai bersama email verifikasi/reset. Biarkan `NEWSLETTER_DAILY_QUOTA=100` selama di Free. Saat naik ke Pro ($20/bulan), kuota bisa dinaikkan setelah persetujuan biaya.

## 3. Scheduler nonaktif

- Default: `NEWSLETTER_SCHEDULER_ENABLED=false` → endpoint `POST /api/newsletter/scheduler/tick` menjawab 404.
- Tidak ada cron di repo yang memanggil endpoint ini.
- Saat diaktifkan nanti: set `NEWSLETTER_SCHEDULER_SECRET` ≥ 16 karakter acak, aktifkan flag, sambungkan pemicu (mis. workflow terjadwal) dengan header `Authorization: Bearer <secret>`, dan pastikan secret hanya tersimpan di environment Pages/secret store.
- Selama pengiriman masih terkunci (`NEWSLETTER_SEND_ENABLED=false` atau `DRY_RUN=true`), tick hanya rehearsal: baris ditandai `dry_run`, status campaign tidak berubah, tidak ada panggilan provider.
- Bukti lokal: `node --test tests/newsletter-ops.test.mjs` (mode terkunci: nol panggilan provider) dan `tests/newsletter-delivery.test.mjs` (scheduler multi-batch saat pengiriman nyata dengan provider stub).

## 4. Urutan aktivasi bertahap (butuh izin di setiap langkah)

1. Migrasi 0010 (bagian 1.2).
2. Isi env admin + token + webhook; semua switch tetap `false`/`true`.
3. `NEWSLETTER_ENABLED=true` → uji panel akun dan `/newsletter.html` di Preview.
4. Buat draft di dashboard, jalankan dry-run, periksa preview dan angka.
5. Hanya setelah izin: `NEWSLETTER_SEND_ENABLED=true` dan `NEWSLETTER_DRY_RUN=false` → pengiriman nyata.
6. Hanya setelah izin: `NEWSLETTER_SCHEDULER_ENABLED=true` + pemicu.

Rollback di setiap langkah: balik flag ke nilai aman (langsung berlaku tanpa deploy).
