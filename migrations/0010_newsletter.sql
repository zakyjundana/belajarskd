-- Newsletter and retention system. Additive only: no existing table is altered
-- and no row is inserted, so every existing account stays unsubscribed until
-- the owner explicitly opts in.

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  status TEXT NOT NULL DEFAULT 'subscribed' CHECK (status IN ('subscribed', 'unsubscribed')),
  consent_source TEXT NOT NULL,
  consent_policy_version TEXT NOT NULL,
  consented_at TEXT,
  unsubscribed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_status
  ON newsletter_subscribers(status, created_at DESC);

CREATE TABLE IF NOT EXISTS newsletter_campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  template TEXT NOT NULL CHECK (template IN ('welcome', 'reactivation', 'weekly', 'feature', 'referral', 'campaign_one')),
  subject TEXT NOT NULL,
  preheader TEXT NOT NULL DEFAULT '',
  content_json TEXT NOT NULL DEFAULT '{}',
  segment TEXT NOT NULL DEFAULT 'all_subscribed',
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'scheduled', 'sending', 'paused', 'sent', 'cancelled')),
  scheduled_at TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  sent_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_newsletter_campaigns_status
  ON newsletter_campaigns(status, scheduled_at);

CREATE TABLE IF NOT EXISTS newsletter_deliveries (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES newsletter_campaigns(id) ON DELETE CASCADE,
  subscriber_id TEXT NOT NULL REFERENCES newsletter_subscribers(id) ON DELETE CASCADE,
  email TEXT NOT NULL COLLATE NOCASE,
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'dry_run', 'sent', 'failed', 'bounced', 'complained', 'skipped')),
  provider_message_id TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  next_attempt_at TEXT,
  sent_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (campaign_id, subscriber_id)
);

CREATE INDEX IF NOT EXISTS idx_newsletter_deliveries_campaign_status
  ON newsletter_deliveries(campaign_id, status);

CREATE INDEX IF NOT EXISTS idx_newsletter_deliveries_provider
  ON newsletter_deliveries(provider_message_id);

CREATE TABLE IF NOT EXISTS newsletter_events (
  id TEXT PRIMARY KEY,
  campaign_id TEXT,
  delivery_id TEXT,
  subscriber_id TEXT,
  event_type TEXT NOT NULL
    CHECK (event_type IN ('delivered', 'bounce', 'complaint', 'click', 'unsubscribe', 'skipped')),
  provider_event_id TEXT UNIQUE,
  detail_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_newsletter_events_campaign_type
  ON newsletter_events(campaign_id, event_type);

CREATE INDEX IF NOT EXISTS idx_newsletter_events_delivery
  ON newsletter_events(delivery_id, event_type);

CREATE TABLE IF NOT EXISTS newsletter_suppressions (
  email TEXT PRIMARY KEY COLLATE NOCASE,
  reason TEXT NOT NULL CHECK (reason IN ('bounce', 'complaint', 'manual')),
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS newsletter_consent_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  email TEXT NOT NULL COLLATE NOCASE,
  action TEXT NOT NULL CHECK (action IN ('subscribed', 'unsubscribed', 'resubscribed', 'suppressed')),
  source TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_newsletter_consent_logs_email
  ON newsletter_consent_logs(email, created_at DESC);

-- Segment source. Segments are evaluated in application code against this view
-- so the definitions live next to the dashboard that explains them.
CREATE VIEW IF NOT EXISTS newsletter_audience AS
SELECT
  s.id AS subscriber_id,
  s.user_id AS user_id,
  s.email AS email,
  s.status AS subscriber_status,
  u.created_at AS joined_at,
  (
    SELECT MAX(activity_at) FROM (
      SELECT MAX(p.updated_at) AS activity_at FROM user_learning_progress p WHERE p.user_id = s.user_id
      UNION ALL
      SELECT MAX(a.finished) AS activity_at FROM skd_attempts a
        WHERE a.user_id = s.user_id AND a.finished IS NOT NULL
      UNION ALL
      SELECT MAX(ss.created_at) AS activity_at FROM auth_sessions ss WHERE ss.user_id = s.user_id
    )
  ) AS last_seen,
  EXISTS (
    SELECT 1 FROM skd_attempts a WHERE a.user_id = s.user_id AND a.finished IS NOT NULL
  ) AS has_tryout
FROM newsletter_subscribers s
LEFT JOIN users u ON u.id = s.user_id;
