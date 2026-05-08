CREATE TABLE IF NOT EXISTS medication_schedule_configs (
  medication_id TEXT PRIMARY KEY REFERENCES medications(id) ON DELETE CASCADE,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  interval_hours INTEGER NOT NULL,
  first_dose_time TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_schedule_configs_interval
  ON medication_schedule_configs(interval_hours);
