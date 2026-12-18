# Redeem System — Step 01 and Step 02

This implementation adds the product/entitlement schema and the first secure redeem engine. It is intentionally separate from the existing KlikQRIS voluntary-donation flow.

## Product decisions

- Premium access duration starts at the confirmed marketplace purchase timestamp, not when the code is redeemed.
- A code is issued manually by an authorized admin after an order is confirmed.
- One marketplace order reference can receive only one redeem code.
- The buyer must redeem the code before the purchase-based access expiry.
- Redeeming creates an entitlement whose `starts_at` and `ends_at` are copied from the purchase record. Redeeming late does not extend the access period.
- Initial SKUs are `premium_30d` and `premium_90d`. Marketplace prices are intentionally not stored in D1; they remain configurable in the marketplace listing.

## Database

Apply `migrations/0008_redeem_system.sql` after migrations 0001–0007 to both Preview and Production D1 databases, in that order.

The migration creates:

- `access_products`: available access products and duration.
- `redeem_batches`: one record per confirmed external order, including purchase and expiry timestamps.
- `redeem_codes`: SHA-256 token hashes, one-time status, and redemption claim.
- `user_entitlements`: account-scoped access periods.
- `redeem_events`: minimal audit events for issue and redemption.

The migration seeds the two initial SKUs. It does not alter the existing `plans`, `payments`, donations, or KlikQRIS records.

## Required Cloudflare configuration

Set `REDEEM_ADMIN_USER_IDS` as a secret or environment variable in each Pages environment. Its value is a comma-separated allowlist of internal Belajar SKD user IDs allowed to issue codes, for example:

```text
REDEEM_ADMIN_USER_IDS=<internal-user-id>
```

Use the internal `users.id` value, not an email address. If the variable is missing or empty, code issuance is denied. Do not expose this variable to client-side code.

The existing `DB` and `SESSION_SECRET` bindings are also required. No KlikQRIS credentials or payment switches are used by this redeem flow.

## Manual fulfillment workflow

1. Confirm that the marketplace order is paid/confirmed under the marketplace's permitted seller workflow.
2. Sign in to Belajar SKD using an account whose internal user ID is in `REDEEM_ADMIN_USER_IDS`.
3. Call `POST /api/admin/redeem/generate` from the same origin with:
   ```json
   {
     "sku": "premium_30d",
     "orderReference": "SHOPEE-ORDER-REFERENCE",
     "purchasedAt": "2026-12-14T08:30:00+07:00"
   }
   ```
4. Save the returned plaintext code and send it to the buyer through a marketplace-approved delivery channel. The plaintext is returned once only; D1 stores only its SHA-256 hash.
5. The buyer signs in to Belajar SKD and sends the code to `POST /api/redeem`:
   ```json
   { "code": "BSKD-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" }
   ```
6. The buyer can inspect active access through `GET /api/entitlements`.

## Step 03 — Buyer activation page

- Public page: `/redeem.html`.
- Requires a signed-in, email-verified account before showing the activation form.
- Sends the code to `POST /api/redeem`; does not store the code in browser storage.
- Shows the purchase-based start and expiry timestamps returned by the server.
- Displays the account's currently active entitlement through `GET /api/entitlements`.
- The account page links to the activation page.

## Step 04 — Admin fulfillment dashboard

- Admin page: `/admin/redeem.html`. The URL is not an authorization boundary.
- The page checks the signed-in account and verifies admin access through the protected list endpoint before showing controls.
- Admins can issue a code from a confirmed order, choose the 30- or 90-day SKU, and enter the purchase date/time in WIB.
- The plaintext code appears only in the immediate successful issuance response. The dashboard does not persist it in local storage or list history.
- Admins can revoke unused codes and inspect the latest 50 issuance records. History shows only the last four characters as a hint, never the complete code.
- Manual delivery remains the operator's responsibility through a marketplace-approved channel.

## API behavior

### `POST /api/admin/redeem/generate`

- Requires a verified authenticated session, same-origin request, and admin allowlist membership.
- Requires an active SKU, unique order reference, and ISO-8601 purchase timestamp with timezone.
- Rejects future purchase timestamps (with five minutes of clock-skew tolerance) and orders whose purchase-based access period has already ended.
- Returns the plaintext token once with `Cache-Control: no-store`.
- The token's redeem-by deadline is the purchase-based entitlement expiry.

### `POST /api/redeem`

- Requires a verified authenticated session and same-origin request.
- Applies IP and token-identity rate limits using the existing hashed rate-limit buckets.
- Normalizes token case, validates its format, and hashes it before database lookup.
- Uses a transactional D1 batch and unique redemption claim to ensure one code cannot grant access to multiple accounts.
- Rejects unknown, revoked, previously redeemed, or expired codes.
- Creates the entitlement with the original purchase timestamp and calculated expiry.

### `POST /api/admin/redeem/revoke`

- Requires a verified authenticated session, same-origin request, and admin allowlist membership.
- Revokes only unused codes and records the action in `redeem_events`.
- A redeemed code cannot be revoked through this endpoint because that would require an explicit entitlement-reversal/support workflow.

### `GET /api/admin/redeem/list?limit=50`

Returns the latest issuance records for an allowlisted admin. The limit is capped at 50. Plaintext codes and customer PII are not returned.

### `GET /api/entitlements`

Returns only the authenticated account's currently active entitlements.

### `GET /api/access`

Now includes active redeemed entitlements in the existing `fullAccess` calculation. Existing donation and legacy subscription behavior is preserved.

## Security and operational notes

- Never log or persist plaintext redeem tokens.
- Keep `REDEEM_ADMIN_USER_IDS` server-side and restrict it to trusted maintainers.
- Do not put customer names, email addresses, phone numbers, or addresses in `orderReference`.
- The external order reference is unique to prevent duplicate code issuance for one order.
- Unused codes can be revoked through the admin API if accidentally disclosed. A redeemed entitlement cannot yet be reversed through the API.
- The current code issuer is an API foundation, not a finished admin UI or automated Shopee integration.
- Do not activate production sales until the migration is applied, admin allowlist is configured, the test suite passes, and manual fulfillment has been verified in Preview.

## Verification

Run:

```bash
npm test
npm run audit:questions
npm run audit:tkp-scores
```

The redeem-specific tests cover token format and hashing, purchase-based expiry, admin allowlisting, single-use redemption, and concurrent redemption attempts. Step 03 and Step 04 browser flows still require Preview end-to-end verification after applying the migration and configuring the admin allowlist.

## Staged release

Redeem remains off unless REDEEM_ENABLED is exactly true and REDEEM_ADMIN_USER_IDS contains a trusted operator. With either missing, checkout and donation access retain their previous behavior, the navigation links are hidden and the redeem routes return 404. All existing verified login and per-operator checks still apply when enabled. Before enabling production, confirm the schema and backup, test issuance, activation, persistence and revocation in authenticated Preview and confirm the intended operators. Do not enable sales as part of a code-only release.
