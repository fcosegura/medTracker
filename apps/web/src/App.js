import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
const API = "http://127.0.0.1:8787";
function IconPill() {
    return (_jsxs("svg", { viewBox: "0 0 24 24", className: "navSvg", "aria-hidden": "true", children: [_jsx("path", { d: "M7 4a5 5 0 0 0 0 10h10a5 5 0 0 0 0-10H7Zm0 2h10a3 3 0 1 1 0 6H7a3 3 0 1 1 0-6Z", fill: "currentColor" }), _jsx("path", { d: "M12 6v6", stroke: "currentColor", strokeWidth: "2" })] }));
}
function IconBottle() {
    return (_jsx("svg", { viewBox: "0 0 24 24", className: "navSvg", "aria-hidden": "true", children: _jsx("path", { d: "M9 3h6v3l1 1v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V7l1-1V3Zm2 2v1h2V5h-2Zm-1 3v11h4V8h-4Z", fill: "currentColor" }) }));
}
function IconTimer() {
    return (_jsx("svg", { viewBox: "0 0 24 24", className: "navSvg", "aria-hidden": "true", children: _jsx("path", { d: "M9 2h6v2H9V2Zm3 4a8 8 0 1 0 8 8 8 8 0 0 0-8-8Zm0 2a6 6 0 1 1-6 6 6 6 0 0 1 6-6Zm-1 2h2v4l3 2-1 1-4-3v-4Z", fill: "currentColor" }) }));
}
function IconChart() {
    return (_jsx("svg", { viewBox: "0 0 24 24", className: "navSvg", "aria-hidden": "true", children: _jsx("path", { d: "M4 19h16v2H2V3h2v16Zm3-2H5v-6h2v6Zm5 0h-2V7h2v10Zm5 0h-2V10h2v7Z", fill: "currentColor" }) }));
}
function IconGear() {
    return (_jsx("svg", { viewBox: "0 0 24 24", className: "navSvg", "aria-hidden": "true", children: _jsx("path", { d: "M10.9 2h2.2l.4 2.2a7.6 7.6 0 0 1 1.7.7l1.9-1.2 1.6 1.6-1.2 1.9c.3.5.5 1.1.7 1.7L22 10.9v2.2l-2.2.4a7.6 7.6 0 0 1-.7 1.7l1.2 1.9-1.6 1.6-1.9-1.2a7.6 7.6 0 0 1-1.7.7L13.1 22h-2.2l-.4-2.2a7.6 7.6 0 0 1-1.7-.7l-1.9 1.2-1.6-1.6 1.2-1.9a7.6 7.6 0 0 1-.7-1.7L2 13.1v-2.2l2.2-.4c.1-.6.4-1.2.7-1.7L3.7 6.9l1.6-1.6 1.9 1.2c.5-.3 1.1-.5 1.7-.7L10.9 2Zm1.1 6a4 4 0 1 0 4 4 4 4 0 0 0-4-4Z", fill: "currentColor" }) }));
}
function IconPencil() {
    return (_jsx("svg", { viewBox: "0 0 24 24", className: "smallSvg", "aria-hidden": "true", children: _jsx("path", { d: "M3 17.2V21h3.8l11-11-3.8-3.8-11 11Zm14.7-9.3 1.6-1.6a1.2 1.2 0 0 0 0-1.7l-1.9-1.9a1.2 1.2 0 0 0-1.7 0l-1.6 1.6 3.6 3.6Z", fill: "currentColor" }) }));
}
function IconTrash() {
    return (_jsx("svg", { viewBox: "0 0 24 24", className: "smallSvg", "aria-hidden": "true", children: _jsx("path", { d: "M9 3h6l1 2h4v2H4V5h4l1-2Zm1 6h2v8h-2V9Zm4 0h2v8h-2V9ZM7 9h2v8H7V9Zm-1 11h12a2 2 0 0 0 2-2V8H4v10a2 2 0 0 0 2 2Z", fill: "currentColor" }) }));
}
const NAV_ITEMS = [
    { key: "tratamientos", label: "Tratam.", icon: IconPill },
    { key: "medicamentos", label: "Meds", icon: IconBottle },
    { key: "tomas", label: "Tomas", icon: IconTimer },
    { key: "resumen", label: "Resumen", icon: IconChart },
    { key: "configuracion", label: "Ajustes", icon: IconGear }
];
export function App() {
    const [treatments, setTreatments] = useState([]);
    const [archivedTreatments, setArchivedTreatments] = useState([]);
    const [selectedTreatmentId, setSelectedTreatmentId] = useState("");
    const [medications, setMedications] = useState([]);
    const [doses, setDoses] = useState([]);
    const [name, setName] = useState("");
    const [medicationName, setMedicationName] = useState("");
    const [medicationKind, setMedicationKind] = useState("scheduled");
    const [doseAmount, setDoseAmount] = useState(1);
    const [startDate, setStartDate] = useState("2026-05-07");
    const [endDate, setEndDate] = useState("2026-05-08");
    const [firstDoseTime, setFirstDoseTime] = useState("08:00");
    const [intervalHours, setIntervalHours] = useState(12);
    const [summary, setSummary] = useState(null);
    const [activeTab, setActiveTab] = useState("tratamientos");
    const [isNewTreatmentModalOpen, setIsNewTreatmentModalOpen] = useState(false);
    const [editingTreatment, setEditingTreatment] = useState(null);
    const [editTreatmentName, setEditTreatmentName] = useState("");
    const [deletingTreatment, setDeletingTreatment] = useState(null);
    const [isMedicationModalOpen, setIsMedicationModalOpen] = useState(false);
    const [editingMedication, setEditingMedication] = useState(null);
    const [deletingMedication, setDeletingMedication] = useState(null);
    const [editingDose, setEditingDose] = useState(null);
    const [editedDoseDateTime, setEditedDoseDateTime] = useState("");
    const [dosesTreatmentFilter, setDosesTreatmentFilter] = useState("");
    const [archivedDetails, setArchivedDetails] = useState(null);
    const [activeMedicationById, setActiveMedicationById] = useState(new Map());
    async function loadTreatments() {
        const res = await fetch(`${API}/treatments?status=active`);
        const data = (await res.json());
        setTreatments(data);
    }
    async function loadArchivedTreatments() {
        const res = await fetch(`${API}/treatments?status=archived`);
        const data = (await res.json());
        setArchivedTreatments(data);
    }
    async function loadActiveMedicationsMetadata(activeTreatments) {
        const medicationLists = await Promise.all(activeTreatments.map(async (treatment) => {
            const res = await fetch(`${API}/treatments/${treatment.id}/medications`);
            return (await res.json());
        }));
        const map = new Map();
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
        }
        else {
            setMedications([]);
        }
    }, [selectedTreatmentId]);
    async function onCreateTreatment(e) {
        e.preventDefault();
        if (!name.trim())
            return;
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
    async function loadMedications(treatmentId) {
        const res = await fetch(`${API}/treatments/${treatmentId}/medications`);
        const data = (await res.json());
        setMedications(data);
    }
    async function loadTodayDoses(treatmentId) {
        const params = new URLSearchParams();
        params.set("tzOffsetMinutes", String(new Date().getTimezoneOffset()));
        if (treatmentId)
            params.set("treatmentId", treatmentId);
        const query = `?${params.toString()}`;
        const res = await fetch(`${API}/doses/today${query}`);
        const data = (await res.json());
        setDoses(data);
    }
    async function onCreateMedication(e) {
        e.preventDefault();
        if (!selectedTreatmentId || !medicationName.trim())
            return;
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
                schedule: medicationKind === "scheduled"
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
    function openEditMedicationModal(medication) {
        setEditingMedication(medication);
        setMedicationName(medication.name);
        setMedicationKind(medication.kind);
        setDoseAmount(medication.dose_amount ?? 1);
        if (medication.kind === "scheduled") {
            setStartDate(medication.start_date ?? new Date().toISOString().slice(0, 10));
            setEndDate(medication.end_date ??
                new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
            setFirstDoseTime(medication.first_dose_time ?? "08:00");
            setIntervalHours(medication.interval_hours ?? 12);
        }
        setIsMedicationModalOpen(true);
    }
    async function onDeleteMedication() {
        if (!deletingMedication)
            return;
        await fetch(`${API}/medications/${deletingMedication.id}`, { method: "DELETE" });
        setDeletingMedication(null);
        await loadMedications(selectedTreatmentId);
        await loadTodayDoses();
    }
    async function onArchive(id) {
        await fetch(`${API}/treatments/${id}/archive`, { method: "POST" });
        await loadTreatments();
        await loadArchivedTreatments();
        if (selectedTreatmentId === id)
            setSelectedTreatmentId("");
    }
    async function onUnarchive(id) {
        await fetch(`${API}/treatments/${id}/unarchive`, { method: "POST" });
        await loadTreatments();
        await loadArchivedTreatments();
    }
    async function onViewArchivedTreatment(id) {
        const res = await fetch(`${API}/treatments/${id}/details`);
        const data = (await res.json());
        setArchivedDetails(data);
    }
    async function onUpdateTreatment(e) {
        e.preventDefault();
        if (!editingTreatment || !editTreatmentName.trim())
            return;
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
        if (!deletingTreatment)
            return;
        await fetch(`${API}/treatments/${deletingTreatment.id}`, {
            method: "DELETE"
        });
        if (selectedTreatmentId === deletingTreatment.id)
            setSelectedTreatmentId("");
        setDeletingTreatment(null);
        await loadTreatments();
        await loadArchivedTreatments();
        await loadTodayDoses();
    }
    async function onSummary() {
        const tzOffsetMinutes = new Date().getTimezoneOffset();
        const res = await fetch(`${API}/ai/daily-summary?tzOffsetMinutes=${encodeURIComponent(String(tzOffsetMinutes))}`);
        const data = (await res.json());
        setSummary(data);
    }
    async function onCompleteDose(id) {
        await fetch(`${API}/dose-events/${id}/complete`, { method: "POST" });
        await loadTodayDoses(dosesTreatmentFilter || undefined);
        await onSummary();
    }
    async function onUncompleteDose(id) {
        await fetch(`${API}/dose-events/${id}/uncomplete`, { method: "POST" });
        await loadTodayDoses(dosesTreatmentFilter || undefined);
        await onSummary();
    }
    function toDateTimeLocal(iso) {
        const d = new Date(iso);
        const pad = (n) => String(n).padStart(2, "0");
        const yyyy = d.getFullYear();
        const mm = pad(d.getMonth() + 1);
        const dd = pad(d.getDate());
        const hh = pad(d.getHours());
        const min = pad(d.getMinutes());
        return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
    }
    async function onReprogramDose(e) {
        e.preventDefault();
        if (!editingDose || !editedDoseDateTime)
            return;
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
    const title = useMemo(() => `Tratamientos activos (${treatments.length})`, [treatments.length]);
    const pendingDosesCount = useMemo(() => doses.filter((dose) => dose.status === "pending").length, [doses]);
    const completedDosesCount = useMemo(() => doses.filter((dose) => dose.status === "completed").length, [doses]);
    const todayLabel = useMemo(() => new Date().toLocaleDateString("es-ES", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric"
    }), []);
    const treatmentNameById = useMemo(() => new Map(treatments.map((treatment) => [treatment.id, treatment.name])), [treatments]);
    const visibleDoses = useMemo(() => doses.filter((dose) => treatmentNameById.has(dose.treatment_id)), [doses, treatmentNameById]);
    return (_jsxs("main", { className: "page", children: [_jsxs("section", { className: "glass card heroCard", children: [_jsx("h1", { children: "MedTracker" }), _jsx("p", { children: "Seguimiento de tomas, tratamientos y resumen diario IA." }), _jsxs("p", { className: "todayLabel", children: ["Hoy: ", todayLabel] }), _jsxs("div", { className: "statsRow", children: [_jsxs("span", { className: "statChip", children: [_jsx("strong", { children: treatments.length }), " activos"] }), _jsxs("span", { className: "statChip", children: [_jsx("strong", { children: pendingDosesCount }), " pendientes"] }), _jsxs("span", { className: "statChip", children: [_jsx("strong", { children: completedDosesCount }), " completadas"] })] })] }), activeTab === "tratamientos" ? (_jsxs(_Fragment, { children: [_jsxs("section", { className: "glass card", children: [_jsxs("div", { className: "row between", children: [_jsx("h2", { children: "Tratamientos" }), _jsx("button", { className: "fabButton", onClick: () => setIsNewTreatmentModalOpen(true), children: "+" })] }), _jsx("p", { children: "Pulsa + para anadir un nuevo tratamiento." })] }), _jsxs("section", { className: "glass card", children: [_jsxs("div", { className: "row between", children: [_jsx("h2", { children: title }), _jsx("button", { onClick: onSummary, children: "Resumen IA" })] }), _jsx("ul", { className: "list", children: treatments.map((t) => (_jsxs("li", { className: "row between item", children: [_jsx("button", { type: "button", className: "itemLinkBtn", onClick: () => {
                                                setSelectedTreatmentId(t.id);
                                                setActiveTab("medicamentos");
                                            }, children: t.name }), _jsxs("div", { className: "row actionGroup", children: [_jsx("button", { className: "iconBtn", title: "Editar tratamiento", "aria-label": "Editar tratamiento", onClick: () => {
                                                        setEditingTreatment(t);
                                                        setEditTreatmentName(t.name);
                                                    }, children: _jsx(IconPencil, {}) }), _jsx("button", { className: "iconBtn", title: "Eliminar tratamiento", "aria-label": "Eliminar tratamiento", onClick: () => setDeletingTreatment(t), children: _jsx(IconTrash, {}) }), _jsx("button", { onClick: () => onArchive(t.id), children: "Archivar" })] })] }, t.id))) }), !treatments.length ? (_jsx("p", { className: "emptyState", children: "Aun no hay tratamientos activos." })) : null] }), _jsxs("section", { className: "glass card", children: [_jsxs("h2", { children: ["Tratamientos archivados (", archivedTreatments.length, ")"] }), _jsx("ul", { className: "list", children: archivedTreatments.map((t) => (_jsxs("li", { className: "row between item", children: [_jsx("span", { children: t.name }), _jsxs("div", { className: "row actionGroup", children: [_jsx("button", { onClick: () => onViewArchivedTreatment(t.id), children: "Ver" }), _jsx("button", { onClick: () => onUnarchive(t.id), children: "Desarchivar" })] })] }, t.id))) }), !archivedTreatments.length ? (_jsx("p", { className: "emptyState", children: "No hay tratamientos archivados todavia." })) : null] })] })) : null, activeTab === "medicamentos" ? (_jsxs("section", { className: "glass card", children: [_jsxs("div", { className: "row between", children: [_jsx("h2", { children: "Medicamentos" }), _jsx("button", { className: "fabButton", onClick: openNewMedicationModal, disabled: !selectedTreatmentId, title: selectedTreatmentId
                                    ? "Nuevo medicamento"
                                    : "Selecciona un tratamiento primero", children: "+" })] }), _jsx("label", { className: "fieldLabel", htmlFor: "treatment-select", children: "Tratamiento" }), _jsxs("select", { id: "treatment-select", value: selectedTreatmentId, onChange: (e) => setSelectedTreatmentId(e.target.value), children: [_jsx("option", { value: "", children: "Selecciona tratamiento" }), treatments.map((t) => (_jsx("option", { value: t.id, children: t.name }, t.id)))] }), _jsx("ul", { className: "list", children: medications.map((m) => (_jsxs("li", { className: "row between item", children: [_jsxs("span", { children: [m.name, " - ", m.kind] }), _jsxs("div", { className: "row actionGroup", children: [_jsx("button", { className: "iconBtn", title: "Editar medicamento", "aria-label": "Editar medicamento", onClick: () => openEditMedicationModal(m), children: _jsx(IconPencil, {}) }), _jsx("button", { className: "iconBtn", title: "Eliminar medicamento", "aria-label": "Eliminar medicamento", onClick: () => setDeletingMedication(m), children: _jsx(IconTrash, {}) })] })] }, m.id))) }), !medications.length && selectedTreatmentId ? (_jsx("p", { className: "emptyState", children: "No hay medicamentos para este tratamiento." })) : null, !selectedTreatmentId ? (_jsx("p", { className: "emptyState", children: "Selecciona un tratamiento para ver sus medicamentos." })) : null] })) : null, activeTab === "tomas" ? (_jsxs("section", { className: "glass card", children: [_jsx("div", { className: "row between", children: _jsx("h2", { children: "Tomas de hoy" }) }), _jsx("label", { className: "fieldLabel", htmlFor: "doses-treatment-filter", children: "Filtrar por tratamiento" }), _jsxs("select", { id: "doses-treatment-filter", value: dosesTreatmentFilter, onChange: (e) => setDosesTreatmentFilter(e.target.value), children: [_jsx("option", { value: "", children: "Todos los tratamientos" }), treatments.map((t) => (_jsx("option", { value: t.id, children: t.name }, t.id)))] }), _jsx("ul", { className: "list dosesList", children: visibleDoses.map((dose) => {
                            const medication = activeMedicationById.get(dose.medication_id);
                            const intervalHoursValue = medication?.interval_hours !== null && medication?.interval_hours !== undefined
                                ? Number(medication.interval_hours)
                                : NaN;
                            const intervalText = medication?.kind === "free"
                                ? "Plan: sin plan fijo"
                                : Number.isFinite(intervalHoursValue) && intervalHoursValue > 0
                                    ? `Lapso: cada ${intervalHoursValue} h`
                                    : "Plan: sin plan";
                            return (_jsxs("li", { className: "row between item", children: [_jsxs("span", { className: "doseInfo", children: [_jsxs("span", { className: `dosePrimary ${dose.status === "completed" ? "doseTextCompleted" : ""}`.trim(), children: [dose.medication_name, " -", " ", new Date(dose.scheduled_at).toLocaleTimeString("es-ES", {
                                                        hour: "2-digit",
                                                        minute: "2-digit"
                                                    })] }), _jsxs("span", { className: "detailLine doseSecondary", children: ["Tratamiento:", " ", treatmentNameById.get(dose.treatment_id) ?? "Tratamiento no disponible"] }), _jsx("span", { className: "detailLine doseSecondary", children: intervalText })] }), dose.status === "pending" ? (_jsxs("div", { className: "row actionGroup doseActions", children: [_jsx("button", { className: "iconBtn", title: "Editar hora de toma", "aria-label": "Editar hora de toma", onClick: () => {
                                                    setEditingDose(dose);
                                                    setEditedDoseDateTime(toDateTimeLocal(dose.scheduled_at));
                                                }, children: _jsx(IconPencil, {}) }), _jsx("button", { onClick: () => onCompleteDose(dose.id), children: "Completar" })] })) : (_jsx("button", { className: "doseActionsSingle", onClick: () => onUncompleteDose(dose.id), children: "Desmarcar" }))] }, dose.id));
                        }) }), !visibleDoses.length ? (_jsx("p", { className: "emptyState", children: "No hay tomas para mostrar con el filtro actual." })) : null] })) : null, activeTab === "resumen" ? (_jsxs("section", { className: "glass card", children: [_jsx("h2", { children: "Resumen del dia" }), _jsx("button", { onClick: onSummary, children: "Actualizar resumen IA" }), _jsx("p", { children: summary?.message ?? "Pulsa para generar tu resumen de hoy." }), _jsxs("small", { children: ["Completadas: ", summary?.completed ?? 0, " | Restantes:", " ", summary?.remaining ?? 0] })] })) : null, activeTab === "configuracion" ? (_jsxs("section", { className: "glass card", children: [_jsx("h2", { children: "Configuracion" }), _jsx("p", { children: "Zona reservada para preferencias de notificaciones y recordatorios." })] })) : null, isNewTreatmentModalOpen ? (_jsx("div", { className: "modalOverlay", onClick: () => setIsNewTreatmentModalOpen(false), children: _jsxs("div", { className: "glass card modalCard", onClick: (e) => e.stopPropagation(), children: [_jsx("h2", { children: "Nuevo tratamiento" }), _jsxs("form", { className: "gridForm", onSubmit: onCreateTreatment, children: [_jsx("input", { value: name, onChange: (e) => setName(e.target.value), placeholder: "Ej: Recuperacion rodilla" }), _jsxs("div", { className: "row between", children: [_jsx("button", { type: "button", onClick: () => setIsNewTreatmentModalOpen(false), children: "Cancelar" }), _jsx("button", { type: "submit", children: "Guardar" })] })] })] }) })) : null, editingTreatment ? (_jsx("div", { className: "modalOverlay", onClick: () => setEditingTreatment(null), children: _jsxs("div", { className: "glass card modalCard", onClick: (e) => e.stopPropagation(), children: [_jsx("h2", { children: "Editar tratamiento" }), _jsxs("form", { className: "gridForm", onSubmit: onUpdateTreatment, children: [_jsx("input", { value: editTreatmentName, onChange: (e) => setEditTreatmentName(e.target.value), placeholder: "Nombre del tratamiento" }), _jsxs("div", { className: "row between", children: [_jsx("button", { type: "button", onClick: () => setEditingTreatment(null), children: "Cancelar" }), _jsx("button", { type: "submit", children: "Guardar cambios" })] })] })] }) })) : null, deletingTreatment ? (_jsx("div", { className: "modalOverlay", onClick: () => setDeletingTreatment(null), children: _jsxs("div", { className: "glass card modalCard", onClick: (e) => e.stopPropagation(), children: [_jsx("h2", { children: "Eliminar tratamiento" }), _jsxs("p", { children: ["Vas a eliminar ", _jsx("strong", { children: deletingTreatment.name }), ". Esta accion no se puede deshacer."] }), _jsxs("div", { className: "row between", children: [_jsx("button", { type: "button", onClick: () => setDeletingTreatment(null), children: "Cancelar" }), _jsx("button", { type: "button", className: "dangerBtn", onClick: onDeleteTreatment, children: "Eliminar" })] })] }) })) : null, isMedicationModalOpen ? (_jsx("div", { className: "modalOverlay", onClick: () => setIsMedicationModalOpen(false), children: _jsxs("div", { className: "glass card modalCard", onClick: (e) => e.stopPropagation(), children: [_jsx("h2", { children: editingMedication ? "Editar medicamento" : "Nuevo medicamento" }), _jsxs("form", { className: "gridForm", onSubmit: onCreateMedication, children: [_jsx("label", { className: "fieldLabel", htmlFor: "med-name", children: "Nombre del medicamento" }), _jsx("input", { id: "med-name", value: medicationName, onChange: (e) => setMedicationName(e.target.value), placeholder: "Ej: Ibuprofeno" }), _jsx("label", { className: "fieldLabel", children: "Tipo de toma" }), _jsxs("div", { className: "row radioGroup", children: [_jsxs("label", { children: [_jsx("input", { type: "radio", checked: medicationKind === "scheduled", onChange: () => setMedicationKind("scheduled") }), "Programado"] }), _jsxs("label", { children: [_jsx("input", { type: "radio", checked: medicationKind === "free", onChange: () => setMedicationKind("free") }), "Libre"] })] }), _jsx("label", { className: "fieldLabel", htmlFor: "dose-amount", children: "Dosis (mg/unidades)" }), _jsx("input", { id: "dose-amount", type: "number", value: doseAmount, onChange: (e) => setDoseAmount(Number(e.target.value)), min: 1 }), medicationKind === "scheduled" ? (_jsxs(_Fragment, { children: [_jsx("label", { className: "fieldLabel", htmlFor: "start-date", children: "Fecha de inicio" }), _jsx("input", { id: "start-date", type: "date", value: startDate, onChange: (e) => setStartDate(e.target.value) }), _jsx("label", { className: "fieldLabel", htmlFor: "end-date", children: "Fecha de fin" }), _jsx("input", { id: "end-date", type: "date", value: endDate, onChange: (e) => setEndDate(e.target.value) }), _jsx("label", { className: "fieldLabel", htmlFor: "first-dose-time", children: "Hora de primera toma" }), _jsx("input", { id: "first-dose-time", type: "time", value: firstDoseTime, onChange: (e) => setFirstDoseTime(e.target.value) }), _jsx("label", { className: "fieldLabel", htmlFor: "interval-hours", children: "Lapso entre tomas (horas)" }), _jsx("input", { id: "interval-hours", type: "number", value: intervalHours, onChange: (e) => setIntervalHours(Number(e.target.value)), min: 1 })] })) : null, _jsxs("div", { className: "row between", children: [_jsx("button", { type: "button", onClick: () => {
                                                setIsMedicationModalOpen(false);
                                                setEditingMedication(null);
                                            }, children: "Cancelar" }), _jsx("button", { type: "submit", children: editingMedication ? "Guardar cambios" : "Guardar medicamento" })] })] })] }) })) : null, deletingMedication ? (_jsx("div", { className: "modalOverlay", onClick: () => setDeletingMedication(null), children: _jsxs("div", { className: "glass card modalCard", onClick: (e) => e.stopPropagation(), children: [_jsx("h2", { children: "Eliminar medicamento" }), _jsxs("p", { children: ["Vas a eliminar ", _jsx("strong", { children: deletingMedication.name }), ". Esta accion no se puede deshacer."] }), _jsxs("div", { className: "row between", children: [_jsx("button", { type: "button", onClick: () => setDeletingMedication(null), children: "Cancelar" }), _jsx("button", { type: "button", className: "dangerBtn", onClick: onDeleteMedication, children: "Eliminar" })] })] }) })) : null, editingDose ? (_jsx("div", { className: "modalOverlay", onClick: () => setEditingDose(null), children: _jsxs("div", { className: "glass card modalCard", onClick: (e) => e.stopPropagation(), children: [_jsx("h2", { children: "Editar hora de toma" }), _jsxs("p", { children: ["Ajusta la hora para ", _jsx("strong", { children: editingDose.medication_name }), ". Se recalcularan las siguientes tomas pendientes."] }), _jsxs("form", { className: "gridForm", onSubmit: onReprogramDose, children: [_jsx("label", { className: "fieldLabel", htmlFor: "dose-date-time", children: "Nueva fecha y hora" }), _jsx("input", { id: "dose-date-time", type: "datetime-local", value: editedDoseDateTime, onChange: (e) => setEditedDoseDateTime(e.target.value), required: true }), _jsxs("div", { className: "row between", children: [_jsx("button", { type: "button", onClick: () => setEditingDose(null), children: "Cancelar" }), _jsx("button", { type: "submit", children: "Reprogramar" })] })] })] }) })) : null, archivedDetails ? (_jsx("div", { className: "modalOverlay", onClick: () => setArchivedDetails(null), children: _jsxs("div", { className: "glass card modalCard largeModalCard", onClick: (e) => e.stopPropagation(), children: [_jsxs("h2", { children: ["Archivado: ", archivedDetails.treatment.name] }), _jsx("h3", { className: "subSectionTitle", children: "Medicamentos" }), _jsx("ul", { className: "list compactList", children: archivedDetails.medications.map((m) => (_jsxs("li", { className: "item", children: [_jsx("strong", { children: m.name }), " - ", m.kind, " - ", m.dose_amount, " mg/unidades", m.kind === "scheduled" ? (_jsxs("div", { className: "detailLine", children: ["Inicio: ", m.start_date ?? "-", " | Fin: ", m.end_date ?? "-", " | Cada", " ", m.interval_hours ?? "-", "h | Primera: ", m.first_dose_time ?? "-"] })) : (_jsx("div", { className: "detailLine", children: "Toma libre (sin plan fijo)" }))] }, m.id))) }), _jsx("h3", { className: "subSectionTitle", children: "Tomas del tratamiento" }), _jsx("ul", { className: "list compactList", children: archivedDetails.doses.map((d) => (_jsxs("li", { className: "item", children: [d.medication_name, " - ", new Date(d.scheduled_at).toLocaleString(), " -", " ", d.status] }, d.id))) }), _jsxs("div", { className: "row between", children: [_jsx("span", {}), _jsx("button", { type: "button", onClick: () => setArchivedDetails(null), children: "Cerrar" })] })] }) })) : null, _jsx("nav", { className: "floatingNav glass", children: NAV_ITEMS.map((item) => (_jsxs("button", { className: activeTab === item.key ? "navBtn active" : "navBtn", onClick: () => setActiveTab(item.key), "aria-label": item.label, title: item.label, children: [_jsx("span", { className: "navIcon", children: item.icon() }), _jsx("span", { className: "navText", children: item.label })] }, item.key))) })] }));
}
