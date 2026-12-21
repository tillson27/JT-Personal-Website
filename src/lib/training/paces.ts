import type { PaceKey } from "./types";

/* -------------------------------------------------------------------------- */
/* Daniels–Gilbert VDOT model                                                 */
/* -------------------------------------------------------------------------- */

/** Oxygen cost (ml/kg/min) of running at v metres per minute. */
const vo2Cost = (v: number) => -4.6 + 0.182258 * v + 0.000104 * v * v;

/** Fraction of VO2max sustainable for a race lasting t minutes. */
const fractionSustained = (t: number) =>
  0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t);

/** Velocity (m/min) whose oxygen cost equals vo2. */
const velocityForVo2 = (vo2: number) => {
  const a = 0.000104;
  const b = 0.182258;
  const c = -4.6 - vo2;
  return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
};

export function vdotFromRace(meters: number, seconds: number): number {
  const t = seconds / 60;
  return vo2Cost(meters / t) / fractionSustained(t);
}

/** Predicted race time in seconds for a given VDOT and distance. */
export function predictRaceSeconds(vdot: number, meters: number): number {
  // vdotFromRace is monotonically decreasing in time — bisect.
  let lo = meters / 500; // minutes — faster than any human
  let hi = meters / 80;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (vdotFromRace(meters, mid * 60) > vdot) lo = mid;
    else hi = mid;
  }
  return ((lo + hi) / 2) * 60;
}

const secPerKm = (vMetersPerMin: number) => 60000 / vMetersPerMin;

export const DISTANCES = {
  "5k": 5000,
  "10k": 10000,
  half: 21097.5,
  marathon: 42195,
} as const;

/* -------------------------------------------------------------------------- */
/* Goals & HR zones                                                           */
/* -------------------------------------------------------------------------- */

export const GOAL_TIMES = {
  half: 78 * 60, // ~1:18 — Mar 6 half-marathon simulation (plan HM band 3:40–3:45/km)
  marathon: 167 * 60, // ~2:47 — Vancouver (plan MP band 3:55–4:00/km)
} as const;

/**
 * Fixed pace zones from the Vancouver marathon plan spreadsheet (Jan 11 → May 2).
 * Unlike the VDOT bands these don't move with fitness — they are the plan's targets.
 *   Mile  · 200–800 m repeats      5K   · 1 km repeats
 *   10K   · 2 km repeats           Half · 5 km repeats, short tempo
 *   Marathon · 5 km+ repeats, long tempo, MP blocks in long runs
 */
export const PLAN_BANDS = {
  P1: { fast: 3 * 60 + 5, slow: 3 * 60 + 10 },
  P5: { fast: 3 * 60 + 20, slow: 3 * 60 + 25 },
  P10: { fast: 3 * 60 + 30, slow: 3 * 60 + 35 },
  PH: { fast: 3 * 60 + 40, slow: 3 * 60 + 45 },
  PM: { fast: 3 * 60 + 55, slow: 4 * 60 },
} as const;

/**
 * LTHR-based running zones (LTHR 173, max 196, resting ~51). The Strava
 * summary computes time-in-zone against these, not Strava's max-HR zones.
 * "Z2" in the plan means HR ≤ 150 or the E band — whichever is slower.
 */
export const HR_ZONES = [
  { key: "Z1", label: "Recovery", range: "< 140 bpm", min: 0, max: 139 },
  { key: "Z2", label: "Easy Z2", range: "140–150 bpm", min: 140, max: 150 },
  { key: "Z3", label: "Steady / MP", range: "151–162 bpm", min: 151, max: 162 },
  { key: "Z4", label: "Threshold", range: "163–174 bpm", min: 163, max: 174 },
  { key: "Z5", label: "VO2", range: "≥ 175 bpm", min: 175, max: 250 },
] as const;

export const Z2_CAP = "HR ≤ 150";

/* -------------------------------------------------------------------------- */
/* Pace bands                                                                 */
/* -------------------------------------------------------------------------- */

export interface PaceBand {
  /** Faster bound, seconds per km. */
  fast: number;
  /** Slower bound, seconds per km. */
  slow: number;
}

export const PACE_LABELS: Record<PaceKey, string> = {
  E: "Easy",
  M: "Marathon",
  HMP: "Half pace",
  T: "Threshold",
  I: "Interval (VO2)",
  R: "Repetition",
  HMG: "Half sim goal (~1:18)",
  MG: "Marathon goal (~2:47)",
  BY: "Backyard",
  P1: "Plan · mile pace",
  P5: "Plan · 5K pace",
  P10: "Plan · 10K pace",
  PH: "Plan · half pace",
  PM: "Plan · marathon pace",
};

const band = (center: number, minus: number, plus: number): PaceBand => ({
  fast: center - minus,
  slow: center + plus,
});

export function paceBands(vdot: number): Record<PaceKey, PaceBand> {
  const atFraction = (f: number) => secPerKm(velocityForVo2(vdot * f));
  const mp = predictRaceSeconds(vdot, DISTANCES.marathon) / 42.195;
  const hmp = predictRaceSeconds(vdot, DISTANCES.half) / 21.0975;
  return {
    E: { fast: atFraction(0.68), slow: atFraction(0.59) },
    M: band(mp, 3, 3),
    HMP: band(hmp, 3, 3),
    T: band(atFraction(0.88), 3, 4),
    I: band(atFraction(0.975), 3, 3),
    R: band(atFraction(1.06), 3, 3),
    HMG: band(GOAL_TIMES.half / 21.0975, 2, 2),
    MG: band(GOAL_TIMES.marathon / 42.195, 2, 2),
    BY: { fast: 6 * 60 + 30, slow: 7 * 60 },
    ...PLAN_BANDS,
  };
}

export function formatPace(secondsPerKm: number): string {
  const total = Math.round(secondsPerKm);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function formatBand(b: PaceBand): string {
  return `${formatPace(b.fast)}–${formatPace(b.slow)}/km`;
}

export function formatDuration(seconds: number): string {
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = m.toString().padStart(h ? 2 : 1, "0");
  return `${h ? `${h}:` : ""}${mm}:${s.toString().padStart(2, "0")}`;
}

const TOKEN = /\{(E|M|HMP|T|I|R|HMG|MG|BY|P1|P5|P10|PH|PM)\}/g;

/** Replace `{T}`-style tokens with live pace bands for the given VDOT. */
export function renderPaceTokens(text: string, vdot: number): string {
  const bands = paceBands(vdot);
  return text.replace(TOKEN, (_, key: PaceKey) => formatBand(bands[key]));
}
