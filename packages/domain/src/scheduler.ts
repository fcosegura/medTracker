const HOUR_MS = 60 * 60 * 1000;

export interface ScheduleInput {
  startDate: string;
  endDate: string;
  intervalHours: number;
  firstDoseTime: string;
}

export function buildDosePlan(input: ScheduleInput): string[] {
  const { startDate, endDate, intervalHours, firstDoseTime } = input;
  const start = new Date(`${startDate}T${firstDoseTime}:00`);
  const end = new Date(`${endDate}T23:59:59`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error("Invalid schedule dates");
  }
  if (intervalHours <= 0) {
    throw new Error("intervalHours must be greater than 0");
  }
  if (start > end) {
    throw new Error("startDate must be before endDate");
  }

  const result: string[] = [];
  let cursor = start.getTime();
  while (cursor <= end.getTime()) {
    result.push(new Date(cursor).toISOString());
    cursor += intervalHours * HOUR_MS;
  }
  return result;
}

export function recalculateFutureDoses(
  allDoses: string[],
  changedDoseIso: string,
  newDateTimeIso: string,
  intervalHours: number
): string[] {
  if (intervalHours <= 0) {
    throw new Error("intervalHours must be greater than 0");
  }
  const changedIndex = allDoses.findIndex((d) => d === changedDoseIso);
  if (changedIndex < 0) {
    throw new Error("Dose to change was not found");
  }

  const updated = [...allDoses];
  updated[changedIndex] = newDateTimeIso;
  let cursor = new Date(newDateTimeIso).getTime();
  for (let i = changedIndex + 1; i < updated.length; i += 1) {
    cursor += intervalHours * HOUR_MS;
    updated[i] = new Date(cursor).toISOString();
  }
  return updated;
}
