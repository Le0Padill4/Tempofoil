CREATE TABLE IF NOT EXISTS contest_opt_in (
  member INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  audience TEXT NOT NULL CHECK(audience IN ('private','friends','public'))
) STRICT;
CREATE TABLE IF NOT EXISTS contest_events (
  id TEXT PRIMARY KEY,
  slot TEXT NOT NULL UNIQUE,
  offering TEXT NOT NULL CHECK(json_valid(offering)),
  definition TEXT NOT NULL CHECK(json_valid(definition)),
  sender INTEGER REFERENCES users(id) ON DELETE CASCADE,
  recipient INTEGER REFERENCES users(id) ON DELETE CASCADE,
  ends INTEGER NOT NULL,
  CHECK((sender IS NULL AND recipient IS NULL) OR
    (sender IS NOT NULL AND recipient IS NOT NULL AND sender <> recipient))
) STRICT;
CREATE INDEX IF NOT EXISTS contest_ends ON contest_events(ends);
CREATE INDEX IF NOT EXISTS contest_sender ON contest_events(sender,ends);
CREATE INDEX IF NOT EXISTS contest_recipient ON contest_events(recipient,ends);
CREATE TABLE IF NOT EXISTS contest_entries (
  event TEXT NOT NULL REFERENCES contest_events(id) ON DELETE CASCADE,
  member INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  registered INTEGER NOT NULL,
  started INTEGER,
  submitted INTEGER,
  answer TEXT CHECK(answer IS NULL OR json_valid(answer)),
  valid INTEGER CHECK(valid IN (0,1)),
  score REAL,
  PRIMARY KEY(event,member),
  CHECK(submitted IS NULL OR (started IS NOT NULL AND answer IS NOT NULL AND valid IS NOT NULL AND score IS NOT NULL))
) STRICT;
CREATE INDEX IF NOT EXISTS contest_entries_member ON contest_entries(member,registered);
CREATE INDEX IF NOT EXISTS contest_entries_week ON contest_entries(submitted,member);
