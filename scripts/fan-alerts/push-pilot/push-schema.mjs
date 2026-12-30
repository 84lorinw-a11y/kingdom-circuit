// The pilot can share a D1 binding with the email prototype; each table here is independent.
export const pushSchema = [
  'CREATE TABLE IF NOT EXISTS push_keys (slot INTEGER PRIMARY KEY CHECK(slot=1), private_jwk TEXT NOT NULL)',
  `CREATE TABLE IF NOT EXISTS push_devices (
    id TEXT PRIMARY KEY, endpoint TEXT UNIQUE NOT NULL, keys TEXT NOT NULL, preferences TEXT NOT NULL,
    created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS push_sent (
    device_id TEXT NOT NULL REFERENCES push_devices(id) ON DELETE CASCADE, show_id TEXT NOT NULL,
    state TEXT NOT NULL, retry_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(device_id,show_id))`,
  `CREATE TABLE IF NOT EXISTS push_tests (
    id TEXT PRIMARY KEY, device_id TEXT NOT NULL REFERENCES push_devices(id) ON DELETE CASCADE,
    receipt_hash TEXT UNIQUE NOT NULL, created_at INTEGER NOT NULL, state TEXT NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS push_tests_device_at ON push_tests(device_id,created_at)',
  'CREATE TABLE IF NOT EXISTS push_rates (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS push_rates_expires ON push_rates(expires)'
];
