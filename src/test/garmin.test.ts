import { describe, expect, it } from "vitest";
import { season } from "@/lib/training";
import {
  bestEffortVdot,
  plannedKm,
  rangeStats,
  recoveryFlag,
  trainedDates,
  type Activity,
  type TrainingSummary,
} from "@/lib/training/garmin";

const run = (date: string, km: number, extra: Partial<Activity> = {}): Activity => ({
  date,
  start: `${date}T07:00:00`,
  sport: "run",
  type: "running",
  km,
  durationSec: km * 330,
  movingSec: km * 330,
  paceSecPerKm: 330,
  gapSecPerKm: 330,
  avgHr: 142,
  maxHr: 155,
  elevGainM: 40,
  hrZoneSec: [0, 600, 1200, 300, 0],
  trainingLoad: 80,
  aerobicTE: 3,
  anaerobicTE: 0,
  best: null,
  ...extra,
});

const summary = (activities: Activity[], days: TrainingSummary["days"] = []): TrainingSummary => ({
  generatedAt: "2026-11-01T12:00:00Z",
  range: { activitiesFrom: "2026-07-01", wellnessFrom: "2026-09-01", to: "2026-11-01" },
  athlete: { maxHr: 196, lthr: 173, restingHr: 51, zoneFloors: [98, 118, 137, 157, 176] },
  activities,
  days,
});

describe("garmin analytics", () => {
  it("groups split warm-up activities into one run day", () => {
    const s = summary([run("2026-10-28", 1.2), run("2026-10-28", 6), run("2026-10-29", 10)]);
    const r = rangeStats(s, "2026-10-26", "2026-11-01");
    expect(r.runs).toBe(2);
    expect(r.runKm).toBeCloseTo(17.2);
    expect(r.longestRunKm).toBe(10);
    expect(r.easyShare).toBeCloseTo(1800 / 2100);
  });

  it("reads planned km from the season", () => {
    expect(plannedKm(season, "2026-11-02", "2026-11-08")).toBe(52);
  });

  it("estimates VDOT from 5k splits", () => {
    const s = summary([run("2026-10-20", 8, { avgHr: 172, best: { k1: 200, k5: 18 * 60, k10: null } }), run("2026-10-21", 8, { best: { k1: 200, k5: 17 * 60, k10: null } })]);
    expect(bestEffortVdot(s, "2026-09-01")?.vdot).toBeCloseTo(56.3, 1);
  });

  it("flags recovery from HRV + resting HR", () => {
    const base = Array.from({ length: 7 }, (_, i) => ({ date: `2026-10-2${i}`, hrv: 70, hrvBaselineLow: 62, hrvBaselineHigh: 81, restingHr: 48 }));
    expect(recoveryFlag(summary([], [...base, { date: "2026-10-28", hrv: 72, hrvBaselineLow: 62, restingHr: 49 }])).level).toBe("good");
    expect(recoveryFlag(summary([], [...base, { date: "2026-10-28", hrv: 55, hrvBaselineLow: 62, restingHr: 49 }])).level).toBe("watch");
    expect(recoveryFlag(summary([], [...base, { date: "2026-10-28", hrv: 55, hrvBaselineLow: 62, restingHr: 55 }])).level).toBe("back-off");
  });

  it("ignores tiny activities when auto-ticking days", () => {
    const s = summary([run("2026-10-28", 1, { durationSec: 300 }), run("2026-10-29", 8)]);
    expect([...trainedDates(s)]).toEqual(["2026-10-29"]);
  });
});
