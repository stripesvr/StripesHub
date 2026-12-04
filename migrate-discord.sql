-- Discord sign-in and two-step login codes sent as Discord DMs.
ALTER TABLE users ADD COLUMN discord_id TEXT;
ALTER TABLE users ADD COLUMN discord_name TEXT;
ALTER TABLE users ADD COLUMN tfa INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX IF NOT EXISTS users_discord ON users (discord_id);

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
