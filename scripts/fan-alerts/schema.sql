PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS config (
  slot INTEGER PRIMARY KEY CHECK(slot=1), release TEXT NOT NULL, day TEXT NOT NULL,
  artists TEXT NOT NULL, synced INTEGER NOT NULL
);
-- Fail the entire D1 batch if a concurrent sync committed another snapshot first.
CREATE TABLE IF NOT EXISTS sync_guard(previous TEXT);
CREATE TRIGGER IF NOT EXISTS require_expected_release BEFORE INSERT ON sync_guard
WHEN COALESCE((SELECT release FROM config WHERE slot=1),'') <> NEW.previous
BEGIN SELECT RAISE(ABORT,'release changed during sync'); END;
CREATE TABLE IF NOT EXISTS fans (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, artists TEXT NOT NULL, zip TEXT NOT NULL,
  radius INTEGER NOT NULL, x REAL NOT NULL, y REAL NOT NULL, z REAL NOT NULL, threshold REAL NOT NULL,
  created INTEGER NOT NULL, confirmed INTEGER, consent_version TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS shows (
  id TEXT PRIMARY KEY, payload TEXT NOT NULL, release TEXT NOT NULL, discovered INTEGER NOT NULL, first_release TEXT NOT NULL,
  visible INTEGER NOT NULL, x REAL, y REAL, z REAL
);
CREATE INDEX IF NOT EXISTS current_shows ON shows(release,discovered);
CREATE TABLE IF NOT EXISTS aliases (alias TEXT PRIMARY KEY, id TEXT NOT NULL REFERENCES shows(id));
CREATE TABLE IF NOT EXISTS pending (
  fan TEXT NOT NULL REFERENCES fans ON DELETE CASCADE, show TEXT NOT NULL REFERENCES shows(id),
  digest TEXT, PRIMARY KEY(fan,show)
);
CREATE INDEX IF NOT EXISTS pending_ready ON pending(digest,fan);
CREATE TABLE IF NOT EXISTS mail (
  id TEXT PRIMARY KEY, fan TEXT NOT NULL REFERENCES fans ON DELETE CASCADE, kind TEXT NOT NULL,
  day TEXT NOT NULL, state TEXT NOT NULL, attempted INTEGER NOT NULL, provider_id TEXT, claim TEXT
);
CREATE INDEX IF NOT EXISTS recent_mail ON mail(fan,kind,attempted);
-- Independent of fan rows: unsubscribing cannot return credits to the send budget.
CREATE TABLE IF NOT EXISTS credits (id TEXT PRIMARY KEY, at INTEGER NOT NULL, kind TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS recent_credits ON credits(at,kind);
CREATE TABLE IF NOT EXISTS rate_limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS blocked (address_hash TEXT PRIMARY KEY);
