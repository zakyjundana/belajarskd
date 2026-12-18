-- 0008 is reserved for redeem (#39). Independent of redeem tables.
CREATE TABLE IF NOT EXISTS skd_targets (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target TEXT NOT NULL,
  PRIMARY KEY(user_id,target)
);
CREATE TABLE IF NOT EXISTS skd_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  packet INTEGER NOT NULL CHECK(packet BETWEEN 1 AND 10),
  started INTEGER NOT NULL,
  finished INTEGER,
  twk INTEGER CHECK(twk BETWEEN 0 AND 150),
  tiu INTEGER CHECK(tiu BETWEEN 0 AND 175),
  tkp INTEGER CHECK(tkp BETWEEN 45 AND 225)
);
CREATE INDEX IF NOT EXISTS skd_best ON skd_attempts(user_id,finished);
CREATE INDEX IF NOT EXISTS skd_period ON skd_attempts(finished);
CREATE TABLE IF NOT EXISTS skd_alias (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  alias TEXT UNIQUE NOT NULL
);
