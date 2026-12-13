-- بَصْمة — initial schema. Idempotent: safe to run more than once.

CREATE TABLE IF NOT EXISTS businesses (
  id           TEXT PRIMARY KEY,
  slug         TEXT NOT NULL UNIQUE,
  name         TEXT NOT NULL,
  name_clean   TEXT NOT NULL,
  category     TEXT NOT NULL,
  city         TEXT NOT NULL,
  phone        TEXT,
  description  TEXT,
  palette      TEXT NOT NULL,
  pair         TEXT NOT NULL,
  construction TEXT NOT NULL,
  shape        TEXT NOT NULL,
  seed         INTEGER NOT NULL DEFAULT 0,
  is_example   INTEGER NOT NULL DEFAULT 0,
  hidden       INTEGER NOT NULL DEFAULT 0,
  views        INTEGER NOT NULL DEFAULT 0,
  og_png       TEXT,
  ip_hash      TEXT,
  created_at   TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_businesses_slug ON businesses (slug);
CREATE INDEX IF NOT EXISTS idx_businesses_created ON businesses (created_at);
CREATE INDEX IF NOT EXISTS idx_businesses_ip ON businesses (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_businesses_example ON businesses (is_example, hidden);

CREATE TABLE IF NOT EXISTS admin_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  action     TEXT NOT NULL,
  target     TEXT,
  created_at TEXT NOT NULL
);
