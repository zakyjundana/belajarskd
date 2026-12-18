PRAGMA foreign_keys = ON;

-- Premium products are access entitlements, not payment-provider plans.
CREATE TABLE IF NOT EXISTS access_products (
  sku TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  duration_days INTEGER NOT NULL CHECK (duration_days > 0 AND duration_days <= 3650),
  is_active INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT INTO access_products (sku, name, duration_days, is_active)
VALUES
  ('premium_30d', 'Belajar SKD Premium 30 Hari', 30, 1),
  ('premium_90d', 'Belajar SKD Premium 90 Hari', 90, 1)
ON CONFLICT(sku) DO NOTHING;

-- One batch represents one externally confirmed marketplace order.
-- purchased_at is supplied by an authorized admin from the confirmed order.
CREATE TABLE IF NOT EXISTS redeem_batches (
  id TEXT PRIMARY KEY,
  product_sku TEXT NOT NULL REFERENCES access_products(sku),
  external_order_ref TEXT NOT NULL UNIQUE,
  purchased_at TEXT NOT NULL,
  access_expires_at TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (julianday(access_expires_at) > julianday(purchased_at))
);

CREATE TABLE IF NOT EXISTS redeem_codes (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL UNIQUE REFERENCES redeem_batches(id),
  token_hash TEXT NOT NULL UNIQUE,
  token_hint TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'AVAILABLE'
    CHECK (status IN ('AVAILABLE', 'REDEEMED', 'REVOKED')),
  redeemed_by TEXT REFERENCES users(id),
  redeemed_at TEXT,
  redemption_id TEXT UNIQUE,
  revoked_by TEXT REFERENCES users(id),
  revoked_at TEXT,
  revocation_id TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (
    (status = 'AVAILABLE' AND redeemed_by IS NULL AND redeemed_at IS NULL AND redemption_id IS NULL AND revoked_by IS NULL AND revoked_at IS NULL AND revocation_id IS NULL)
    OR (status = 'REDEEMED' AND redeemed_by IS NOT NULL AND redeemed_at IS NOT NULL AND redemption_id IS NOT NULL AND revoked_by IS NULL AND revoked_at IS NULL AND revocation_id IS NULL)
    OR (status = 'REVOKED' AND redeemed_by IS NULL AND redeemed_at IS NULL AND redemption_id IS NULL AND revoked_by IS NOT NULL AND revoked_at IS NOT NULL AND revocation_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_redeem_codes_status_created
  ON redeem_codes(status, created_at DESC);

CREATE TABLE IF NOT EXISTS user_entitlements (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_sku TEXT NOT NULL REFERENCES access_products(sku),
  redeem_code_id TEXT NOT NULL UNIQUE REFERENCES redeem_codes(id),
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (julianday(ends_at) > julianday(starts_at))
);

CREATE INDEX IF NOT EXISTS idx_user_entitlements_active
  ON user_entitlements(user_id, ends_at DESC);

CREATE TABLE IF NOT EXISTS redeem_events (
  id TEXT PRIMARY KEY,
  redeem_code_id TEXT NOT NULL REFERENCES redeem_codes(id),
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  event_type TEXT NOT NULL CHECK (event_type IN ('GENERATED', 'REDEEMED', 'REVOKED')),
  details_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_redeem_events_code_created
  ON redeem_events(redeem_code_id, created_at DESC);
