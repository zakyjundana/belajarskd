# Newsletter & retention

Sistem newsletter Belajar SKD: consent, segmentasi, kampanye, pengiriman bertahap, pelacakan klik pihak pertama, dan dashboard admin. Semuanya mati secara default dan tidak mengubah fitur lama.

## 1. Prinsip yang dipegang

- **Opt-in eksplisit.** Email terverifikasi tidak sama dengan persetujuan newsletter. Pengguna lama tidak diimpor. Pendaftaran baru hanya masuk daftar kalau checkbox bercentang; pengguna lama memilih sendiri lewat panel di halaman akun.
- **Pengiriman terkunci di server.** Tiga switch (`NEWSLETTER_ENABLED`, `NEWSLETTER_SEND_ENABLED`, `NEWSLETTER_DRY_RUN`) diperiksa di setiap jalur kirim. Tombol dashboard atau pemanggilan API langsung tidak bisa melewatinya.
- **Email marketing terpisah dari email transaksional.** Verifikasi akun dan reset password memakai `functions/_lib/email.js`; newsletter memakai `functions/_lib/newsletter.js` + `newsletter-templates.js`.
- **Tidak ada pelacakan yang membocorkan identitas.** URL hanya membawa id pengiriman dan HMAC; tidak ada email, nama, atau pixel pembuka secara default.
- **Tidak ada angka karangan.** Campaign 1 tidak menyebut statistik atau janji kelulusan; tautan "referensi nilai historis" mengarah ke fitur yang sudah ada di situs.

## 2. Arsitektur

```mermaid
flowchart LR
  U[Pengguna] -->|checkbox daftar / panel akun| C[api/newsletter/consent]
  C --> S[(newsletter_subscribers + consent_logs)]
  E[Email link] -->|token HMAC| P[newsletter.html + api/newsletter/preferences]
  E -->|RFC 8058 one-click| O[api/newsletter/unsubscribe]
  P --> S
  O --> S
  A[Admin dashboard] -->|session + allowlist| AD[api/admin/newsletter/*]
  AD --> K[(newsletter_campaigns)]
  AD -->|batching| D[(newsletter_deliveries)]
  D -->|Resend API saat unlock| R[Resend]
  R -->|webhook svix| W[api/webhooks/resend]
  W --> D
  W --> X[(newsletter_suppressions)]
  AD --> V[(newsletter_audience view)]
```

### Tabel (migrasi `0010_newsletter.sql`)

| Tabel | Isi |
| --- | --- |
| `newsletter_subscribers` | Satu baris per email: status `subscribed`/`unsubscribed`, sumber & waktu consent, terkait `users.id` bila ada. |
| `newsletter_campaigns` | Draft/kampanye: template, subject, preheader, `content_json`, segmen, status, jadwal. |
| `newsletter_deliveries` | Satu baris per (campaign, subscriber) — `UNIQUE` mencegah duplikat. Status: `queued`, `dry_run`, `sent`, `failed`, `bounced`, `complained`, `skipped`. |
| `newsletter_events` | `delivered`, `bounce`, `complaint`, `click`, `unsubscribe`, `skipped`. `provider_event_id` unik untuk idempotensi webhook. |
| `newsletter_suppressions` | Email yang dibatasi karena bounce/complaint/manual. |
| `newsletter_consent_logs` | Jejak audit setiap perubahan consent (subscribed, unsubscribed, resubscribed, suppressed) beserta sumber dan hash IP. |
| `newsletter_audience` (view) | Gabungan subscriber + `last_seen` + `has_tryout` untuk segmentasi. |

Tidak ada tabel lama yang diubah dan tidak ada baris yang diisi otomatis. View dan tabel baru bersifat aditif.

## 3. Environment variables

| Variable | Default | Fungsi |
| --- | --- | --- |
| `NEWSLETTER_ENABLED` | `false` | Harus `"true"` agar endpoint newsletter & halaman `/newsletter.html` hidup. |
| `NEWSLETTER_SEND_ENABLED` | `false` | Harus `"true"` (plus `ENABLED`) untuk pengiriman nyata. |
| `NEWSLETTER_DRY_RUN` | `true` | Hanya string `"false"` yang mematikan dry-run. |
| `NEWSLETTER_SCHEDULER_ENABLED` | `false` | Mengaktifkan endpoint `/api/newsletter/scheduler/tick`. |
| `NEWSLETTER_ADMIN_USER_IDS` | fallback `REDEEM_ADMIN_USER_IDS` | Allowlist `users.id` admin newsletter (dipisah koma). |
| `NEWSLETTER_TOKEN_SECRET` | fallback `SESSION_SECRET` | Kunci HMAC untuk token unsubscribe & klik. Disarankan nilai acak tersendiri. |
| `NEWSLETTER_SCHEDULER_SECRET` | – | Bearer token untuk scheduler tick. |
| `NEWSLETTER_DAILY_QUOTA` | `100` | Batas pengiriman per hari UTC (mis. 100 untuk paket Free Resend). |
| `RESEND_WEBHOOK_SECRET` | – | Secret endpoint webhook Resend (`whsec_...`). |
| `PUBLIC_APP_URL` | `https://belajarskd.pages.dev` | Basis URL tautan di dalam email. |
| `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO` | sudah ada | Dipakai ulang dari email transaksional. |

Atur lewat `wrangler pages secret put` atau dashboard Pages → Settings → Variables untuk environment Preview/Production sesuai kebijakan yang berlaku.

## 4. Segmentasi

Definisi dihitung terhadap waktu pengiriman (`newsletter_audience`):

| Key | Label | Definisi |
| --- | --- | --- |
| `all_subscribed` | Seluruh subscriber aktif | status `subscribed`, tidak di suppression list |
| `new_users` | Pengguna baru | `users.created_at` ≤ 7 hari |
| `active_7d` | Aktif 7 hari terakhir | `last_seen` (progres, tryout selesai, sesi login) ≥ 7 hari lalu |
| `inactive_7d` | Tidak aktif 7 hari | `last_seen` > 7 hari lalu |
| `inactive_14d` | Tidak aktif 14 hari | `last_seen` > 14 hari lalu |
| `inactive_30d` | Tidak aktif 30 hari | `last_seen` > 30 hari lalu |
| `never_completed_tryout` | Belum pernah tryout | tidak ada `skd_attempts.finished` |
| `completed_tryout` | Sudah tryout | ada `skd_attempts.finished` |
| `unknown_activity` | Aktivitas tidak diketahui | `last_seen` NULL — dipisah agar tidak dibombardir |

Saat enqueue, suppression list diperiksa sekali lagi; saat setiap pengiriman, status consent diperiksa ulang sehingga unsubscribe yang masuk di tengah kampanye selalu menang.

## 5. Alur consent

1. **Pendaftaran** (`functions/api/auth/register.js`): `newsletter_consent === true` saja yang disimpan, sumber `registration`.
2. **Panel akun** (`account.html` + `assets/account.js`): tombol "Aktifkan/Berhenti berlangganan newsletter", endpoint `POST /api/newsletter/consent` (sesi + same-origin + rate limit), sumber `account_settings`.
3. **Tautan email** (`newsletter.html?token=…`): GET menampilkan status (email di-mask), POST mengubah. Token = subscriber id + HMAC, tanpa email di dalamnya.
4. **One-click** (RFC 8058): header `List-Unsubscribe` + `List-Unsubscribe-Post`; `POST /api/newsletter/unsubscribe?token=…` tanpa login, sumber `one_click`.
5. **Bounce/complaint**: webhook Resend menambah suppression, mengubah subscriber menjadi `unsubscribed`, dan menulis consent log `suppressed`.

## 6. Template dan campaign

Template ada di `functions/_lib/newsletter-templates.js`; semuanya memakai layout 600px berbasis tabel, CSS inline, mode gelap (`prefers-color-scheme`), preheader tersembunyi, teks polos pasangan, CTA, maskot Daon dari `/assets/daon.png`, dan tautan unsubscribe. Tidak ada `<script>` atau stylesheet eksternal.

| Template | Subject bawaan |
| --- | --- |
| `welcome` | Selamat datang di Belajar SKD 2026 🎉 |
| `reactivation` | Waktunya mulai lagi, mulai dari 15 menit |
| `weekly` | Rencana latihan SKD minggu ini 📚 |
| `feature` | Fitur baru yang siap kamu coba |
| `referral` | Ajakin temanmu belajar SKD bareng yuk |
| `campaign_one` | Sudah Sejauh Mana Persiapan CPNS Kamu? 🎯 |

`campaign_one` memuat tiga CTA (Lanjutkan Latihan, Coba Tryout Sekarang, Ajak Teman via WhatsApp), sapaan personal, daftar fitur TWK/TIU/TKP, simulasi CAT & tryout, ranking, target nilai pribadi, referensi nilai historis, dan ajakan berbagi. Tautan situs memakai UTM `utm_source=newsletter&utm_medium=email&utm_campaign=campaign_one&utm_content=…`; tautan WhatsApp memakai pesan baku.

Preview lokal:

```bash
node scripts/preview-newsletter-templates.mjs
# menulis artifacts/newsletter-previews/*.html (tidak dikirim ke dist)
```

## 7. Pengiriman

- `POST /api/admin/newsletter/send` memproses batch ≤ 50 penerima per panggilan. Dashboard mengulang sampai `remaining` 0 atau kuota harian tercapai.
- **Dry-run** (default selama locked): penerima di-enqueue lalu ditandai `dry_run`, kampanye kembali ke status sebelumnya, provider tidak dipanggil sama sekali. Baris `dry_run` otomatis dipromosikan menjadi `queued` saat pengiriman nyata dimulai.
- **Retry**: kegagalan provider menandai `failed` dengan `attempts` dan `next_attempt_at` (backoff 60 detik × 2^(n-1), maksimal 6 jam). Panggilan send berikutnya melanjutkan yang jatuh tempo.
- **Batas harian**: `NEWSLETTER_DAILY_QUOTA` (default 100) dihitung dari `sent_at` pada hari UTC yang sama; sisa kuota menghentikan batch tanpa error.
- **Paused/Cancel**: `paused` menghentikan batch, `cancel` menandai sisa `queued` sebagai `skipped`.
- **Scheduler**: `POST /api/newsletter/scheduler/tick` (Bearer `NEWSLETTER_SCHEDULER_SECRET`, hanya aktif dengan `NEWSLETTER_SCHEDULER_ENABLED=true`) mengambil hingga 5 kampanye `scheduled` yang jatuh tempo dan menjalankan satu batch. Tidak ada cron baru yang dibuat di branch ini; sambungkan dari operator (mis. workflow terjadwal) saat siap.

## 8. Webhook Resend

Arahkan endpoint `https://belajarskd.pages.dev/api/webhooks/resend` dengan event `email.delivered`, `email.bounced`, `email.complained`, `email.failed`, `email.delivery_delayed`. Signature diverifikasi memakai secret Svix (`svix-id`, `svix-timestamp` ≤ 5 menit, `svix-signature` v1). Event dengan id sama diproses sekali (idempotensi lewat `provider_event_id`). Payload tidak dikenal dijawab 200 tanpa menulis apa pun.

## 9. Dashboard admin

`/admin/newsletter.html` — memakai sesi admin yang sama (`NEWSLETTER_ADMIN_USER_IDS`, fallback daftar redeem), same-origin untuk semua tulisan. Fitur: statistik pengguna/subscriber/unsub/suppression, hitungan tiap segmen, daftar campaign dengan statistik ringkas, composer (template, segmen, subject, preheader, field konten), preview desktop/mobile dengan data dummy, simpan draft, duplikat, jadwalkan, kirim/dry-run, jeda, batalkan, hapus draft/kampanye yang dibatalkan. PII diminimalkan: hanya hitungan dan email ter-mask di halaman publik.

## 10. Deployment & rollback

Urutan aman saat siap mengaktifkan:

1. Deploy kode (Preview dulu). Tidak ada migrasi yang berjalan otomatis.
2. Backup D1 sesuai `docs/pages-d1-operations.md`, lalu terapkan migrasi `0010` ke database target (preview → production). Migrasinya murni aditif.
3. Tambahkan `NEWSLETTER_ADMIN_USER_IDS`, `NEWSLETTER_TOKEN_SECRET`, `RESEND_WEBHOOK_SECRET`; biarkan keempat switch `false`/`true` (dry-run) dulu.
4. Aktifkan `NEWSLETTER_ENABLED=true` → halaman akun & `/newsletter.html` aktif; dashboard bisa dipakai dalam mode dry-run.
5. Uji kirim satu draft dalam dry-run, periksa preview & segmen.
6. Setelah yakin: `NEWSLETTER_SEND_ENABLED=true` dan `NEWSLETTER_DRY_RUN=false` → pengiriman nyata. Kembalikan salah satu untuk mengunci lagi.
7. Scheduler: atur `NEWSLETTER_SCHEDULER_ENABLED=true` + secret, sambungkan pemicu eksternal bila diperlukan.

Rollback:

- **Matikan darah**: `NEWSLETTER_SEND_ENABLED=false` atau `NEWSLETTER_DRY_RUN=true` langsung menghentikan pengiriman tanpa deploy.
- **Sembunyikan fitur**: `NEWSLETTER_ENABLED=false` → endpoint & halaman newsletter mati (404), UI panel akun menyesuaikan.
- **Kode**: pilih deployment Pages sebelumnya atau revert commit PR ini. Migrasi tidak perlu di-rollback karena aditif; tabel & view boleh tetap ada.
- Data consent/suppression tidak dihapus saat rollback agar tidak ada pengiriman ulang tanpa izin.

## 11. Estimasi biaya

- Cloudflare Pages, Functions, dan D1: masih dalam kuota gratis untuk skala komunitas ini (row writes per hari dan baca ringan). Tidak ada layanan berbayar baru.
- Resend: paket Free $0 = 3.000 email/bulan, maks 100 email/hari (kuota harian UTC). Satu campaign ke 100 subscriber = 100 email → habis satu hari free.
- Workbook tipikal: 500 subscriber × 2 email/bulan = 1.000 email → masih di paket Free. Di atas 3.000 email/bulan perlu Pro $20/bulan (50.000 email, tanpa batas harian, overage $0,90/1.000).
- Bila memakai paket Free, set `NEWSLETTER_DAILY_QUOTA=100` agar pengiriman otomatis berhenti di batas Resend dan tidak menghabiskan kuota email transaksional (verifikasi akun, reset password juga memakai kuota yang sama).
- Tidak ada biaya tambahan untuk scheduler selama memakai pemicu gratis (mis. GitHub Actions) dan tidak memakai Cloudflare Queues.

## 12. Pengujian

`tests/newsletter.test.mjs` menjalankan migrasi asli pada SQLite lokal (`node:sqlite`) dan mencakup consent, unsubscribe (tautan & one-click), suppression, otorisasi admin, duplikasi pengiriman, signature webhook, rate limit, dry-run, kunci pengiriman, segmentasi, template & kompatibilitas email, serta jalur kirim nyata dengan stub provider (tanpa jaringan). Constraint unik `(campaign_id, subscriber_id)` dan `provider_event_id` diuji langsung di database.

Perintah verifikasi: `npm test`, `npm run build`, `npm run audit:questions`, `npm run audit:tkp-scores`, `npm run audit:runtime-bank`, `npm run audit:canonical-tkp`, `npm run validate:bank`, dan `python3 -m unittest discover -s tests -p 'test_*.py'`.

## 13. Batasan yang diketahui

- Pelacakan klik memakai redirect pihak pertama; tidak ada pixel/lacak pembuka secara default.
- Scheduler belum punya cron bawaan karena Pages Functions tidak menyediakan cron trigger; titik akhir tersedia dan terkunci sampai diaktifkan.
- Pengiriman bersifat satu-email-per-request ke Resend dalam batch kecil; kampanye besar berjalan dalam beberapa panggilan dashboard.
- Preview email memakai data dummy dan font sistem; rendering akhir tetap bergantung pada klien email masing-masing.
