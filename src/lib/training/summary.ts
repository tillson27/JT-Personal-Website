import { addDays } from "./build";
import { dayKm } from "./build";
import { vdotFromRace } from "./paces";
import type { Week } from "./types";

/* -------------------------------------------------------------------------- */
/* Shape of public/data/training-summary.json (see scripts/strava-sync.ts)    */
/* -------------------------------------------------------------------------- */

export type Sport = "run" | "trail" | "bike" | "swim" | "strength" | "hike" | "cardio" | "other";

export interface Activity {
  date: string;
  start: string;
  sport: Sport;
  type: string;
  km: number | null;
  durationSec: number;
  movingSec: number;
  paceSecPerKm: number | null;
  gapSecPerKm: number | null;
  avgHr: number | null;
  maxHr: number | null;
  elevGainM: number | null;
  /** Seconds in the plan's HR zones Z1–Z5 (see HR_ZONES), from the HR stream. */
  hrZoneSec: number[];
  /** Strava relative effort (HR-based load score). */
  relativeEffort: number | null;
  best: { k1: number | null; k5: number | null; k10: number | null } | null;
}

export interface WellnessDay {
  date: string;
  hrv?: number | null;
  hrvWeekly?: number | null;
  hrvStatus?: string | null;
  hrvBaselineLow?: number | null;
  hrvBaselineHigh?: number | null;
  sleepSec?: number | null;
  sleepScore?: number | null;
  restingHr?: number | null;
}

export interface TrainingSummary {
  source: "strava" | "garmin";
  generatedAt: string;
  range: { activitiesFrom: string; wellnessFrom: string; to: string };
  athlete: { maxHr: number | null; lthr: number | null; restingHr: number | null; zoneFloors: (number | null)[] };
  activities: Activity[];
  days: WellnessDay[];
}

export const SUMMARY_URL = "/data/training-summary.json";

export async function fetchSummary(): Promise<TrainingSummary | null> {
  const res = await fetch(SUMMARY_URL, { cache: "no-cache" });
  if (!res.ok) return null;
  const type = res.headers.get("content-type") ?? "";
  // SPA hosts answer unknown paths with index.html — treat that as "no data yet".
  if (!type.includes("json")) return null;
  return (await res.json()) as TrainingSummary;
}

/* -------------------------------------------------------------------------- */
/* Analytics                                                                  */
/* -------------------------------------------------------------------------- */

export const isFoot = (a: Activity) => a.sport === "run" || a.sport === "trail";

const inRange = (iso: string, from: string, to: string) => iso >= from && iso <= to;
const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);

export interface RangeStats {
  runKm: number;
  runs: number;
  sessions: number;
  longestRunKm: number;
  timeSec: number;
  /** Share of foot time below plan zone 4 (< 163 bpm, i.e. below threshold). */
  easyShare: number | null;
  zoneSec: [number, number, number];
  restingHr: number | null;
  hrv: number | null;
  sleepHours: number | null;
  strength: number;
  /** Non-running cardio time (ski, hike, bike, erg, swim). */
  crossSec: number;
  runSec: number;
}

/** Group a day's runs (warm-ups are often logged separately) into one km figure. */
export function runKmByDate(activities: Activity[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const a of activities) if (isFoot(a)) out.set(a.date, (out.get(a.date) ?? 0) + (a.km ?? 0));
  return out;
}

export function rangeStats(s: TrainingSummary, from: string, to: string): RangeStats {
  const acts = s.activities.filter((a) => inRange(a.date, from, to));
  const foot = acts.filter(isFoot);
  const byDay = runKmByDate(foot);
  const zones = foot.reduce<[number, number, number]>(
    (z, a) => {
      const [z1 = 0, z2 = 0, z3 = 0, z4 = 0, z5 = 0] = a.hrZoneSec;
      return [z[0] + z1 + z2 + z3, z[1] + z4, z[2] + z5];
    },
    [0, 0, 0],
  );
  const zoneTotal = zones[0] + zones[1] + zones[2];
  const days = s.days.filter((d) => inRange(d.date, from, to));
  const pick = (k: keyof WellnessDay) =>
    days.map((d) => d[k]).filter((v): v is number => typeof v === "number" && v > 0);
  const sleep = mean(pick("sleepSec"));
  return {
    runKm: foot.reduce((sum, a) => sum + (a.km ?? 0), 0),
    runs: byDay.size,
    sessions: acts.length,
    longestRunKm: Math.max(0, ...byDay.values()),
    timeSec: acts.reduce((sum, a) => sum + a.durationSec, 0),
    easyShare: zoneTotal ? zones[0] / zoneTotal : null,
    zoneSec: zones,
    restingHr: mean(pick("restingHr")),
    hrv: mean(pick("hrv")),
    sleepHours: sleep === null ? null : sleep / 3600,
    strength: acts.filter((a) => a.sport === "strength").length,
    crossSec: acts.filter((a) => !isFoot(a) && a.sport !== "strength" && a.sport !== "other").reduce((sum, a) => sum + a.movingSec, 0),
    runSec: foot.reduce((sum, a) => sum + a.movingSec, 0),
  };
}

/** Planned running km between two dates (inclusive), from the season plan. */
export function plannedKm(season: Week[], from: string, to: string): number {
  let km = 0;
  for (const w of season) {
    if (w.endDate < from || w.startDate > to) continue;
    for (const d of w.days) if (inRange(d.date, from, to)) km += dayKm(d, true);
  }
  return km;
}

export interface VolumePoint {
  label: string;
  from: string;
  to: string;
  actual: number;
  planned: number;
}

export function dailyVolume(s: TrainingSummary, season: Week[], to: string, days = 7): VolumePoint[] {
  const byDay = runKmByDate(s.activities);
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(to, i - days + 1);
    const dow = new Date(`${date}T12:00:00Z`).toLocaleDateString("en-CA", { weekday: "short", timeZone: "UTC" });
    return { label: dow, from: date, to: date, actual: round1(byDay.get(date) ?? 0), planned: round1(plannedKm(season, date, date)) };
  });
}

export function weeklyVolume(s: TrainingSummary, season: Week[], today: string, weeks = 5): VolumePoint[] {
  const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7; // Mon = 0
  const thisMonday = addDays(today, -dow);
  return Array.from({ length: weeks }, (_, i) => {
    const from = addDays(thisMonday, (i - weeks + 1) * 7);
    const to = addDays(from, 6);
    const actual = s.activities.filter((a) => isFoot(a) && inRange(a.date, from, to)).reduce((sum, a) => sum + (a.km ?? 0), 0);
    const label = new Date(`${from}T12:00:00Z`).toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "UTC" });
    return { label, from, to, actual: round1(actual), planned: round1(plannedKm(season, from, to)) };
  });
}

const round1 = (x: number) => Math.round(x * 10) / 10;

/**
 * Aerobic efficiency: pace normalised to a 145 bpm easy run (lower = fitter).
 * Uses steady easy runs only (5+ km, avg HR 125–155) so intervals don't skew it.
 */
export const EFFICIENCY_HR = 145;

export function efficiencyTrend(s: TrainingSummary, from: string, window = 5) {
  const pts = s.activities
    .filter((a) => isFoot(a) && a.date >= from && (a.km ?? 0) >= 5 && a.avgHr && a.avgHr >= 125 && a.avgHr <= 155)
    .map((a) => ({
      date: a.date,
      paceAt145: Math.round(((a.gapSecPerKm ?? a.paceSecPerKm ?? 0) * a.avgHr!) / EFFICIENCY_HR),
      km: a.km ?? 0,
      avgHr: a.avgHr!,
    }))
    .filter((p) => p.paceAt145 > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  // Rolling mean over the last `window` runs smooths day-to-day noise (heat, terrain, fatigue).
  return pts.map((p, i) => {
    const slice = pts.slice(Math.max(0, i - window + 1), i + 1);
    return { ...p, avg: Math.round(slice.reduce((sum, x) => sum + x.paceAt145, 0) / slice.length) };
  });
}

/**
 * Best VDOT implied by 5k/10k splits from hard efforts only (avg HR ≥ 158, i.e.
 * threshold or above) — easy-run splits say nothing about fitness. Still a
 * floor: training efforts understate race fitness.
 */
export function bestEffortVdot(s: TrainingSummary, from: string): { vdot: number; date: string; effort: string } | null {
  let best: { vdot: number; date: string; effort: string } | null = null;
  for (const a of s.activities) {
    if (!isFoot(a) || a.date < from || !a.best || (a.avgHr ?? 0) < HARD_EFFORT_HR) continue;
    const candidates: [number, number | null, string][] = [
      [5000, a.best.k5, "5 km"],
      [10000, a.best.k10, "10 km"],
    ];
    for (const [m, sec, effort] of candidates) {
      if (!sec) continue;
      const v = vdotFromRace(m, sec);
      if (!best || v > best.vdot) best = { vdot: v, date: a.date, effort };
    }
  }
  return best;
}

export const HARD_EFFORT_HR = 158;

export type RecoveryLevel = "good" | "watch" | "back-off" | "unknown";

export interface RecoveryFlag {
  level: RecoveryLevel;
  headline: string;
  detail: string;
  date: string | null;
}

/**
 * HRV under the watch's balanced band (Garmin-era data; Strava has none) + resting HR ≥ 5 above its 7-day mean → back off.
 * Either one alone → watch.
 */
export function recoveryFlag(s: TrainingSummary): RecoveryFlag {
  const days = s.days.filter((d) => d.hrv || d.restingHr);
  const latest = days[days.length - 1];
  if (!latest) return { level: "unknown", headline: "No recovery data", detail: "Wear the watch overnight.", date: null };
  const prior = days.slice(-8, -1).map((d) => d.restingHr).filter((v): v is number => typeof v === "number");
  const rhrBase = mean(prior);
  const hrvLow = latest.hrv != null && latest.hrvBaselineLow != null && latest.hrv < latest.hrvBaselineLow;
  const rhrUp = latest.restingHr != null && rhrBase != null && latest.restingHr - rhrBase >= 5;
  const parts = [
    latest.hrv != null ? `HRV ${latest.hrv} ms (band ${latest.hrvBaselineLow ?? "?"}–${latest.hrvBaselineHigh ?? "?"})` : null,
    latest.restingHr != null ? `RHR ${latest.restingHr}${rhrBase ? ` vs ${Math.round(rhrBase)} avg` : ""}` : null,
  ].filter(Boolean);
  const detail = parts.join(" · ");
  if (hrvLow && rhrUp)
    return { level: "back-off", headline: "Back off today", detail: `${detail}. Swap quality for easy.`, date: latest.date };
  if (hrvLow || rhrUp)
    return { level: "watch", headline: "Watch it", detail: `${detail}. Train as planned, cut it short if it feels flat.`, date: latest.date };
  return { level: "good", headline: "Good to go", detail, date: latest.date };
}

/** Strava doesn't carry HRV, sleep or resting HR — the dashboard hides those when absent. */
export const hasWellness = (s: TrainingSummary) => s.days.some((d) => d.hrv != null || d.restingHr != null || d.sleepSec != null);

/** Dates with a logged run/trail/bike/swim/hyrox-ish session — used to auto-tick plan days. */
export function trainedDates(s: TrainingSummary | null | undefined): Set<string> {
  return new Set((s?.activities ?? []).filter((a) => a.sport !== "other" && a.durationSec >= 600).map((a) => a.date));
}
