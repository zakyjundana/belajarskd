# Newsletter & retention

Sistem newsletter Belajar SKD: consent, segmentasi, kampanye, pengiriman bertahap dengan klaim atomik, pelacakan klik pihak pertama, atribusi pendaftaran, dan dashboard admin. Semuanya mati secara default dan tidak mengubah fitur lama.

## 1. Prinsip yang dipegang

- **Opt-in eksplisit dan terverifikasi.** Email terverifikasi tidak sama dengan persetujuan newsletter. Consent saat pendaftaran disimpan sebagai `pending` dan baru aktif setelah email diverifikasi. Pengguna lama tidak diimpor.
- **Pengiriman terkunci di server.** Tiga switch (`NEWSLETTER_ENABLED`, `NEWSLETTER_SEND_ENABLED`, `NEWSLETTER_DRY_RUN`) diperiksa di setiap jalur kirim. Tombol dashboard atau pemanggilan API langsung tidak bisa melewatinya.
- **Satu penerima, satu email.** Klaim atomik + lease + `Idempotency-Key` stabil membuat dua worker paralel tidak pernah mengirim dua kali.
- **Email marketing terpisah dari email transaksional.** Verifikasi akun dan reset password memakai `functions/_lib/email.js`; newsletter memakai `functions/_lib/newsletter.js` + `newsletter-templates.js`.
- **Tidak ada pelacakan yang membocorkan identitas.** URL hanya membawa id pengiriman dan HMAC; tidak ada email, nama, atau pixel pembuka. Atribusi pendaftaran menyimpan identifier campaign saja dan membaca UTM juga dari parameter `next` saat pengunjung diarahkan ke halaman login; tautan WhatsApp menaruh UTM di dalam URL (bukan baris terpisah).
- **Tidak ada angka karangan.** Campaign 1 tidak menyebut statistik atau janji kelulusan.

## 2. Arsitektur

```mermaid
flowchart LR
  U[Pengguna] -->|checkbox daftar| R[register.js: consent pending]
  V[Verifikasi email] -->|verify-email.js| R2[aktivasi pending -> subscribed]
  U -->|panel akun| C[api/newsletter/consent]
  C --> S[(newsletter_subscribers + consent_logs)]
  E[Email] -->|footer: newsletter.html?token| P[preferences page]
  E -->|List-Unsubscribe RFC 8058| O[POST api/newsletter/unsubscribe]
  P --> S
  O --> S
  A[Admin dashboard] -->|session + allowlist| AD[api/admin/newsletter/*]
  AD --> K[(newsletter_campaigns)]
  AD -->|enqueue| D[(newsletter_deliveries)]
  W1[Worker 1] -->|claim atomik + lease| D
  W2[Worker 2] -->|claim atomik + lease| D
  W1 -->|Resend + Idempotency-Key| RS[Resend]
  RS -->|webhook svix| WH[api/webhooks/resend]
  WH --> D
  WH --> X[(newsletter_suppressions)]
  AD --> AU[(newsletter_audience view)]
  SC[Scheduler bearer] --> W1
```

### Tabel (migrasi `0010_newsletter.sql`)

| Tabel | Isi |
| --- | --- |
| `newsletter_subscribers` | Satu baris per email; status `pending` / `subscribed` / `unsubscribed`; sumber & waktu consent; terkait `users.id`. |
| `newsletter_campaigns` | Draft/kampanye: template, subject, preheader, `content_json`, segmen, status, jadwal. |
| `newsletter_deliveries` | Satu baris per (campaign, subscriber). Status: `queued`, `processing`, `dry_run`, `sent`, `failed`, `bounced`, `complained`, `skipped`. Kolom klaim: `claim_id`, `claimed_at`, `lease_expires_at`; retry: `attempts`, `permanent_failure`, `next_attempt_at`. |
| `newsletter_events` | `delivered`, `bounce`, `complaint`, `click`, `unsubscribe`, `skipped`; `provider_event_id` unik. |
| `newsletter_suppressions` | Email yang dibatasi karena bounce/complaint/manual. |
| `newsletter_consent_logs` | Jejak audit: `pending`, `subscribed`, `unsubscribed`, `resubscribed`, `suppressed`. |
| `newsletter_acquisition` | Atribusi first-touch: `utm_*`, `referrer_host` — tanpa email/IP. |
| `newsletter_audience` (view) | Hanya subscriber `subscribed` yang akunnya terverifikasi dan emailnya masih cocok, plus `last_seen` (timestamp `skd_attempts.finished` yang berupa epoch ms dinormalkan ke ISO) dan `has_tryout`. |
| `newsletter_quota_usage` (migrasi `0011_newsletter_quota_usage.sql`) | Penghitung harian email transaksional (verifikasi/reset) per tanggal UTC; hanya tanggal + angka, tanpa email atau user id. Best-effort, dipakai untuk mengurangi anggaran newsletter. |

Migrasi ini aditif, tanpa mengubah tabel lama, dan tidak menyentuh objek redeem. Ia hanya membutuhkan `users`, `auth_sessions`, `user_learning_progress`, `skd_attempts`.

## 3. Environment variables

| Variable | Default | Fungsi |
| --- | --- | --- |
| `NEWSLETTER_ENABLED` | `false` | Harus `"true"` agar endpoint newsletter & halaman `/newsletter` hidup. |
| `NEWSLETTER_SEND_ENABLED` | `false` | Harus `"true"` (plus `ENABLED`) untuk pengiriman nyata. |
| `NEWSLETTER_DRY_RUN` | `true` | Hanya string `"false"` yang mematikan dry-run. |
| `NEWSLETTER_SCHEDULER_ENABLED` | `false` | Mengaktifkan endpoint `/api/newsletter/scheduler/tick`. |
| `NEWSLETTER_ADMIN_USER_IDS` | fallback `REDEEM_ADMIN_USER_IDS` | Allowlist `users.id` admin newsletter. |
| `NEWSLETTER_TOKEN_SECRET` | fallback `SESSION_SECRET` | Kunci HMAC untuk token unsubscribe & klik. |
| `NEWSLETTER_SCHEDULER_SECRET` | – | Bearer token scheduler; minimal 16 karakter, selain itu ditolak. |
| `NEWSLETTER_DAILY_QUOTA` | `100` | Batas bersama (newsletter + email transaksional) per hari UTC. Harus bilangan bulat 1..100000; nilai lain memblokir pengiriman. |
| `NEWSLETTER_TRANSACTIONAL_RESERVE` | `20` | Slot harian yang disisihkan untuk email verifikasi/reset. Harus bilangan bulat 0..100000 dan lebih kecil dari `NEWSLETTER_DAILY_QUOTA`; tidak bisa dilewati override. |
| `RESEND_WEBHOOK_SECRET` | – | Secret webhook Resend (`whsec_...`). |
| `PUBLIC_APP_URL` | `https://belajarskd.pages.dev` | Basis URL tautan di dalam email. |
| `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO` | sudah ada | Dipakai ulang dari email transaksional. |

## 4. Segmentasi

Definisi dihitung terhadap `newsletter_audience` (hanya akun terverifikasi, email cocok, status `subscribed`):

| Key | Label | Definisi |
| --- | --- | --- |
| `all_subscribed` | Seluruh subscriber aktif | status `subscribed`, tidak di suppression list |
| `new_users` | Pengguna baru | `users.created_at` ≤ 7 hari |
| `active_7d` | Aktif 7 hari terakhir | `last_seen` ≥ 7 hari lalu |
| `inactive_7d` / `inactive_14d` / `inactive_30d` | Tidak aktif 7/14/30 hari | `last_seen` lebih lama dari batas tersebut |
| `never_completed_tryout` | Belum pernah tryout | tidak ada `skd_attempts.finished` |
| `completed_tryout` | Sudah tryout | ada `skd_attempts.finished` |
| `unknown_activity` | Aktivitas tidak diketahui | `last_seen` NULL — dipisah |

Segmentasi diperiksa dua kali: saat enqueue dan sekali lagi sebelum setiap pengiriman, sehingga perubahan segmen setelah dry-run tidak mengirim ke orang yang sudah tidak memenuhi kriteria.

## 5. Alur consent

1. **Pendaftaran** (`functions/api/auth/register.js`): `newsletter_consent === true` disimpan sebagai status `pending` hanya untuk akun yang baru dibuat pada request itu. Registrasi ulang alamat yang sudah ada tidak pernah mengubah consent.
2. **Verifikasi email** (`functions/api/auth/verify-email.js`): setelah `email_verified_at` terisi, `activatePendingSubscription` mengubah `pending → subscribed` hanya jika email akun masih sama; jika berbeda, consent dibatalkan.
3. **Panel akun**: tombol aktif/berhenti → `POST /api/newsletter/consent` (sesi + same-origin + rate limit).
4. **Tautan footer** (`newsletter.html?token=…`): halaman preferensi; GET hanya menampilkan status (email di-mask), POST mengubah.
5. **One-click RFC 8058**: `List-Unsubscribe: <https://belajarskd.pages.dev/api/newsletter/unsubscribe?token=…>` + `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. POST tanpa login, idempoten; GET hanya redirect ke halaman preferensi tanpa mengubah status. Token tidak pernah ditulis ke log.
6. **Bounce/complaint**: webhook menambah suppression dan mengubah subscriber menjadi `unsubscribed`.

## 6. Template dan campaign

Template di `functions/_lib/newsletter-templates.js`: welcome, reaktivasi, mingguan, fitur baru, referral, dan `campaign_one` (subject "Sudah Sejauh Mana Persiapan CPNS Kamu? 🎯"). Layout 600px berbasis tabel, CSS inline, dark mode, preheader, teks polos, maskot Daon dari `/assets/daon.png` (public asset), CTA, dan tautan unsubscribe ke halaman preferensi.

Preview lokal: `node scripts/preview-newsletter-templates.mjs` → `artifacts/newsletter-previews/*.html` (tidak masuk `dist`).

## 7. Pengiriman

- **Klaim atomik**: worker memilih kandidat (`queued` atau `failed` yang retryable dan jatuh tempo), lalu menang hanya jika `UPDATE ... WHERE id=? AND status IN ('queued','failed')` mengubah tepat satu baris. Status menjadi `processing` dengan `claim_id` dan `lease_expires_at` (5 menit).
- **Lease kedaluwarsa** dipulihkan otomatis ke `queued`; `Idempotency-Key: bskd-newsletter-<deliveryId>` menjaga agar pengiriman ulang setelah crash tidak menggandakan email.
- **Klasifikasi error**: 429 (menghormati `Retry-After`), 5xx, timeout, dan error jaringan → retryable; 4xx lain → `permanent_failure=1` dan tidak diulang.
- **Backoff**: 60 detik × 2^(attempt−1) + jitter 0–25%, maksimal 6 jam; berhenti setelah `MAX_SEND_ATTEMPTS = 4`.
- **Kuota harian**: `NEWSLETTER_DAILY_QUOTA` dipakai bersama email transaksional. Anggaran newsletter = `min(kuota, override) − NEWSLETTER_TRANSACTIONAL_RESERVE − email transaksional hari ini (newsletter_quota_usage)`. Yang dihitung: baris dengan `sent_at` hari ini (status `sent`, `bounced`, maupun `complained`) **dan** baris `processing` yang diklaim hari ini, masing-masing sekali per baris, sehingga dua worker tidak bisa memakai slot terakhir yang sama. Validasi kuota/reserve ketat dan tunggal (`functions/_lib/newsletter-config.js`); nilai tidak valid menghentikan pengiriman sebelum klaim/provider di jalur manual, scheduler, dan override. Penghitung transaksional dan reservasi dibaca ulang (satu snapshot SQL) menjelang setiap pengiriman, jadi email verifikasi/reset yang masuk di tengah batch langsung mengurangi sisa anggaran. Email transaksional tidak pernah ditahan atau ditolak oleh logika newsletter ini.
- **Pause/cancel**: status campaign dibaca ulang sebelum setiap pengiriman, dan klaim `claimDelivery` sendiri memuat `EXISTS (SELECT 1 FROM newsletter_campaigns WHERE id = ? AND status = 'sending')` sehingga jeda/pembatalan yang tiba tepat saat klaim tetap menang dan batch berhenti tanpa mengirim.
- **Status campaign**: `sent` hanya ketika tidak ada `queued`, `processing`, atau `failed` retryable yang tersisa.
- **Dry-run** (default terkunci): baris ditandai `dry_run`, tidak dihitung sebagai delivery, dan saat pengiriman nyata dimulai (`prepareRealSend`) baris `dry_run` dihapus lalu di-enqueue ulang sesuai segmen saat itu.
- **Status akhir** (`settleCampaignStatus` / `classifyCampaignOutcome`): `sending` bila masih ada antrean/retry; `draft` bila hanya ada baris rehearsal; `empty` bila tidak ada penerima; `sent` bila semua penerima diterima provider tanpa kegagalan; `partial` bila sebagian gagal/dilewati; `failed` bila tidak ada yang diterima provider dan ada yang gagal; `skipped` bila semua penerima dilewati. `paused` dan `cancelled` tidak pernah ditimpa. `sent_at` hanya diisi untuk `sent`/`partial`. Status terminal (`sent`, `partial`, `failed`, `empty`, `skipped`, `cancelled`) ditolak 409 oleh endpoint kirim; satu-satunya cara mengirim ulang adalah menduplikat campaign menjadi draft baru. Pembatalan atau jeda yang terjadi saat batch berjalan dipertahankan apa adanya, tidak ditimpa menjadi `paused`. Klaim status `draft/scheduled/sending → sending` dilakukan dengan UPDATE bersyarat; bila status berubah sebelum klaim, endpoint mengembalikan 409 tanpa meng-enqueue apa pun, dan pemulihan status setelah dry-run juga bersyarat (`WHERE status = 'sending'`).
- **Scheduler**: `POST /api/newsletter/scheduler/tick`. Middleware meloloskannya tanpa sesi, tetapi handler mewajibkan `NEWSLETTER_SCHEDULER_ENABLED=true` + bearer `NEWSLETTER_SCHEDULER_SECRET` (≥16 karakter, timing-safe). Ia memproses campaign `scheduled` yang jatuh tempo dan `sending` yang masih punya antrean, sampai 5 campaign × 6 batch per tick, menghormati pause/cancel/kuota/retry. Tick dalam mode terkunci hanya melakukan rehearsal dan tidak pernah mengubah status campaign. Tidak ada cron baru yang dibuat.

## 8. Webhook Resend

Endpoint `https://belajarskd.pages.dev/api/webhooks/resend` dengan event `email.delivered`, `email.bounced`, `email.complained`, `email.failed`, `email.delivery_delayed`. Signature Svix diverifikasi; event id unik (idempoten); payload tak dikenal dijawab 200 tanpa menulis apa pun.

## 9. Dashboard admin

`/admin/newsletter.html`: statistik pengguna, subscriber aktif, pending, unsub, suppression, signup dari campaign; hitungan segmen; composer dengan preview desktop/mobile; aksi draft/duplikat/jadwal/jeda/batal/kirim; baris campaign menampilkan **diterima** (webhook `email.delivered`), **diserahkan ke provider** (diterima API Resend), antre, gagal, bounce, komplain, dry-run, klik, referral, dan unsubscribe per campaign.

Definisi metrik: `accepted` = provider menerima permintaan kirim; `delivered` = webhook `email.delivered` diterima; CTR dan unsubscribe rate memakai `delivered` sebagai penyebut. Unsubscribe dari tautan email (footer maupun one-click) diatribusikan lewat token bertanda tangan yang membawa `deliveryId`; token lama tanpa `deliveryId` tetap diterima dan jatuh ke pengiriman terakhir yang tidak bounced. Opt-out dari pengaturan akun bersifat global dan tidak dipasangkan ke campaign mana pun.

## 10. Migrasi & deployment

Prosedur operasional langkah demi langkah (preflight konfigurasi, backup terverifikasi, pemeriksaan target, penerapan selektif 0010 + 0011, validasi, pemulihan, konfigurasi Resend, scheduler nonaktif) ada di [NEWSLETTER-OPERATIONS.md](NEWSLETTER-OPERATIONS.md). Placeholder env tersedia di `docs/newsletter-env.example`, dan `node scripts/newsletter-ops-check.mjs` memeriksa konfigurasi tanpa menampilkan secret. Prosedur D1 (backup, restore drill, Time Travel) mengikuti [pages-d1-operations.md](pages-d1-operations.md); runbook newsletter tidak pernah menyarankan impor ke database aktif maupun `DROP`.

### Matriks kompatibilitas 0010 & 0011

| Kondisi database | 0010 + 0011 bisa diterapkan | Hasil |
| --- | --- | --- |
| Database baru, semua migrasi | ya | 8 tabel newsletter + 1 view + 9 indeks eksplisit terbentuk |
| Produksi: 0001–0007 + 0009 (0008 redeem ditunda) | ya, mandiri | Tidak ada objek redeem yang dibuat |
| Preview: 0001–0009 termasuk 0008 | ya | Bersama tabel redeem, tanpa konflik |
| Database berisi users & progress | ya | Data lama utuh; tidak ada row subscriber baru |
| Menjalankan ulang 0010 dan 0011 | ya | `IF NOT EXISTS`, aman |

Urutan saat siap mengaktifkan:

1. Deploy kode ke Preview. Tidak ada migrasi otomatis.
2. Backup D1 dengan workflow `D1 backup and migration` (mode `backup-only`) — itu tetap satu-satunya jalur backup dan guardrail-nya tidak diubah.
3. **Penerapan selektif 0010 dan 0011** untuk tiap environment (Preview `0001–0009` termasuk 0008, atau produksi `0001–0007` + `0009` tanpa 0008): jangan jalankan mode `migrate` pada `scripts/d1-ops.mjs`, karena guardrail sengaja menolak riwayat yang melewati 0008 dan akan ikut menerapkan 0008. Terapkan manual setelah backup terverifikasi (lihat `NEWSLETTER-OPERATIONS.md` §1.2):
   ```bash
   wrangler d1 execute <nama-db-preview-atau-produksi> --remote --file migrations/0010_newsletter.sql
   wrangler d1 execute <nama-db-preview-atau-produksi> --remote --file migrations/0011_newsletter_quota_usage.sql
   wrangler d1 execute <nama-db> --remote --command "SELECT name FROM sqlite_master WHERE name LIKE 'newsletter_%' ORDER BY name" --json
   ```
   Jangan menulis ke `d1_migrations` tanpa persetujuan pemilik; guardrail `checkHistory` tidak diubah dan ledger direkonsiliasi terpisah saat 0008 diaktifkan.
4. Pemulihan: bila hasil migrasi tidak sesuai, hentikan, semua flag tetap aman (`NEWSLETTER_DRY_RUN=true`), lalu ikuti `docs/pages-d1-operations.md` (backup terverifikasi, simulasi di database terisolasi, konfirmasi target dan recovery point dengan pemilik, persetujuan pemilik, verifikasi data dan pencabutan sesi). Jangan mengimpor ke database aktif dan jangan `DROP` objek; karena 0010/0011 aditif, fix-forward lebih disarankan.
5. Isi env: `NEWSLETTER_ADMIN_USER_IDS`, `NEWSLETTER_TOKEN_SECRET`, `RESEND_WEBHOOK_SECRET`; biarkan switch aman.
6. `NEWSLETTER_ENABLED=true` → uji dry-run di Preview.
7. Setelah review: `NEWSLETTER_SEND_ENABLED=true`, `NEWSLETTER_DRY_RUN=false`. Rollback: balik flag ke nilai aman (`NEWSLETTER_SEND_ENABLED=false`, `NEWSLETTER_SCHEDULER_ENABLED=false`, `NEWSLETTER_DRY_RUN=true`, lalu `NEWSLETTER_ENABLED=false`) — langsung berlaku tanpa deploy — atau revert commit. Consent/suppression tidak boleh dihapus saat rollback.

## 11. Estimasi biaya

Cloudflare Pages/Functions/D1 masih dalam kuota gratis. Resend Free: 3.000 email/bulan, maks 100/hari (UTC); Pro $20/bulan untuk 50.000 email tanpa batas harian (overage $0,90/1.000). Pakai `NEWSLETTER_DAILY_QUOTA=100` di paket Free karena kuota dipakai bersama email transaksional; dengan `NEWSLETTER_TRANSACTIONAL_RESERVE=20` anggaran newsletter maksimal 80/hari sebelum dikurangi pemakaian transaksional yang tercatat. Batas jaminan reserve dijelaskan di `NEWSLETTER-OPERATIONS.md` §2.

## 12. Pengujian

- `tests/newsletter.test.mjs` — consent, token, preferences/one-click, suppression, otorisasi admin, duplikasi, webhook, klik, rate limit, dry-run, lock, segmen, template, campaign 1.
- `tests/newsletter-delivery.test.mjs` — dua worker paralel, lease kedaluwarsa, retry 503/429/400, batas percobaan, kuota bersama, pause/cancel, status campaign, scheduler multi-batch + auth, integrasi middleware, GET unsubscribe, verifikasi email, verifikasi/email mismatch, dry-run vs perubahan segmen, matriks migrasi, atribusi, header email.
- `tests/newsletter-quota.test.mjs` — validasi ketat kuota/reserve di runtime, endpoint manual, scheduler, override, dan preflight; batas valid (kuota 1), paralel; cadangan transaksional yang tak bisa dilewati override; penghitung transaksional best-effort; bounce/complaint tetap memakai kuota hari ini; klaim aktif tanpa hitung ganda.
- `tests/d1-shim.mjs` menjalankan migrasi SQL asli pada `node:sqlite`; provider selalu di-stub dan `fetch` diblokir.

## 13. Batasan yang diketahui

- Pelacakan klik memakai redirect pihak pertama; tidak ada pixel pembuka.
- Scheduler belum disambungkan ke cron; endpoint-nya terkunci sampai diaktifkan.
- Pengiriman berjalan per batch kecil (≤50 per panggilan); kampanye besar butuh beberapa panggilan worker/scheduler.
- Setelah `attempts` habis, delivery `failed` tetap tercatat dan bisa ditindaklanjuti manual (tidak dikirim ulang otomatis).
- Preview email memakai data dummy dan font sistem; rendering akhir bergantung pada klien email.
