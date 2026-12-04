CREATE TABLE IF NOT EXISTS link_clicks (
  profile_id INTEGER NOT NULL,
  url TEXT NOT NULL,
  day TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_id, url, day)
);
