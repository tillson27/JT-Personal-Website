import { weeks as legacyWeeks, type Session as LegacySession } from "./legacy-tfua";
import { addDays, type BuiltWeek } from "./build";
import type { Session, WeekType } from "./types";

const LEGACY_YEAR = 2026;
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "Sep 14" → "2026-09-14". Also used to migrate old completion keys. */
export function legacyLabelToIso(label: string): string | null {
  const m = label.match(/^([A-Za-z]+)\s+(\d+)$/);
  if (!m) return null;
  const month = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase());
  if (month < 0) return null;
  return `${LEGACY_YEAR}-${String(month + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}`;
}

const firstKm = (distance?: string) => {
  const m = distance?.match(/([\d.]+)/);
  return m ? parseFloat(m[1]) : undefined;
};

const adapt = (s?: LegacySession): Session | undefined =>
  s ? { ...s, km: s.kind === "run" ? firstKm(s.distance) : undefined } : undefined;

const legacyType = (n: number): WeekType => (n === 1 ? "recovery" : "base");

export const tfuaWeeks: BuiltWeek[] = legacyWeeks.map((w) => {
  const start = legacyLabelToIso(w.days[0].date)!;
  const days = w.days.map((d, i) => ({
    day: d.day,
    date: addDays(start, i),
    focus: d.focus,
    am: adapt(d.am),
    pm: adapt(d.pm),
  }));
  const plannedKm = Math.round(days.reduce((sum, d) => sum + (d.am?.km ?? 0) + (d.pm?.km ?? 0), 0));
  return {
    phaseId: "tfua",
    startDate: start,
    endDate: addDays(start, 6),
    type: legacyType(w.number),
    vdot: 55,
    plannedKm,
    raceKm: 0,
    focus: w.focus,
    notes: w.notes,
    days,
  };
});
