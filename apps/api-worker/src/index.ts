import { Hono } from "hono";
import { cors } from "hono/cors";
import { buildDosePlan, recalculateFutureDoses } from "@medtracker/domain";

type Bindings = {
  DB: D1Database;
  AI?: {
    run: (model: string, input: { prompt: string }) => Promise<{ text?: string }>;
  };
};

type MedicationPayload = {
  treatmentId: string;
  name: string;
  kind: "scheduled" | "free";
  doseAmount: number;
  schedule?: {
    startDate: string;
    endDate: string;
    intervalHours: number;
    firstDoseTime: string;
  };
};

const app = new Hono<{ Bindings: Bindings }>();
app.use("*", cors());

app.get("/", (c) => c.json({ ok: true, service: "medtracker-api" }));

app.get("/treatments", async (c) => {
  const status = c.req.query("status");
  const sql =
    status === "archived"
      ? "SELECT * FROM treatments WHERE status='archived' ORDER BY created_at DESC"
      : "SELECT * FROM treatments WHERE status='active' ORDER BY created_at DESC";
  const rows = await c.env.DB.prepare(sql).all();
  return c.json(rows.results ?? []);
});

app.post("/treatments", async (c) => {
  const body = await c.req.json<{ name: string; notes?: string }>();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await c.env.DB.prepare(
    "INSERT INTO treatments (id,name,notes,status,created_at,updated_at) VALUES (?1,?2,?3,'active',?4,?4)"
  )
    .bind(id, body.name, body.notes ?? null, now)
    .run();
  return c.json({ id }, 201);
});

app.post("/treatments/:id/archive", async (c) => {
  const id = c.req.param("id");
  await c.env.DB.prepare(
    "UPDATE treatments SET status='archived', updated_at=?2 WHERE id=?1"
  )
    .bind(id, new Date().toISOString())
    .run();
  return c.json({ ok: true });
});

app.post("/treatments/:id/unarchive", async (c) => {
  const id = c.req.param("id");
  await c.env.DB.prepare(
    "UPDATE treatments SET status='active', updated_at=?2 WHERE id=?1"
  )
    .bind(id, new Date().toISOString())
    .run();
  return c.json({ ok: true });
});

app.put("/treatments/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json<{ name: string; notes?: string }>();
  if (!body.name?.trim()) return c.json({ error: "name is required" }, 400);
  await c.env.DB.prepare(
    "UPDATE treatments SET name=?2, notes=?3, updated_at=?4 WHERE id=?1"
  )
    .bind(id, body.name.trim(), body.notes ?? null, new Date().toISOString())
    .run();
  return c.json({ ok: true });
});

app.delete("/treatments/:id", async (c) => {
  const id = c.req.param("id");
  await c.env.DB.prepare("DELETE FROM treatments WHERE id=?1").bind(id).run();
  return c.json({ ok: true });
});

app.post("/medications", async (c) => {
  const body = await c.req.json<MedicationPayload>();
  const medicationId = crypto.randomUUID();
  const now = new Date().toISOString();
  await c.env.DB.prepare(
    "INSERT INTO medications (id,treatment_id,name,kind,dose_amount,created_at,updated_at) VALUES (?1,?2,?3,?4,?5,?6,?6)"
  )
    .bind(
      medicationId,
      body.treatmentId,
      body.name,
      body.kind,
      body.doseAmount,
      now
    )
    .run();

  if (body.kind === "scheduled" && body.schedule) {
    await c.env.DB.prepare(
      "INSERT OR REPLACE INTO medication_schedule_configs (medication_id,start_date,end_date,interval_hours,first_dose_time,updated_at) VALUES (?1,?2,?3,?4,?5,?6)"
    )
      .bind(
        medicationId,
        body.schedule.startDate,
        body.schedule.endDate,
        body.schedule.intervalHours,
        body.schedule.firstDoseTime,
        now
      )
      .run();

    const plan = buildDosePlan(body.schedule);
    const batch = plan.map((iso) =>
      c.env.DB.prepare(
        "INSERT INTO dose_events (id,medication_id,scheduled_at,taken_at,dose_amount,status,created_at,updated_at) VALUES (?1,?2,?3,NULL,?4,'pending',?5,?5)"
      ).bind(crypto.randomUUID(), medicationId, iso, body.doseAmount, now)
    );
    if (batch.length) await c.env.DB.batch(batch);
  } else {
    await c.env.DB.prepare("DELETE FROM medication_schedule_configs WHERE medication_id=?1")
      .bind(medicationId)
      .run();
  }

  return c.json({ id: medicationId }, 201);
});

app.put("/medications/:id", async (c) => {
  const medicationId = c.req.param("id");
  const body = await c.req.json<MedicationPayload>();

  const now = new Date().toISOString();
  await c.env.DB.prepare(
    "UPDATE medications SET treatment_id=?2, name=?3, kind=?4, dose_amount=?5, updated_at=?6 WHERE id=?1"
  )
    .bind(
      medicationId,
      body.treatmentId,
      body.name,
      body.kind,
      body.doseAmount,
      now
    )
    .run();

  await c.env.DB.prepare(
    "DELETE FROM dose_events WHERE medication_id=?1 AND status='pending'"
  )
    .bind(medicationId)
    .run();

  if (body.kind === "scheduled" && body.schedule) {
    await c.env.DB.prepare(
      "INSERT OR REPLACE INTO medication_schedule_configs (medication_id,start_date,end_date,interval_hours,first_dose_time,updated_at) VALUES (?1,?2,?3,?4,?5,?6)"
    )
      .bind(
        medicationId,
        body.schedule.startDate,
        body.schedule.endDate,
        body.schedule.intervalHours,
        body.schedule.firstDoseTime,
        now
      )
      .run();

    const plan = buildDosePlan(body.schedule);
    const batch = plan.map((iso) =>
      c.env.DB.prepare(
        "INSERT INTO dose_events (id,medication_id,scheduled_at,taken_at,dose_amount,status,created_at,updated_at) VALUES (?1,?2,?3,NULL,?4,'pending',?5,?5)"
      ).bind(crypto.randomUUID(), medicationId, iso, body.doseAmount, now)
    );
    if (batch.length) await c.env.DB.batch(batch);
  } else {
    await c.env.DB.prepare("DELETE FROM medication_schedule_configs WHERE medication_id=?1")
      .bind(medicationId)
      .run();
  }

  return c.json({ ok: true });
});

app.delete("/medications/:id", async (c) => {
  const medicationId = c.req.param("id");
  await c.env.DB.prepare("DELETE FROM medications WHERE id=?1")
    .bind(medicationId)
    .run();
  return c.json({ ok: true });
});

app.get("/treatments/:id/medications", async (c) => {
  const treatmentId = c.req.param("id");
  const rows = await c.env.DB.prepare(
    "SELECT m.*, sc.start_date, sc.end_date, sc.interval_hours, sc.first_dose_time FROM medications m LEFT JOIN medication_schedule_configs sc ON sc.medication_id=m.id WHERE m.treatment_id=?1 ORDER BY m.created_at DESC"
  )
    .bind(treatmentId)
    .all();
  return c.json(rows.results ?? []);
});

app.get("/treatments/:id/details", async (c) => {
  const treatmentId = c.req.param("id");
  const treatment = await c.env.DB.prepare("SELECT * FROM treatments WHERE id=?1")
    .bind(treatmentId)
    .first();
  if (!treatment) return c.json({ error: "Treatment not found" }, 404);

  const medications = await c.env.DB.prepare(
    "SELECT m.*, sc.start_date, sc.end_date, sc.interval_hours, sc.first_dose_time FROM medications m LEFT JOIN medication_schedule_configs sc ON sc.medication_id=m.id WHERE m.treatment_id=?1 ORDER BY m.created_at DESC"
  )
    .bind(treatmentId)
    .all();

  const doses = await c.env.DB.prepare(
    "SELECT de.*, m.name as medication_name FROM dose_events de JOIN medications m ON m.id=de.medication_id WHERE m.treatment_id=?1 ORDER BY de.scheduled_at DESC LIMIT 200"
  )
    .bind(treatmentId)
    .all();

  return c.json({
    treatment,
    medications: medications.results ?? [],
    doses: doses.results ?? []
  });
});

app.post("/dose-events/free", async (c) => {
  const body = await c.req.json<{ medicationId: string; doseAmount: number; at: string }>();
  const now = new Date().toISOString();
  await c.env.DB.prepare(
    "INSERT INTO dose_events (id,medication_id,scheduled_at,taken_at,dose_amount,status,created_at,updated_at) VALUES (?1,?2,?3,?3,?4,'completed',?5,?5)"
  )
    .bind(crypto.randomUUID(), body.medicationId, body.at, body.doseAmount, now)
    .run();
  return c.json({ ok: true }, 201);
});

app.post("/dose-events/:id/complete", async (c) => {
  const id = c.req.param("id");
  const now = new Date().toISOString();
  await c.env.DB.prepare(
    "UPDATE dose_events SET status='completed', taken_at=?2, updated_at=?2 WHERE id=?1"
  )
    .bind(id, now)
    .run();
  return c.json({ ok: true });
});

app.post("/dose-events/:id/uncomplete", async (c) => {
  const id = c.req.param("id");
  const now = new Date().toISOString();
  await c.env.DB.prepare(
    "UPDATE dose_events SET status='pending', taken_at=NULL, updated_at=?2 WHERE id=?1"
  )
    .bind(id, now)
    .run();
  return c.json({ ok: true });
});

app.get("/doses/today", async (c) => {
  const tzOffsetMinutes = Number(c.req.query("tzOffsetMinutes") ?? "0");
  const safeOffset = Number.isFinite(tzOffsetMinutes) ? tzOffsetMinutes : 0;
  const localModifier = `${-safeOffset} minutes`;
  const treatmentId = c.req.query("treatmentId");
  const sql = treatmentId
    ? "SELECT de.*, m.name as medication_name, m.id as medication_id, m.treatment_id as treatment_id FROM dose_events de JOIN medications m ON m.id=de.medication_id WHERE date(datetime(de.scheduled_at, ?1)) = date(datetime('now', ?1)) AND m.treatment_id=?2 ORDER BY de.scheduled_at ASC"
    : "SELECT de.*, m.name as medication_name, m.id as medication_id, m.treatment_id as treatment_id FROM dose_events de JOIN medications m ON m.id=de.medication_id WHERE date(datetime(de.scheduled_at, ?1)) = date(datetime('now', ?1)) ORDER BY de.scheduled_at ASC";
  const query = c.env.DB.prepare(sql);
  const rows = treatmentId
    ? await query.bind(localModifier, treatmentId).all()
    : await query.bind(localModifier).all();
  return c.json(rows.results ?? []);
});

app.post("/medications/:id/reprogram", async (c) => {
  const medicationId = c.req.param("id");
  const body = await c.req.json<{ doseEventId: string; newDateTimeIso: string; intervalHours?: number }>();
  const pending = await c.env.DB.prepare(
    "SELECT id, scheduled_at FROM dose_events WHERE medication_id=?1 AND status='pending' ORDER BY scheduled_at ASC"
  )
    .bind(medicationId)
    .all<{ id: string; scheduled_at: string }>();
  const rows = pending.results ?? [];
  const target = rows.find((r) => r.id === body.doseEventId);
  if (!target) return c.json({ error: "Dose event not found or already completed" }, 400);

  const scheduleConfig = await c.env.DB.prepare(
    "SELECT interval_hours FROM medication_schedule_configs WHERE medication_id=?1"
  )
    .bind(medicationId)
    .first<{ interval_hours: number }>();
  const intervalHours = body.intervalHours ?? scheduleConfig?.interval_hours ?? 12;

  const updatedSchedule = recalculateFutureDoses(
    rows.map((r) => r.scheduled_at),
    target.scheduled_at,
    body.newDateTimeIso,
    intervalHours
  );
  const now = new Date().toISOString();
  const batch = rows.map((row, i) =>
    c.env.DB.prepare("UPDATE dose_events SET scheduled_at=?2, updated_at=?3 WHERE id=?1").bind(
      row.id,
      updatedSchedule[i],
      now
    )
  );
  await c.env.DB.batch(batch);
  await c.env.DB.prepare(
    "UPDATE medication_schedule_configs SET start_date=?2, first_dose_time=?3, interval_hours=?4, updated_at=?5 WHERE medication_id=?1"
  )
    .bind(
      medicationId,
      body.newDateTimeIso.slice(0, 10),
      body.newDateTimeIso.slice(11, 16),
      intervalHours,
      now
    )
    .run();
  return c.json({ ok: true, affected: rows.length });
});

app.post("/dose-events/:id/reprogram", async (c) => {
  const doseEventId = c.req.param("id");
  const body = await c.req.json<{ newDateTimeIso: string }>();

  const targetDose = await c.env.DB.prepare(
    "SELECT id, medication_id, scheduled_at, status FROM dose_events WHERE id=?1"
  )
    .bind(doseEventId)
    .first<{ id: string; medication_id: string; scheduled_at: string; status: string }>();

  if (!targetDose) return c.json({ error: "Dose event not found" }, 404);
  if (targetDose.status !== "pending") {
    return c.json({ error: "Only pending doses can be reprogrammed" }, 400);
  }

  const pending = await c.env.DB.prepare(
    "SELECT id, scheduled_at FROM dose_events WHERE medication_id=?1 AND status='pending' ORDER BY scheduled_at ASC"
  )
    .bind(targetDose.medication_id)
    .all<{ id: string; scheduled_at: string }>();
  const rows = pending.results ?? [];
  let scheduleConfig = await c.env.DB.prepare(
    "SELECT interval_hours FROM medication_schedule_configs WHERE medication_id=?1"
  )
    .bind(targetDose.medication_id)
    .first<{ interval_hours: number }>();
  if (!scheduleConfig) {
    // Backfill schedule config for existing records created before this migration.
    const baseDate = targetDose.scheduled_at.slice(0, 10);
    const baseTime = targetDose.scheduled_at.slice(11, 16);
    const first = rows[0]?.scheduled_at;
    const second = rows[1]?.scheduled_at;
    const inferredInterval =
      first && second
        ? Math.max(
            1,
            Math.round(
              (new Date(second).getTime() - new Date(first).getTime()) / (60 * 60 * 1000)
            )
          )
        : 12;
    await c.env.DB.prepare(
      "INSERT OR REPLACE INTO medication_schedule_configs (medication_id,start_date,end_date,interval_hours,first_dose_time,updated_at) VALUES (?1,?2,?3,?4,?5,?6)"
    )
      .bind(
        targetDose.medication_id,
        baseDate,
        baseDate,
        inferredInterval,
        baseTime,
        new Date().toISOString()
      )
      .run();
    scheduleConfig = { interval_hours: inferredInterval };
  }

  const updatedSchedule = recalculateFutureDoses(
    rows.map((r) => r.scheduled_at),
    targetDose.scheduled_at,
    body.newDateTimeIso,
    scheduleConfig.interval_hours
  );
  const now = new Date().toISOString();
  const batch = rows.map((row, i) =>
    c.env.DB.prepare("UPDATE dose_events SET scheduled_at=?2, updated_at=?3 WHERE id=?1").bind(
      row.id,
      updatedSchedule[i],
      now
    )
  );
  await c.env.DB.batch(batch);
  const newStartDate = body.newDateTimeIso.slice(0, 10);
  const newFirstDoseTime = body.newDateTimeIso.slice(11, 16);
  await c.env.DB.prepare(
    "UPDATE medication_schedule_configs SET start_date=?2, first_dose_time=?3, updated_at=?4 WHERE medication_id=?1"
  )
    .bind(targetDose.medication_id, newStartDate, newFirstDoseTime, now)
    .run();
  return c.json({ ok: true, affected: rows.length });
});

app.get("/ai/daily-summary", async (c) => {
  const tzOffsetMinutes = Number(c.req.query("tzOffsetMinutes") ?? "0");
  const safeOffset = Number.isFinite(tzOffsetMinutes) ? tzOffsetMinutes : 0;
  const localModifier = `${-safeOffset} minutes`;
  const stats = await c.env.DB.prepare(
    "SELECT status, COUNT(*) as total FROM dose_events WHERE date(datetime(scheduled_at, ?1)) = date(datetime('now', ?1)) GROUP BY status"
  )
    .bind(localModifier)
    .all<{ status: string; total: number }>();
  const results = stats.results ?? [];
  const completed = Number(results.find((r) => r.status === "completed")?.total ?? 0);
  const pending = Number(results.find((r) => r.status === "pending")?.total ?? 0);
  const fallback = `Hoy llevas ${completed} tomas completadas y te quedan ${pending} pendientes.`;

  if (!c.env.AI) return c.json({ completed, remaining: pending, message: fallback });

  const prompt =
    `Resume en 1-2 frases para un paciente su progreso de medicacion de hoy.\n` +
    `Completadas: ${completed}\nPendientes: ${pending}`;
  const out = await c.env.AI.run("@cf/meta/llama-3.1-8b-instruct", { prompt });
  return c.json({
    completed,
    remaining: pending,
    message: out.text ?? fallback
  });
});

export default app;
