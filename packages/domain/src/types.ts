export type TreatmentStatus = "active" | "archived";
export type MedicationKind = "scheduled" | "free";
export type DoseStatus = "pending" | "completed" | "skipped";

export interface Treatment {
  id: string;
  name: string;
  notes?: string;
  status: TreatmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Medication {
  id: string;
  treatmentId: string;
  name: string;
  kind: MedicationKind;
  doseAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleConfig {
  medicationId: string;
  startDate: string;
  endDate: string;
  intervalHours: number;
  firstDoseTime: string;
}

export interface DoseEvent {
  id: string;
  medicationId: string;
  scheduledAt: string;
  takenAt: string | null;
  doseAmount: number;
  status: DoseStatus;
}
