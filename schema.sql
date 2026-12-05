-- stripes.lol platform database (Cloudflare D1)

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,     -- the public UID (the owner, stripes, is 0)
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL DEFAULT '',
  pass_hash TEXT,                           -- NULL = reserved, not claimed yet; "!" = Discord-only, no password
  pass_salt TEXT,
  created_at INTEGER NOT NULL,
  premium INTEGER NOT NULL DEFAULT 0,
  premium_at INTEGER,
  is_admin INTEGER NOT NULL DEFAULT 0,
  banned INTEGER NOT NULL DEFAULT 0,
  bio TEXT NOT NULL DEFAULT '',
  avatar TEXT,                              -- file id (kind avatar) or a site path
  links TEXT NOT NULL DEFAULT '[]',         -- JSON [{label,url,icon}]
  theme TEXT NOT NULL DEFAULT '{}',         -- JSON, validated on save
  views INTEGER NOT NULL DEFAULT 0,
  views_month INTEGER NOT NULL DEFAULT 0,
  month TEXT NOT NULL DEFAULT '',
  custom TEXT,                              -- Premium custom code, JSON {html, css, mode}, already cleaned
  discord_id TEXT,                          -- linked Discord account (sign in with Discord)
  discord_name TEXT,
  tfa INTEGER NOT NULL DEFAULT 0            -- 1 = password logins need a code sent as a Discord DM
);
CREATE UNIQUE INDEX IF NOT EXISTS users_discord ON users (discord_id);
CREATE INDEX IF NOT EXISTS users_views ON users (views DESC);
CREATE INDEX IF NOT EXISTS users_month ON users (month, views_month DESC);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user_id);

CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  kind TEXT NOT NULL,                       -- file | avatar | bg | music
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  size INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  downloads INTEGER NOT NULL DEFAULT 0,
  public INTEGER NOT NULL DEFAULT 1,
  chunks INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS files_user ON files (user_id, created_at DESC);

-- One counted view per visitor per profile per day.
CREATE TABLE IF NOT EXISTS view_log (
  profile_id INTEGER NOT NULL,
  visitor TEXT NOT NULL,
  day TEXT NOT NULL,
  PRIMARY KEY (profile_id, visitor, day)
);

-- Generic counters for rate limits and per-visitor daily caps.
CREATE TABLE IF NOT EXISTS counters (
  key TEXT PRIMARY KEY,
  window INTEGER NOT NULL,
  count INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,                       -- profile | file
  target TEXT NOT NULL,
  reason TEXT NOT NULL,
  reporter TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  resolved INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS payments (
  session_id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  amount INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

-- Square orders made for a checkout link, so the payment webhook knows who paid (src/square.js).
CREATE TABLE IF NOT EXISTS square_orders (
  order_id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

-- Uploads in progress (files are sent in chunks; see src/storage.js).
CREATE TABLE IF NOT EXISTS uploads (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  kind TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  size INTEGER NOT NULL,
  chunks INTEGER NOT NULL,
  next INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS link_clicks (
  profile_id INTEGER NOT NULL,
  url TEXT NOT NULL,
  day TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_id, url, day)
);

-- A password login waiting for its Discord code (10 minutes, 5 tries).
CREATE TABLE IF NOT EXISTS login_codes (
  ticket_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0
);

-- Someone who came back from Discord without a page yet, picking a name (15 minutes).
CREATE TABLE IF NOT EXISTS oauth_pending (
  token_hash TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  discord_name TEXT,
  expires_at INTEGER NOT NULL
);

-- Files already copied from KV to R2 (src/storage.js copyToR2). ok = 0: KV had no data for it.
CREATE TABLE IF NOT EXISTS r2_moved (
  id TEXT PRIMARY KEY,
  moved_at INTEGER NOT NULL,
  ok INTEGER NOT NULL DEFAULT 1
);
