-- Renumber two accounts: stripes (the owner) becomes UID 0, and the account at
-- stripes.lol/1 becomes UID 1. Every table that stores a user id moves with it.
-- Each step checks the current state first, so running this twice changes nothing.

-- 1. stripes: 1 -> 0 (only while stripes is still UID 1)
UPDATE sessions  SET user_id    = 0 WHERE user_id    = 1 AND (SELECT username FROM users WHERE id = 1) = 'stripes';
UPDATE files     SET user_id    = 0 WHERE user_id    = 1 AND (SELECT username FROM users WHERE id = 1) = 'stripes';
UPDATE uploads   SET user_id    = 0 WHERE user_id    = 1 AND (SELECT username FROM users WHERE id = 1) = 'stripes';
UPDATE payments  SET user_id    = 0 WHERE user_id    = 1 AND (SELECT username FROM users WHERE id = 1) = 'stripes';
UPDATE view_log  SET profile_id = 0 WHERE profile_id = 1 AND (SELECT username FROM users WHERE id = 1) = 'stripes';
UPDATE link_clicks SET profile_id = 0 WHERE profile_id = 1 AND (SELECT username FROM users WHERE id = 1) = 'stripes';
UPDATE users     SET id = 0 WHERE id = 1 AND username = 'stripes' AND NOT EXISTS (SELECT 1 FROM users WHERE id = 0);

-- 2. the account named "1": its old UID -> 1 (only once UID 1 is free)
UPDATE sessions  SET user_id    = 1 WHERE user_id    = (SELECT id FROM users WHERE username = '1') AND NOT EXISTS (SELECT 1 FROM users WHERE id = 1);
UPDATE files     SET user_id    = 1 WHERE user_id    = (SELECT id FROM users WHERE username = '1') AND NOT EXISTS (SELECT 1 FROM users WHERE id = 1);
UPDATE uploads   SET user_id    = 1 WHERE user_id    = (SELECT id FROM users WHERE username = '1') AND NOT EXISTS (SELECT 1 FROM users WHERE id = 1);
UPDATE payments  SET user_id    = 1 WHERE user_id    = (SELECT id FROM users WHERE username = '1') AND NOT EXISTS (SELECT 1 FROM users WHERE id = 1);
UPDATE view_log  SET profile_id = 1 WHERE profile_id = (SELECT id FROM users WHERE username = '1') AND NOT EXISTS (SELECT 1 FROM users WHERE id = 1);
UPDATE link_clicks SET profile_id = 1 WHERE profile_id = (SELECT id FROM users WHERE username = '1') AND NOT EXISTS (SELECT 1 FROM users WHERE id = 1);
UPDATE users     SET id = 1 WHERE username = '1' AND NOT EXISTS (SELECT 1 FROM users WHERE id = 1);

-- 3. Hourly rate limits are keyed by user id; clear them for the ids that changed hands.
DELETE FROM counters WHERE key IN ('custom:1', 'upload:1', 'custom:0', 'upload:0');
