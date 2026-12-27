BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE CHECK(length(username) BETWEEN 3 AND 32),
  salt BLOB NOT NULL CHECK(length(salt)=16),
  verifier BLOB NOT NULL CHECK(length(verifier)=32),
  revision INTEGER NOT NULL DEFAULT 0 CHECK(revision>=0),
  snapshot TEXT CHECK(snapshot IS NULL OR (json_valid(snapshot) AND length(CAST(snapshot AS BLOB))<=8388608))
) STRICT;

CREATE TABLE IF NOT EXISTS sessions (
  digest BLOB PRIMARY KEY CHECK(length(digest)=32),
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
) STRICT;

CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);
PRAGMA user_version = 1;
COMMIT;
