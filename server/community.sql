-- Independent of the digest-based unlisted link store. Revocation drops all payload.
CREATE TABLE IF NOT EXISTS community_posts (
  id TEXT PRIMARY KEY CHECK(length(id)=36),
  owner INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL CHECK(length(request_id)=36),
  created INTEGER NOT NULL CHECK(created>0),
  hidden INTEGER NOT NULL DEFAULT 0 CHECK(hidden IN (0,1)),
  payload TEXT CHECK(payload IS NULL OR (json_valid(payload) AND length(CAST(payload AS BLOB))<=98304)),
  search_key TEXT,
  CHECK((payload IS NULL)=(search_key IS NULL)),
  UNIQUE(owner,request_id)
) STRICT;
CREATE INDEX IF NOT EXISTS community_latest ON community_posts(created DESC,id) WHERE payload IS NOT NULL;
CREATE INDEX IF NOT EXISTS community_owner ON community_posts(owner,created DESC) WHERE payload IS NOT NULL;
CREATE TABLE IF NOT EXISTS community_favorites (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  PRIMARY KEY(user_id, post)
) STRICT;
CREATE INDEX IF NOT EXISTS community_fav_post ON community_favorites(post);
CREATE TABLE IF NOT EXISTS community_reports (
  post TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  reporter INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK(reason IN ('spam','abuse','privacy','other')),
  created INTEGER NOT NULL,
  handled INTEGER NOT NULL DEFAULT 0 CHECK(handled IN (0,1)),
  PRIMARY KEY(post,reporter)
) STRICT;
CREATE INDEX IF NOT EXISTS community_reporter ON community_reports(reporter);
CREATE INDEX IF NOT EXISTS community_inbox ON community_reports(created) WHERE handled=0;
