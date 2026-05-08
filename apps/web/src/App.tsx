import { FormEvent, useEffect, useMemo, useState } from "react";

type Treatment = {
  id: string;
  name: string;
  status: "active" | "archived";
};

type Medication = {
  id: string;
  name: string;
  kind: "scheduled" | "free";
  dose_amount?: number;
  start_date?: string | null;
  end_date?: string | null;
  interval_hours?: number | null;
  first_dose_time?: string | null;
};

type TodayDose = {
  id: string;
  medication_id: string;
  treatment_id: string;
  medication_name: string;
  scheduled_at: string;
  status: "pending" | "completed" | "skipped";
};

type DailySummary = {
  completed: number;
  remaining: number;
  message: string;
};

type ArchivedTreatmentDetails = {
  treatment: Treatment;
  medications: Array<{
    id: string;
    name: string;
    kind: "scheduled" | "free";
    dose_amount: number;
    start_date?: string | null;
    end_date?: string | null;
    interval_hours?: number | null;
    first_dose_time?: string | null;
  }>;
  doses: Array<{
    id: string;
    medication_name: string;
    scheduled_at: string;
    status: "pending" | "completed" | "skipped";
    taken_at: string | null;
    dose_amount: number;
  }>;
};

const API = "http://127.0.0.1:8787";
type NavTab =
  | "tratamientos"
  | "medicamentos"
  | "tomas"
  | "resumen"
  | "configuracion";

function IconPill() {
  return (
    <svg viewBox="0 0 24 24" className="navSvg" aria-hidden="true">
      <path
        d="M7 4a5 5 0 0 0 0 10h10a5 5 0 0 0 0-10H7Zm0 2h10a3 3 0 1 1 0 6H7a3 3 0 1 1 0-6Z"
        fill="currentColor"
      />
      <path d="M12 6v6" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function IconBottle() {
  return (
    <svg viewBox="0 0 24 24" className="navSvg" aria-hidden="true">
      <path
        d="M9 3h6v3l1 1v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V7l1-1V3Zm2 2v1h2V5h-2Zm-1 3v11h4V8h-4Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconTimer() {
  return (
    <svg viewBox="0 0 24 24" className="navSvg" aria-hidden="true">
      <path
        d="M9 2h6v2H9V2Zm3 4a8 8 0 1 0 8 8 8 8 0 0 0-8-8Zm0 2a6 6 0 1 1-6 6 6 6 0 0 1 6-6Zm-1 2h2v4l3 2-1 1-4-3v-4Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconChart() {
  return (
    <svg viewBox="0 0 24 24" className="navSvg" aria-hidden="true">
      <path
        d="M4 19h16v2H2V3h2v16Zm3-2H5v-6h2v6Zm5 0h-2V7h2v10Zm5 0h-2V10h2v7Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconGear() {
  return (
    <svg viewBox="0 0 24 24" className="navSvg" aria-hidden="true">
      <path
        d="M10.9 2h2.2l.4 2.2a7.6 7.6 0 0 1 1.7.7l1.9-1.2 1.6 1.6-1.2 1.9c.3.5.5 1.1.7 1.7L22 10.9v2.2l-2.2.4a7.6 7.6 0 0 1-.7 1.7l1.2 1.9-1.6 1.6-1.9-1.2a7.6 7.6 0 0 1-1.7.7L13.1 22h-2.2l-.4-2.2a7.6 7.6 0 0 1-1.7-.7l-1.9 1.2-1.6-1.6 1.2-1.9a7.6 7.6 0 0 1-.7-1.7L2 13.1v-2.2l2.2-.4c.1-.6.4-1.2.7-1.7L3.7 6.9l1.6-1.6 1.9 1.2c.5-.3 1.1-.5 1.7-.7L10.9 2Zm1.1 6a4 4 0 1 0 4 4 4 4 0 0 0-4-4Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconPencil() {
  return (
    <svg viewBox="0 0 24 24" className="smallSvg" aria-hidden="true">
      <path
        d="M3 17.2V21h3.8l11-11-3.8-3.8-11 11Zm14.7-9.3 1.6-1.6a1.2 1.2 0 0 0 0-1.7l-1.9-1.9a1.2 1.2 0 0 0-1.7 0l-1.6 1.6 3.6 3.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg viewBox="0 0 24 24" className="smallSvg" aria-hidden="true">
      <path
        d="M9 3h6l1 2h4v2H4V5h4l1-2Zm1 6h2v8h-2V9Zm4 0h2v8h-2V9ZM7 9h2v8H7V9Zm-1 11h12a2 2 0 0 0 2-2V8H4v10a2 2 0 0 0 2 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

const NAV_ITEMS: Array<{
  key: NavTab;
  label: string;
  icon: () => JSX.Element;
}> = [
  { key: "tratamientos", label: "Tratam.", icon: IconPill },
  { key: "medicamentos", label: "Meds", icon: IconBottle },
  { key: "tomas", label: "Tomas", icon: IconTimer },
  { key: "resumen", label: "Resumen", icon: IconChart },
  { key: "configuracion", label: "Ajustes", icon: IconGear }
];

export function App() {
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [archivedTreatments, setArchivedTreatments] = useState<Treatment[]>([]);
  const [selectedTreatmentId, setSelectedTreatmentId] = useState("");
  const [medications, setMedications] = useState<Medication[]>([]);
  const [doses, setDoses] = useState<TodayDose[]>([]);
  const [name, setName] = useState("");
  const [medicationName, setMedicationName] = useState("");
  const [medicationKind, setMedicationKind] = useState<"scheduled" | "free">(
    "scheduled"
  );
  const [doseAmount, setDoseAmount] = useState(1);
  const [startDate, setStartDate] = useState("2026-05-07");
  const [endDate, setEndDate] = useState("2026-05-08");
  const [firstDoseTime, setFirstDoseTime] = useState("08:00");
  const [intervalHours, setIntervalHours] = useState(12);
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>("tratamientos");
  const [isNewTreatmentModalOpen, setIsNewTreatmentModalOpen] = useState(false);
  const [editingTreatment, setEditingTreatment] = useState<Treatment | null>(null);
  const [editTreatmentName, setEditTreatmentName] = useState("");
  const [deletingTreatment, setDeletingTreatment] = useState<Treatment | null>(null);
  const [isMedicationModalOpen, setIsMedicationModalOpen] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
  const [deletingMedication, setDeletingMedication] = useState<Medication | null>(null);
  const [editingDose, setEditingDose] = useState<TodayDose | null>(null);
  const [editedDoseDateTime, setEditedDoseDateTime] = useState("");
  const [dosesTreatmentFilter, setDosesTreatmentFilter] = useState("");
  const [archivedDetails, setArchivedDetails] = useState<ArchivedTreatmentDetails | null>(
    null
  );
  const [activeMedicationById, setActiveMedicationById] = useState<Map<string, Medication>>(
    new Map()
  );

  async function loadTreatments() {
    const res = await fetch(`${API}/treatments?status=active`);
    const data = (await res.json()) as Treatment[];
    setTreatments(data);
  }

  async function loadArchivedTreatments() {
    const res = await fetch(`${API}/treatments?status=archived`);
    const data = (await res.json()) as Treatment[];
    setArchivedTreatments(data);
  }

  async function loadActiveMedicationsMetadata(activeTreatments: Treatment[]) {
    const medicationLists = await Promise.all(
      activeTreatments.map(async (treatment) => {
        const res = await fetch(`${API}/treatments/${treatment.id}/medications`);
        return (await res.json()) as Medication[];
      })
    );
    const map = new Map<string, Medication>();
    medicationLists.flat().forEach((medication) => {
      map.set(medication.id, medication);
    });
    setActiveMedicationById(map);
  }

  useEffect(() => {
    loadTreatments().catch(console.error);
    loadArchivedTreatments().catch(console.error);
    loadTodayDoses().catch(console.error);
  }, []);

  useEffect(() => {
    if (!treatments.length) {
      setActiveMedicationById(new Map());
      return;
    }
    loadActiveMedicationsMetadata(treatments).catch(console.error);
  }, [treatments]);

  useEffect(() => {
    if (selectedTreatmentId) {
      loadMedications(selectedTreatmentId).catch(console.error);
    } else {
      setMedications([]);
    }
  }, [selectedTreatmentId]);

  async function onCreateTreatment(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await fetch(`${API}/treatments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    setName("");
    setIsNewTreatmentModalOpen(false);
    await loadTreatments();
    await loadArchivedTreatments();
  }

  async function loadMedications(treatmentId: string) {
    const res = await fetch(`${API}/treatments/${treatmentId}/medications`);
    const data = (await res.json()) as Medication[];
    setMedications(data);
  }

  async function loadTodayDoses(treatmentId?: string) {
    const params = new URLSearchParams();
    params.set("tzOffsetMinutes", String(new Date().getTimezoneOffset()));
    if (treatmentId) params.set("treatmentId", treatmentId);
    const query = `?${params.toString()}`;
    const res = await fetch(`${API}/doses/today${query}`);
    const data = (await res.json()) as TodayDose[];
    setDoses(data);
  }

  async function onCreateMedication(e: FormEvent) {
    e.preventDefault();
    if (!selectedTreatmentId || !medicationName.trim()) return;
    const url = editingMedication
      ? `${API}/medications/${editingMedication.id}`
      : `${API}/medications`;
    const method = editingMedication ? "PUT" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        treatmentId: selectedTreatmentId,
        name: medicationName,
        kind: medicationKind,
        doseAmount,
        schedule:
          medicationKind === "scheduled"
            ? { startDate, endDate, intervalHours, firstDoseTime }
            : undefined
      })
    });
    setMedicationName("");
    setDoseAmount(1);
    setMedicationKind("scheduled");
    setEditingMedication(null);
    setIsMedicationModalOpen(false);
    await loadMedications(selectedTreatmentId);
    await loadTodayDoses();
  }

  function openNewMedicationModal() {
    setEditingMedication(null);
    setMedicationName("");
    setDoseAmount(1);
    setMedicationKind("scheduled");
    setStartDate(new Date().toISOString().slice(0, 10));
    setEndDate(new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
    setFirstDoseTime("08:00");
    setIntervalHours(12);
    setIsMedicationModalOpen(true);
  }

  function openEditMedicationModal(medication: Medication) {
    setEditingMedication(medication);
    setMedicationName(medication.name);
    setMedicationKind(medication.kind);
    setDoseAmount(medication.dose_amount ?? 1);
    if (medication.kind === "scheduled") {
      setStartDate(medication.start_date ?? new Date().toISOString().slice(0, 10));
      setEndDate(
        medication.end_date ??
          new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
      );
      setFirstDoseTime(medication.first_dose_time ?? "08:00");
      setIntervalHours(medication.interval_hours ?? 12);
    }
    setIsMedicationModalOpen(true);
  }

  async function onDeleteMedication() {
    if (!deletingMedication) return;
    await fetch(`${API}/medications/${deletingMedication.id}`, { method: "DELETE" });
    setDeletingMedication(null);
    await loadMedications(selectedTreatmentId);
    await loadTodayDoses();
  }

  async function onArchive(id: string) {
    await fetch(`${API}/treatments/${id}/archive`, { method: "POST" });
    await loadTreatments();
    await loadArchivedTreatments();
    if (selectedTreatmentId === id) setSelectedTreatmentId("");
  }

  async function onUnarchive(id: string) {
    await fetch(`${API}/treatments/${id}/unarchive`, { method: "POST" });
    await loadTreatments();
    await loadArchivedTreatments();
  }

  async function onViewArchivedTreatment(id: string) {
    const res = await fetch(`${API}/treatments/${id}/details`);
    const data = (await res.json()) as ArchivedTreatmentDetails;
    setArchivedDetails(data);
  }

  async function onUpdateTreatment(e: FormEvent) {
    e.preventDefault();
    if (!editingTreatment || !editTreatmentName.trim()) return;
    await fetch(`${API}/treatments/${editingTreatment.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editTreatmentName })
    });
    setEditingTreatment(null);
    setEditTreatmentName("");
    await loadTreatments();
    await loadArchivedTreatments();
  }

  async function onDeleteTreatment() {
    if (!deletingTreatment) return;
    await fetch(`${API}/treatments/${deletingTreatment.id}`, {
      method: "DELETE"
    });
    if (selectedTreatmentId === deletingTreatment.id) setSelectedTreatmentId("");
    setDeletingTreatment(null);
    await loadTreatments();
    await loadArchivedTreatments();
    await loadTodayDoses();
  }

  async function onSummary() {
    const tzOffsetMinutes = new Date().getTimezoneOffset();
    const res = await fetch(
      `${API}/ai/daily-summary?tzOffsetMinutes=${encodeURIComponent(
        String(tzOffsetMinutes)
      )}`
    );
    const data = (await res.json()) as DailySummary;
    setSummary(data);
  }

  async function onCompleteDose(id: string) {
    await fetch(`${API}/dose-events/${id}/complete`, { method: "POST" });
    await loadTodayDoses(dosesTreatmentFilter || undefined);
    await onSummary();
  }

  async function onUncompleteDose(id: string) {
    await fetch(`${API}/dose-events/${id}/uncomplete`, { method: "POST" });
    await loadTodayDoses(dosesTreatmentFilter || undefined);
    await onSummary();
  }

  function toDateTimeLocal(iso: string) {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    const yyyy = d.getFullYear();
    const mm = pad(d.getMonth() + 1);
    const dd = pad(d.getDate());
    const hh = pad(d.getHours());
    const min = pad(d.getMinutes());
    return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
  }

  async function onReprogramDose(e: FormEvent) {
    e.preventDefault();
    if (!editingDose || !editedDoseDateTime) return;
    const newIso = new Date(editedDoseDateTime).toISOString();
    await fetch(`${API}/dose-events/${editingDose.id}/reprogram`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newDateTimeIso: newIso })
    });
    setEditingDose(null);
    setEditedDoseDateTime("");
    await loadTodayDoses(dosesTreatmentFilter || undefined);
    await onSummary();
  }

  useEffect(() => {
    loadTodayDoses(dosesTreatmentFilter || undefined).catch(console.error);
  }, [dosesTreatmentFilter]);

  const title = useMemo(
    () => `Tratamientos activos (${treatments.length})`,
    [treatments.length]
  );
  const pendingDosesCount = useMemo(
    () => doses.filter((dose) => dose.status === "pending").length,
    [doses]
  );
  const completedDosesCount = useMemo(
    () => doses.filter((dose) => dose.status === "completed").length,
    [doses]
  );
  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString("es-ES", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric"
      }),
    []
  );
  const treatmentNameById = useMemo(
    () => new Map(treatments.map((treatment) => [treatment.id, treatment.name])),
    [treatments]
  );
  const visibleDoses = useMemo(
    () => doses.filter((dose) => treatmentNameById.has(dose.treatment_id)),
    [doses, treatmentNameById]
  );

  return (
    <main className="page">
      <section className="glass card heroCard">
        <h1>MedTracker</h1>
        <p>Seguimiento de tomas, tratamientos y resumen diario IA.</p>
        <p className="todayLabel">Hoy: {todayLabel}</p>
        <div className="statsRow">
          <span className="statChip">
            <strong>{treatments.length}</strong> activos
          </span>
          <span className="statChip">
            <strong>{pendingDosesCount}</strong> pendientes
          </span>
          <span className="statChip">
            <strong>{completedDosesCount}</strong> completadas
          </span>
        </div>
      </section>

      {activeTab === "tratamientos" ? (
        <>
          <section className="glass card">
            <div className="row between">
              <h2>Tratamientos</h2>
              <button
                className="fabButton"
                onClick={() => setIsNewTreatmentModalOpen(true)}
              >
                +
              </button>
            </div>
            <p>Pulsa + para anadir un nuevo tratamiento.</p>
          </section>

          <section className="glass card">
            <div className="row between">
              <h2>{title}</h2>
              <button onClick={onSummary}>Resumen IA</button>
            </div>
            <ul className="list">
              {treatments.map((t) => (
                <li key={t.id} className="row between item">
                  <button
                    type="button"
                    className="itemLinkBtn"
                    onClick={() => {
                      setSelectedTreatmentId(t.id);
                      setActiveTab("medicamentos");
                    }}
                  >
                    {t.name}
                  </button>
                  <div className="row actionGroup">
                    <button
                      className="iconBtn"
                      title="Editar tratamiento"
                      aria-label="Editar tratamiento"
                      onClick={() => {
                        setEditingTreatment(t);
                        setEditTreatmentName(t.name);
                      }}
                    >
                      <IconPencil />
                    </button>
                    <button
                      className="iconBtn"
                      title="Eliminar tratamiento"
                      aria-label="Eliminar tratamiento"
                      onClick={() => setDeletingTreatment(t)}
                    >
                      <IconTrash />
                    </button>
                    <button onClick={() => onArchive(t.id)}>Archivar</button>
                  </div>
                </li>
              ))}
            </ul>
            {!treatments.length ? (
              <p className="emptyState">Aun no hay tratamientos activos.</p>
            ) : null}
          </section>

          <section className="glass card">
            <h2>Tratamientos archivados ({archivedTreatments.length})</h2>
            <ul className="list">
              {archivedTreatments.map((t) => (
                <li key={t.id} className="row between item">
                  <span>{t.name}</span>
                  <div className="row actionGroup">
                    <button onClick={() => onViewArchivedTreatment(t.id)}>Ver</button>
                    <button onClick={() => onUnarchive(t.id)}>Desarchivar</button>
                  </div>
                </li>
              ))}
            </ul>
            {!archivedTreatments.length ? (
              <p className="emptyState">No hay tratamientos archivados todavia.</p>
            ) : null}
          </section>
        </>
      ) : null}

      {activeTab === "medicamentos" ? (
        <section className="glass card">
          <div className="row between">
            <h2>Medicamentos</h2>
            <button
              className="fabButton"
              onClick={openNewMedicationModal}
              disabled={!selectedTreatmentId}
              title={
                selectedTreatmentId
                  ? "Nuevo medicamento"
                  : "Selecciona un tratamiento primero"
              }
            >
              +
            </button>
          </div>
          <label className="fieldLabel" htmlFor="treatment-select">
            Tratamiento
          </label>
          <select
            id="treatment-select"
            value={selectedTreatmentId}
            onChange={(e) => setSelectedTreatmentId(e.target.value)}
          >
            <option value="">Selecciona tratamiento</option>
            {treatments.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <ul className="list">
            {medications.map((m) => (
              <li key={m.id} className="row between item">
                <span>
                  {m.name} - {m.kind}
                </span>
                <div className="row actionGroup">
                  <button
                    className="iconBtn"
                    title="Editar medicamento"
                    aria-label="Editar medicamento"
                    onClick={() => openEditMedicationModal(m)}
                  >
                    <IconPencil />
                  </button>
                  <button
                    className="iconBtn"
                    title="Eliminar medicamento"
                    aria-label="Eliminar medicamento"
                    onClick={() => setDeletingMedication(m)}
                  >
                    <IconTrash />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {!medications.length && selectedTreatmentId ? (
            <p className="emptyState">No hay medicamentos para este tratamiento.</p>
          ) : null}
          {!selectedTreatmentId ? (
            <p className="emptyState">Selecciona un tratamiento para ver sus medicamentos.</p>
          ) : null}
        </section>
      ) : null}

      {activeTab === "tomas" ? (
        <section className="glass card">
          <div className="row between">
            <h2>Tomas de hoy</h2>
          </div>
          <label className="fieldLabel" htmlFor="doses-treatment-filter">
            Filtrar por tratamiento
          </label>
          <select
            id="doses-treatment-filter"
            value={dosesTreatmentFilter}
            onChange={(e) => setDosesTreatmentFilter(e.target.value)}
          >
            <option value="">Todos los tratamientos</option>
            {treatments.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <ul className="list dosesList">
            {visibleDoses.map((dose) => {
              const medication = activeMedicationById.get(dose.medication_id);
              const intervalHoursValue =
                medication?.interval_hours !== null && medication?.interval_hours !== undefined
                  ? Number(medication.interval_hours)
                  : NaN;
              const intervalText =
                medication?.kind === "free"
                  ? "Plan: sin plan fijo"
                  : Number.isFinite(intervalHoursValue) && intervalHoursValue > 0
                    ? `Lapso: cada ${intervalHoursValue} h`
                      : "Plan: sin plan";
              return (
                <li key={dose.id} className="row between item">
                <span className="doseInfo">
                  <span
                    className={`dosePrimary ${
                      dose.status === "completed" ? "doseTextCompleted" : ""
                    }`.trim()}
                  >
                    {dose.medication_name} -{" "}
                    {new Date(dose.scheduled_at).toLocaleTimeString("es-ES", {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </span>
                  <span className="detailLine doseSecondary">
                    Tratamiento:{" "}
                    {treatmentNameById.get(dose.treatment_id) ?? "Tratamiento no disponible"}
                  </span>
                  <span className="detailLine doseSecondary">{intervalText}</span>
                </span>
                {dose.status === "pending" ? (
                  <div className="row actionGroup doseActions">
                    <button
                      className="iconBtn"
                      title="Editar hora de toma"
                      aria-label="Editar hora de toma"
                      onClick={() => {
                        setEditingDose(dose);
                        setEditedDoseDateTime(toDateTimeLocal(dose.scheduled_at));
                      }}
                    >
                      <IconPencil />
                    </button>
                    <button onClick={() => onCompleteDose(dose.id)}>Completar</button>
                  </div>
                ) : (
                  <button className="doseActionsSingle" onClick={() => onUncompleteDose(dose.id)}>
                    Desmarcar
                  </button>
                )}
                </li>
              );
            })}
          </ul>
          {!visibleDoses.length ? (
            <p className="emptyState">No hay tomas para mostrar con el filtro actual.</p>
          ) : null}
        </section>
      ) : null}

      {activeTab === "resumen" ? (
        <section className="glass card">
          <h2>Resumen del dia</h2>
          <button onClick={onSummary}>Actualizar resumen IA</button>
          <p>{summary?.message ?? "Pulsa para generar tu resumen de hoy."}</p>
          <small>
            Completadas: {summary?.completed ?? 0} | Restantes:{" "}
            {summary?.remaining ?? 0}
          </small>
        </section>
      ) : null}

      {activeTab === "configuracion" ? (
        <section className="glass card">
          <h2>Configuracion</h2>
          <p>Zona reservada para preferencias de notificaciones y recordatorios.</p>
        </section>
      ) : null}

      {isNewTreatmentModalOpen ? (
        <div
          className="modalOverlay"
          onClick={() => setIsNewTreatmentModalOpen(false)}
        >
          <div className="glass card modalCard" onClick={(e) => e.stopPropagation()}>
            <h2>Nuevo tratamiento</h2>
            <form className="gridForm" onSubmit={onCreateTreatment}>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Recuperacion rodilla"
              />
              <div className="row between">
                <button
                  type="button"
                  onClick={() => setIsNewTreatmentModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {editingTreatment ? (
        <div className="modalOverlay" onClick={() => setEditingTreatment(null)}>
          <div className="glass card modalCard" onClick={(e) => e.stopPropagation()}>
            <h2>Editar tratamiento</h2>
            <form className="gridForm" onSubmit={onUpdateTreatment}>
              <input
                value={editTreatmentName}
                onChange={(e) => setEditTreatmentName(e.target.value)}
                placeholder="Nombre del tratamiento"
              />
              <div className="row between">
                <button type="button" onClick={() => setEditingTreatment(null)}>
                  Cancelar
                </button>
                <button type="submit">Guardar cambios</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {deletingTreatment ? (
        <div className="modalOverlay" onClick={() => setDeletingTreatment(null)}>
          <div className="glass card modalCard" onClick={(e) => e.stopPropagation()}>
            <h2>Eliminar tratamiento</h2>
            <p>
              Vas a eliminar <strong>{deletingTreatment.name}</strong>. Esta accion no
              se puede deshacer.
            </p>
            <div className="row between">
              <button type="button" onClick={() => setDeletingTreatment(null)}>
                Cancelar
              </button>
              <button type="button" className="dangerBtn" onClick={onDeleteTreatment}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {isMedicationModalOpen ? (
        <div className="modalOverlay" onClick={() => setIsMedicationModalOpen(false)}>
          <div className="glass card modalCard" onClick={(e) => e.stopPropagation()}>
            <h2>{editingMedication ? "Editar medicamento" : "Nuevo medicamento"}</h2>
            <form className="gridForm" onSubmit={onCreateMedication}>
              <label className="fieldLabel" htmlFor="med-name">
                Nombre del medicamento
              </label>
              <input
                id="med-name"
                value={medicationName}
                onChange={(e) => setMedicationName(e.target.value)}
                placeholder="Ej: Ibuprofeno"
              />
              <label className="fieldLabel">Tipo de toma</label>
              <div className="row radioGroup">
                <label>
                  <input
                    type="radio"
                    checked={medicationKind === "scheduled"}
                    onChange={() => setMedicationKind("scheduled")}
                  />
                  Programado
                </label>
                <label>
                  <input
                    type="radio"
                    checked={medicationKind === "free"}
                    onChange={() => setMedicationKind("free")}
                  />
                  Libre
                </label>
              </div>
              <label className="fieldLabel" htmlFor="dose-amount">
                Dosis (mg/unidades)
              </label>
              <input
                id="dose-amount"
                type="number"
                value={doseAmount}
                onChange={(e) => setDoseAmount(Number(e.target.value))}
                min={1}
              />
              {medicationKind === "scheduled" ? (
                <>
                  <label className="fieldLabel" htmlFor="start-date">
                    Fecha de inicio
                  </label>
                  <input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                  <label className="fieldLabel" htmlFor="end-date">
                    Fecha de fin
                  </label>
                  <input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                  <label className="fieldLabel" htmlFor="first-dose-time">
                    Hora de primera toma
                  </label>
                  <input
                    id="first-dose-time"
                    type="time"
                    value={firstDoseTime}
                    onChange={(e) => setFirstDoseTime(e.target.value)}
                  />
                  <label className="fieldLabel" htmlFor="interval-hours">
                    Lapso entre tomas (horas)
                  </label>
                  <input
                    id="interval-hours"
                    type="number"
                    value={intervalHours}
                    onChange={(e) => setIntervalHours(Number(e.target.value))}
                    min={1}
                  />
                </>
              ) : null}
              <div className="row between">
                <button
                  type="button"
                  onClick={() => {
                    setIsMedicationModalOpen(false);
                    setEditingMedication(null);
                  }}
                >
                  Cancelar
                </button>
                <button type="submit">
                  {editingMedication ? "Guardar cambios" : "Guardar medicamento"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {deletingMedication ? (
        <div className="modalOverlay" onClick={() => setDeletingMedication(null)}>
          <div className="glass card modalCard" onClick={(e) => e.stopPropagation()}>
            <h2>Eliminar medicamento</h2>
            <p>
              Vas a eliminar <strong>{deletingMedication.name}</strong>. Esta accion no
              se puede deshacer.
            </p>
            <div className="row between">
              <button type="button" onClick={() => setDeletingMedication(null)}>
                Cancelar
              </button>
              <button type="button" className="dangerBtn" onClick={onDeleteMedication}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {editingDose ? (
        <div className="modalOverlay" onClick={() => setEditingDose(null)}>
          <div className="glass card modalCard" onClick={(e) => e.stopPropagation()}>
            <h2>Editar hora de toma</h2>
            <p>
              Ajusta la hora para <strong>{editingDose.medication_name}</strong>. Se
              recalcularan las siguientes tomas pendientes.
            </p>
            <form className="gridForm" onSubmit={onReprogramDose}>
              <label className="fieldLabel" htmlFor="dose-date-time">
                Nueva fecha y hora
              </label>
              <input
                id="dose-date-time"
                type="datetime-local"
                value={editedDoseDateTime}
                onChange={(e) => setEditedDoseDateTime(e.target.value)}
                required
              />
              <div className="row between">
                <button type="button" onClick={() => setEditingDose(null)}>
                  Cancelar
                </button>
                <button type="submit">Reprogramar</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {archivedDetails ? (
        <div className="modalOverlay" onClick={() => setArchivedDetails(null)}>
          <div
            className="glass card modalCard largeModalCard"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Archivado: {archivedDetails.treatment.name}</h2>
            <h3 className="subSectionTitle">Medicamentos</h3>
            <ul className="list compactList">
              {archivedDetails.medications.map((m) => (
                <li key={m.id} className="item">
                  <strong>{m.name}</strong> - {m.kind} - {m.dose_amount} mg/unidades
                  {m.kind === "scheduled" ? (
                    <div className="detailLine">
                      Inicio: {m.start_date ?? "-"} | Fin: {m.end_date ?? "-"} | Cada{" "}
                      {m.interval_hours ?? "-"}h | Primera: {m.first_dose_time ?? "-"}
                    </div>
                  ) : (
                    <div className="detailLine">Toma libre (sin plan fijo)</div>
                  )}
                </li>
              ))}
            </ul>

            <h3 className="subSectionTitle">Tomas del tratamiento</h3>
            <ul className="list compactList">
              {archivedDetails.doses.map((d) => (
                <li key={d.id} className="item">
                  {d.medication_name} - {new Date(d.scheduled_at).toLocaleString()} -{" "}
                  {d.status}
                </li>
              ))}
            </ul>

            <div className="row between">
              <span />
              <button type="button" onClick={() => setArchivedDetails(null)}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <nav className="floatingNav glass">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            className={activeTab === item.key ? "navBtn active" : "navBtn"}
            onClick={() => setActiveTab(item.key)}
            aria-label={item.label}
            title={item.label}
          >
            <span className="navIcon">{item.icon()}</span>
            <span className="navText">{item.label}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}
