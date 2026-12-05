-- Table for the one-time KV -> R2 file copy. Run once:
--   npx wrangler d1 execute stripes-lol --remote --file migrate-r2.sql
CREATE TABLE IF NOT EXISTS r2_moved (
  id TEXT PRIMARY KEY,
  moved_at INTEGER NOT NULL,
  ok INTEGER NOT NULL DEFAULT 1
);
