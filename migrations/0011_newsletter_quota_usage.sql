-- Shared Resend daily quota accounting for transactional email (verification
-- and password reset). Newsletter deliveries are counted from
-- newsletter_deliveries, so only transactional sends are recorded here. The
-- rows only ever store a UTC date and a counter: no email address or user id.
CREATE TABLE IF NOT EXISTS newsletter_quota_usage (
  day TEXT PRIMARY KEY,
  transactional_sent INTEGER NOT NULL DEFAULT 0 CHECK (transactional_sent >= 0),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
