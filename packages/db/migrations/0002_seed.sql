DELETE FROM dose_events;
DELETE FROM medications;
DELETE FROM treatments;

INSERT INTO treatments (id, name, notes, status, created_at, updated_at)
VALUES ('t1', 'Tratamiento demo', 'Seed local', 'active', datetime('now'), datetime('now'));

INSERT INTO medications (id, treatment_id, name, kind, dose_amount, created_at, updated_at)
VALUES
  ('m1', 't1', 'Ibuprofeno', 'scheduled', 400, datetime('now'), datetime('now')),
  ('m2', 't1', 'Vitamina D', 'free', 1, datetime('now'), datetime('now'));

INSERT OR REPLACE INTO medication_schedule_configs
  (medication_id, start_date, end_date, interval_hours, first_dose_time, updated_at)
VALUES
  ('m1', '2026-05-07', '2026-05-08', 12, '08:00', datetime('now'));

INSERT INTO dose_events (id, medication_id, scheduled_at, taken_at, dose_amount, status, created_at, updated_at)
VALUES
  ('d1', 'm1', '2026-05-07T08:00:00.000Z', '2026-05-07T08:05:00.000Z', 400, 'completed', datetime('now'), datetime('now')),
  ('d2', 'm1', '2026-05-07T20:00:00.000Z', NULL, 400, 'pending', datetime('now'), datetime('now'));
