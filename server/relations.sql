CREATE TABLE IF NOT EXISTS social_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display TEXT NOT NULL CHECK(length(display) BETWEEN 1 AND 40),
  avatar TEXT NOT NULL CHECK(avatar IN ('knight', 'rook', 'king', 'bishop')),
  discoverable INTEGER NOT NULL DEFAULT 0 CHECK(discoverable IN (0,1)),
  share_progress INTEGER NOT NULL DEFAULT 0 CHECK(share_progress IN (0,1)),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision >= 1)
) STRICT;
CREATE INDEX IF NOT EXISTS social_search ON social_profiles(user_id) WHERE discoverable = 1;

CREATE TABLE IF NOT EXISTS social_friends (
  low INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  high INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  requester INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  accepted INTEGER NOT NULL DEFAULT 0 CHECK(accepted IN (0,1)),
  PRIMARY KEY(low,high),
  CHECK(low < high AND requester IN (low,high))
) STRICT;
CREATE INDEX IF NOT EXISTS social_friend_high ON social_friends(high);
CREATE INDEX IF NOT EXISTS social_pending ON social_friends(requester) WHERE accepted = 0;

CREATE TABLE IF NOT EXISTS social_blocks (
  owner INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY(owner,target),
  CHECK(owner <> target)
) STRICT;
CREATE INDEX IF NOT EXISTS social_blocked_target ON social_blocks(target);

CREATE TABLE IF NOT EXISTS social_reports (
  reporter INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK(reason IN ('spam','abuse','impersonation')),
  created_at INTEGER NOT NULL,
  PRIMARY KEY(reporter,target),
  CHECK(reporter <> target)
) STRICT;
CREATE INDEX IF NOT EXISTS social_reports_target ON social_reports(target);
