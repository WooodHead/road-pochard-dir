CREATE TABLE IF NOT EXISTS budget_presets (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  label TEXT NOT NULL,
  voters INTEGER NOT NULL DEFAULT 250,
  seats INTEGER NOT NULL DEFAULT 3,
  portals INTEGER NOT NULL DEFAULT 1,
  billing_cycle TEXT NOT NULL DEFAULT 'annual',
  slugs_json TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS idx_budget_presets_account_time
  ON budget_presets (account_id, updated_at DESC);
