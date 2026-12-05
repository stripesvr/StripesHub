-- Adds the table Square checkout needs. Run once:
--   npx wrangler d1 execute stripes-lol --remote --file migrate-square.sql
CREATE TABLE IF NOT EXISTS square_orders (
  order_id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
