-- Optional sharing extension 1. Compatible with the account schema at user_version=1.
BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS repertoire_shares (
  id TEXT PRIMARY KEY CHECK(length(id)=36),
  owner INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  digest BLOB NOT NULL UNIQUE CHECK(length(digest)=32),
  version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  updated_at INTEGER NOT NULL CHECK(updated_at>0),
  payload TEXT NOT NULL CHECK(json_valid(payload) AND length(CAST(payload AS BLOB))<=98304)
) STRICT;
CREATE INDEX IF NOT EXISTS shares_by_owner ON repertoire_shares(owner,updated_at DESC);
COMMIT;
