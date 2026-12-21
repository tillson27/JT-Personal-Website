export type SessionKind =
  | "lift"
  | "run"
  | "erg"
  | "hyrox"
  | "recovery"
  | "rest"
  | "swim"
  | "bike"
  | "brick"
  | "trail"
  | "race";

/**
 * Pace keys resolve to live min/km bands from the week's VDOT (see paces.ts).
 * HMG / MG are fixed goal paces; BY is backyard pace. P1–PM are the fixed
 * mile / 5K / 10K / half / marathon zones from the Vancouver plan spreadsheet.
 * Any session string may also contain `{KEY}` tokens, rendered the same way.
 */
export type PaceKey = "E" | "M" | "HMP" | "T" | "I" | "R" | "HMG" | "MG" | "BY" | "P1" | "P5" | "P10" | "PH" | "PM";

export interface Exercise {
  name: string;
  sets: string;
  notes?: string;
}

export interface Finisher {
  label: string;
  exercises: Exercise[];
  notes?: string;
}

/**
 * One block of a structured run, for the Today card's workout bar and step
 * list. A step with `repeat` is a rep group: `repeat` × (work + recover).
 */
export interface Step {
  kind: "warmup" | "work" | "cooldown" | "easy" | "strides" | "steady";
  /** Distance of one rep (or of the whole step), km. */
  km?: number;
  /** Duration of one rep when it's timed (strides), seconds. */
  sec?: number;
  pace?: PaceKey;
  /** Free-text target when there's no pace key (e.g. "~4:20/km"). */
  target?: string;
  repeat?: number;
  recover?: { sec?: number; km?: number; label: string };
}

export interface Session {
  kind: SessionKind;
  title: string;
  duration?: string;
  distance?: string;
  /** Running km this session contributes to the weekly total. */
  km?: number;
  zone?: string;
  pace?: PaceKey;
  rpe?: string;
  intervals?: string;
  /** Structured version of the session for the Today card. Optional. */
  steps?: Step[];
  exercises?: Exercise[];
  finisher?: Finisher;
  notes?: string;
}

export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export interface Day {
  day: Weekday;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  focus: string;
  am?: Session;
  pm?: Session;
}

export type WeekType =
  | "base"
  | "threshold"
  | "vo2"
  | "race-sim"
  | "deload"
  | "taper"
  | "race"
  | "recovery"
  | "tri"
  | "ultra";

export interface Week {
  /** Season-wide week number (1-based). */
  number: number;
  phaseId: string;
  /** ISO date of the Monday. */
  startDate: string;
  /** ISO date of the Sunday. */
  endDate: string;
  type: WeekType;
  /** Planned VDOT the paces for this week are drawn from. */
  vdot: number;
  /** Planned running km, excluding race-day km. */
  plannedKm: number;
  /** Race-day running km in this week (0 if none). */
  raceKm: number;
  focus: string;
  notes: string;
  provisional?: boolean;
  days: Day[];
}

export interface Phase {
  id: string;
  name: string;
  short: string;
  start: string;
  end: string;
  summary: string;
  done?: boolean;
}

export interface Race {
  id: string;
  name: string;
  date: string;
  location: string;
  distance: string;
  goal: string;
  priority: "A+" | "A" | "A-" | "B+" | "B" | "C";
  provisional?: boolean;
  notes?: string;
}
