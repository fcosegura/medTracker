CREATE TABLE IF NOT EXISTS treatments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL CHECK (status IN ('active','archived')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS medications (
  id TEXT PRIMARY KEY,
  treatment_id TEXT NOT NULL REFERENCES treatments(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('scheduled','free')),
  dose_amount REAL NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS dose_events (
  id TEXT PRIMARY KEY,
  medication_id TEXT NOT NULL REFERENCES medications(id) ON DELETE CASCADE,
  scheduled_at TEXT NOT NULL,
  taken_at TEXT,
  dose_amount REAL NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','completed','skipped')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_medications_treatment ON medications(treatment_id);
CREATE INDEX IF NOT EXISTS idx_dose_events_medication ON dose_events(medication_id);
CREATE INDEX IF NOT EXISTS idx_dose_events_scheduled ON dose_events(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_dose_events_status ON dose_events(status);
