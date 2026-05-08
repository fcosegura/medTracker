import { describe, expect, it } from "vitest";
import { buildDosePlan, recalculateFutureDoses } from "./scheduler";

describe("buildDosePlan", () => {
  it("generates doses inside date range using interval", () => {
    const doses = buildDosePlan({
      startDate: "2026-05-07",
      endDate: "2026-05-08",
      intervalHours: 12,
      firstDoseTime: "08:00"
    });
    expect(doses.length).toBe(4);
    expect(new Date(doses[0]).toISOString().slice(0, 10)).toBe("2026-05-07");
    expect(
      new Date(doses[1]).getTime() - new Date(doses[0]).getTime()
    ).toBe(12 * 60 * 60 * 1000);
  });
});

describe("recalculateFutureDoses", () => {
  it("recalculates only changed and following doses", () => {
    const original = [
      "2026-05-07T08:00:00.000Z",
      "2026-05-07T20:00:00.000Z",
      "2026-05-08T08:00:00.000Z"
    ];
    const updated = recalculateFutureDoses(
      original,
      "2026-05-07T20:00:00.000Z",
      "2026-05-07T21:00:00.000Z",
      12
    );
    expect(updated[0]).toBe("2026-05-07T08:00:00.000Z");
    expect(updated[1]).toBe("2026-05-07T21:00:00.000Z");
    expect(updated[2]).toBe("2026-05-08T09:00:00.000Z");
  });
});
