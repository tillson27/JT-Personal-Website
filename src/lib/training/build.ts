import type { Day, Session, Week, WeekType, Weekday } from "./types";

export const WEEKDAYS: Weekday[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Add days to an ISO date without timezone drift. */
export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

/** Local-time ISO date for "today" (the athlete's calendar day). */
export function todayIso(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-CA", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function daysBetween(fromIso: string, toIso: string): number {
  const [y1, m1, d1] = fromIso.split("-").map(Number);
  const [y2, m2, d2] = toIso.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

export interface DaySpec {
  focus: string;
  am?: Session;
  pm?: Session;
}

export interface WeekSpec {
  start: string;
  type: WeekType;
  vdot: number;
  focus: string;
  notes: string;
  provisional?: boolean;
  days: [DaySpec, DaySpec, DaySpec, DaySpec, DaySpec, DaySpec, DaySpec];
}

export type BuiltWeek = Omit<Week, "number">;

const sessionKm = (s?: Session) => s?.km ?? 0;

export function dayKm(day: Pick<Day, "am" | "pm">, includeRace = false): number {
  return [day.am, day.pm].reduce(
    (sum, s) => (s && (includeRace || s.kind !== "race") ? sum + sessionKm(s) : sum),
    0,
  );
}

export function buildWeek(phaseId: string, spec: WeekSpec): BuiltWeek {
  const days: Day[] = spec.days.map((d, i) => ({
    day: WEEKDAYS[i],
    date: addDays(spec.start, i),
    focus: d.focus,
    am: d.am,
    pm: d.pm,
  }));
  const plannedKm = Math.round(days.reduce((sum, d) => sum + dayKm(d), 0));
  const raceKm = Math.round(
    days.reduce((sum, d) => sum + [d.am, d.pm].reduce((s, x) => (x?.kind === "race" ? s + sessionKm(x) : s), 0), 0) * 10,
  ) / 10;
  return {
    phaseId,
    startDate: spec.start,
    endDate: addDays(spec.start, 6),
    type: spec.type,
    vdot: spec.vdot,
    plannedKm,
    raceKm,
    focus: spec.focus,
    notes: spec.notes,
    provisional: spec.provisional,
    days,
  };
}

export function mileageLabel(w: Pick<Week, "plannedKm" | "raceKm">): string {
  return w.raceKm ? `${w.plannedKm} km + race` : `${w.plannedKm} km`;
}
