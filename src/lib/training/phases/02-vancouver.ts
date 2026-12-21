import { buildWeek, type BuiltWeek, type DaySpec, type WeekSpec } from "../build";
import {
  FIN_PULL_A,
  FIN_PUSH_A,
  FIN_PUSH_B,
  FIN_ROW,
  FIN_SHIN,
  MAJOR_A,
  MAJOR_B,
  MAJOR_LIGHT,
  easyRun,
  hyroxSession,
  liftSession,
  longRun,
  mobility,
  raceSession,
  recoveryCardio,
  rest,
  shakeoutRun,
  stabilitySession,
  stridesRun,
  workout,
} from "../library";
import type { Finisher, Session, WeekType } from "../types";

/*
 * BMO Vancouver Marathon plan (Jan 4 → May 2, 2027) with Hyrox on Sat Jan 30.
 *
 * Running comes from Josh's plan spreadsheet ("Josh_Vancouver Marathon Plan.xlsx"):
 * 16 weeks from Jan 11. Each day's km and session match the sheet. Paces use
 * the sheet's fixed zones ({P1} mile · {P5} 5K · {P10} 10K · {PH} half ·
 * {PM} marathon); easy runs use the VDOT easy band and the HR cap.
 *
 * Strength (not in the sheet): two major lifts plus one stability / mobility /
 * core session every week —
 *   Mon  Major lift A (heavy lower + pull). The sheet's "Rest/Lift" day.
 *   Wed  Stability · mobility · core, after the easy run.
 *   Thu  Major lift B (upper-led, light legs), after the quality run.
 * Taper weeks use the light lift; race week keeps only mobility and core.
 *
 * Changes from the sheet:
 *   • Jan 4–10 bridge week added (the sheet starts Jan 11).
 *   • Week 3 is Hyrox race week: Saturday's 24 km long run becomes the race,
 *     Thursday's 6 × 1 km drops to 4 × 1 km and Friday is a 5 km shakeout.
 */

const PHASE = {
  foundation: "foundation",
  speed: "speed",
  tempo: "tempo",
  volume: "volume",
  taper: "taper",
  race: "vancouver",
} as const;

const ICE = " Icy or below −15 °C? Treadmill at 1%, same paces.";

/* -------------------------------------------------------------------------- */
/* Session helpers                                                            */
/* -------------------------------------------------------------------------- */

const liftA = (finisher: Finisher = FIN_SHIN, notes?: string) =>
  liftSession("Major lift A · lower + pull", MAJOR_A, {
    duration: "55 min",
    finisher,
    notes: notes ?? "No running today, so this is the heavy one. Brace hard on the deadlift. Leave 2 reps in reserve on everything.",
  });

const liftB = (finisher: Finisher = FIN_SHIN, notes?: string) =>
  liftSession("Major lift B · upper + posterior chain", MAJOR_B, {
    duration: "45 min",
    finisher,
    notes: notes ?? "After the quality run: refuel first, lift 3+ hours later if you can. Legs stay light because Saturday is the long run.",
  });

const liftLight = (title: string, notes: string) =>
  liftSession(title, MAJOR_LIGHT, { duration: "30 min", finisher: FIN_SHIN, notes });

/** Hyrox station finishers for the January lifts. */
const HYROX_SLED: Finisher = FIN_PULL_A;
const HYROX_SKI: Finisher = FIN_PUSH_A;
const HYROX_WALLBALL: Finisher = FIN_PUSH_B;

/** Jog recoveries cover roughly 1 km per 5:30. */
const JOG_SEC_PER_KM = 330;
const r1 = (x: number) => Math.round(x * 10) / 10;

/** Track reps: "2 km WU · 10 × 400 m @ mile / 90s jog", padded to the sheet's daily km. */
const reps = (km: number, wuKm: number, count: number, repM: number, restSec: number, pace: "P1" | "P5" | "P10" | "PH", notes?: string): Session => {
  const len = repM >= 1000 ? `${repM / 1000} km` : `${repM} m`;
  const rest = restSec >= 120 && restSec % 60 === 0 ? `${restSec / 60} min` : `${restSec}s`;
  const workKm = (count * repM) / 1000 + ((count - 1) * restSec) / JOG_SEC_PER_KM;
  return workout(`${count} × ${len}`, km, `${wuKm} km WU · ${count} × ${len} @ {${pace}} / ${rest} jog · easy to ${km} km`, {
    pace,
    notes: (notes ?? "Even splits. The last rep should match the first — if it's faster, the early ones were too easy; if it's much slower, they were too fast.") + ICE,
    steps: [
      { kind: "warmup", km: wuKm, pace: "E" },
      { kind: "work", km: repM / 1000, pace, repeat: count, recover: { sec: restSec, label: `${rest} jog` } },
      { kind: "cooldown", km: Math.max(0, r1(km - wuKm - workKm)), pace: "E" },
    ],
  });
};

/** Continuous tempo-style block: "2 km WU – 6 km @ HMP – 2 km CD". */
const block = (km: number, wuKm: number, blockKm: number, pace: "PH" | "PM", notes?: string): Session =>
  workout(`${blockKm} km @ ${pace === "PH" ? "half" : "marathon"} pace`, km, `${wuKm} km WU · ${blockKm} km @ {${pace}} · ${km - wuKm - blockKm} km CD`, {
    pace,
    notes: (notes ?? "Settle into the band in the first km and hold it. Practise race fuelling: a gel at the start of the block.") + ICE,
    steps: [
      { kind: "warmup", km: wuKm, pace: "E" },
      { kind: "work", km: blockKm, pace },
      { kind: "cooldown", km: km - wuKm - blockKm, pace: "E" },
    ],
  });

/** Long run with a marathon-pace section (Saturday): `n` × `repKm` at MP, `jogKm` easy between. */
const mpLong = (km: number, wu: number, mp: { n: number; repKm: number; jogKm?: number }, cd: number, notes?: string): Session => {
  const mpText = mp.n === 1 ? `${mp.repKm} km` : `${mp.n} × ${mp.repKm} km (${mp.jogKm} km easy between)`;
  return workout(`Long run · ${km} km with ${mp.n * mp.repKm} km @ MP`, km, `${wu} km easy · ${mpText} @ {PM} · ${cd} km easy`, {
    pace: "PM",
    duration: `${Math.round(km * 4.5)} min`,
    notes:
      notes ??
      "Race rehearsal: race shoes, race breakfast, a gel every 25–30 min from the start of the MP work (60–90 g carbs/hr). Even splits.",
    steps: [
      { kind: "easy", km: wu, pace: "E" },
      mp.n === 1
        ? { kind: "work", km: mp.repKm, pace: "PM" }
        : { kind: "work", km: mp.repKm, pace: "PM", repeat: mp.n, recover: { km: mp.jogKm, label: `${mp.jogKm} km easy` } },
      { kind: "easy", km: cd, pace: "E" },
    ],
  });
};

const easyLong = (km: number, notes?: string) => longRun(km, notes);

const strides = (km: number) => stridesRun(km, 10, "10 × 20s strides in the last 2 km. Relaxed speed, full recovery.");

/* -------------------------------------------------------------------------- */
/* Week builder                                                               */
/* -------------------------------------------------------------------------- */

interface PlanWeek {
  start: string;
  phase: string;
  type: WeekType;
  vdot: number;
  focus: string;
  notes: string;
  /** Mon → Sun. */
  days: [DaySpec, DaySpec, DaySpec, DaySpec, DaySpec, DaySpec, DaySpec];
}

const wk = (w: PlanWeek): BuiltWeek => {
  const spec: WeekSpec = { start: w.start, type: w.type, vdot: w.vdot, focus: w.focus, notes: w.notes, days: w.days };
  return buildWeek(w.phase, spec);
};

const mon = (finisher?: Finisher, notes?: string): DaySpec => ({ focus: "No run · Major lift A", am: liftA(finisher, notes) });
const wed = (km: number, notes?: string): DaySpec => ({ focus: `Easy ${km} km + stability/core`, am: easyRun(km), pm: stabilitySession(notes) });
const fri = (km: number): DaySpec => ({ focus: `Easy ${km} km`, pm: easyRun(km) });
const sun = (km: number): DaySpec => ({ focus: `Easy ${km} km`, am: easyRun(km, "Easy, the day after the long run. Shorten it if the legs are heavy.") });

/* -------------------------------------------------------------------------- */
/* Weeks                                                                      */
/* -------------------------------------------------------------------------- */

export const vancouverWeeks: BuiltWeek[] = [
  /* ---------------------------- Foundation ------------------------------- */
  wk({
    start: "2027-01-04",
    phase: PHASE.foundation,
    type: "base",
    vdot: 56.5,
    focus: "Bridge week · first track session + Hyrox stations · 62 km",
    notes:
      "One week before the spreadsheet plan starts. Introduces the Monday lift / Tuesday track / Thursday quality rhythm, and Thursday doubles as a compromised-running Hyrox session — the race is four weeks out.",
    days: [
      mon(HYROX_SLED, "First heavy session of the block — RPE 7, find your working weights."),
      { focus: "8 × 400 m @ mile pace", pm: reps(10, 2, 8, 400, 90, "P1", "First track session of the block. Smooth, not strained.") },
      wed(8),
      {
        focus: "Compromised running + Major lift B",
        am: hyroxSession(
          "Hyrox · compromised running",
          "50 min",
          [
            { name: "1 km run @ ~4:00/km → SkiErg 500 m", sets: "× 1" },
            { name: "1 km run → Sled push 4 × 12.5 m", sets: "× 1" },
            { name: "1 km run → Burpee broad jump 40 m", sets: "× 1" },
            { name: "1 km run → Wall balls 50", sets: "× 1" },
            { name: "Easy jog", sets: "2 km WU + 2 km CD" },
          ],
          "Run straight out of each station. The job is to hold ~4:00–4:10/km on legs that just worked.",
          8,
        ),
        pm: liftB(HYROX_WALLBALL, "Lighter than usual — this morning already loaded the legs."),
      },
      fri(8),
      { focus: "Long run 18 km", am: easyLong(18) },
      sun(10),
    ],
  }),

  wk({
    start: "2027-01-11",
    phase: PHASE.foundation,
    type: "base",
    vdot: 56.5,
    focus: "Plan W1 · 10 × 400 m + 6 × 1 km · 68 km",
    notes:
      "Week 1 of the 16-week plan. Two quality days (Tuesday mile-pace 400s, Thursday 5K-pace 1 km reps), everything else easy. The lifts carry Hyrox station finishers until race day on the 30th.",
    days: [
      mon(HYROX_SLED),
      { focus: "10 × 400 m @ mile", pm: reps(10, 2, 10, 400, 90, "P1") },
      wed(8),
      { focus: "6 × 1 km @ 5K + Major lift B", am: reps(10, 2, 6, 1000, 120, "P5"), pm: liftB(HYROX_SKI) },
      fri(8),
      { focus: "Long run 20 km", am: easyLong(20) },
      sun(12),
    ],
  }),

  wk({
    start: "2027-01-18",
    phase: PHASE.foundation,
    type: "base",
    vdot: 56.5,
    focus: "Plan W2 · first MP long run (6 km @ MP) · 73 km",
    notes:
      "Same quality days as W1, and the first marathon-pace block inside a long run: 6 km at 3:55–4:00/km after 10 km easy. Last full week before Hyrox — this is the final hard station work.",
    days: [
      mon(HYROX_SLED, "Last heavy lift before Hyrox."),
      { focus: "10 × 400 m @ mile", pm: reps(10, 2, 10, 400, 90, "P1") },
      wed(10),
      { focus: "6 × 1 km @ 5K + Major lift B", am: reps(10, 2, 6, 1000, 120, "P5"), pm: liftB(FIN_ROW) },
      fri(10),
      { focus: "Long run 21 km · 6 km @ MP", am: mpLong(21, 10, { n: 1, repKm: 6 }, 5) },
      sun(12),
    ],
  }),

  /* ------------------------------ Speed ---------------------------------- */
  wk({
    start: "2027-01-25",
    phase: PHASE.speed,
    type: "race",
    vdot: 56.5,
    focus: "Plan W3 · RACE WEEK · Hyrox Pro · Sat Jan 30",
    notes:
      "The sheet's W3 with Hyrox in it: Saturday's 24 km long run becomes the race, Thursday's 1 km reps drop from 6 to 4, Friday is a shakeout and Thursday's lift is skipped. Tuesday's 400s keep the legs sharp. Sunday's easy 12 km is optional — walk it if the race took everything.",
    days: [
      {
        focus: "No run · light lift + activation",
        am: liftLight("Light lift + station touch", "Half the usual sets, RPE 6. Finish with 2 × 20 m light sled push to stay in the pattern."),
      },
      { focus: "12 × 400 m @ mile", pm: reps(12, 2, 12, 400, 75, "P1", "Sharp, not draining. Stop at 10 if the legs feel flat — Saturday matters more.") },
      wed(10, "Light: mobility and trunk only, no Copenhagen planks this week."),
      { focus: "4 × 1 km @ 5K (cut from 6)", pm: reps(8, 2, 4, 1000, 90, "P5", "Trimmed for Saturday. Crisp and done.") },
      { focus: "Shakeout · lay out race kit", pm: shakeoutRun(5, "20–25 min easy + 4 strides. Carb up a little tonight.") },
      {
        focus: "RACE · Hyrox Pro · sub-60",
        am: raceSession(
          "RACE · Hyrox Pro · Sub-60:00",
          8,
          "Runs 1–3 at 4:05, not faster — you'll be grateful at the lunges. SkiErg: efficient, don't blow up. Sled: lean in, grind. Burpees: rhythm. Row: lats. Carry: tall. Lunges: brace. Wall balls: sets of 15–20, short breaks. Last km is everything you have.",
        ),
        pm: recoveryCardio(15, "Easy walk or spin. Protein + carbs within the hour."),
      },
      sun(12),
    ],
  }),

  wk({
    start: "2027-02-01",
    phase: PHASE.speed,
    type: "vo2",
    vdot: 57,
    focus: "Plan W4 · 12 × 400 m + 8 × 1 km + 2 × 5 km @ MP · 83 km",
    notes:
      "Back to the plan after Hyrox, and a big jump in volume (+35 km on race week). If Monday's legs are still smashed from the race, swap Tuesday and Wednesday. Saturday's 2 × 5 km at MP is the first real marathon session. Lifts lose the Hyrox finishers from here — shin insurance instead.",
    days: [
      mon(FIN_SHIN, "First lift after Hyrox — RPE 6–7. Back to full loads next week."),
      { focus: "12 × 400 m @ mile", pm: reps(12, 2, 12, 400, 60, "P1") },
      wed(10),
      { focus: "8 × 1 km @ 5K + Major lift B", am: reps(12, 2, 8, 1000, 90, "P5"), pm: liftB() },
      fri(10),
      { focus: "Long run 24 km · 2 × 5 km @ MP", am: mpLong(24, 5, { n: 2, repKm: 5, jogKm: 2 }, 7) },
      sun(15),
    ],
  }),

  wk({
    start: "2027-02-08",
    phase: PHASE.speed,
    type: "vo2",
    vdot: 57,
    focus: "Plan W5 · 4 × 2 km + 6 km @ half pace · 86 km",
    notes:
      "Rep length goes up: 2 km reps at 10K pace on Tuesday, a continuous 6 km at half pace on Thursday. Saturday's 26 km is fully easy. Fuel it like a race.",
    days: [
      mon(),
      { focus: "4 × 2 km @ 10K", pm: reps(15, 2, 4, 2000, 90, "P10") },
      wed(10),
      { focus: "6 km @ half pace + Major lift B", am: block(10, 2, 6, "PH"), pm: liftB() },
      fri(10),
      { focus: "Long run 26 km", am: easyLong(26) },
      sun(15),
    ],
  }),

  /* ------------------------------ Tempo ---------------------------------- */
  wk({
    start: "2027-02-15",
    phase: PHASE.tempo,
    type: "threshold",
    vdot: 57,
    focus: "Plan W6 · 4 × 2 km + 2 × 4 km + 10 km @ MP · 91 km",
    notes:
      "Tempo block, week 1. Thursday's 2 × 4 km at half pace is the longest threshold-ish work yet. Saturday puts 10 km at MP inside a 26 km run.",
    days: [
      mon(),
      { focus: "4 × 2 km @ 10K", pm: reps(15, 2, 4, 2000, 90, "P10") },
      wed(10),
      {
        focus: "2 × 4 km @ half pace + Major lift B",
        am: reps(15, 2, 2, 4000, 120, "PH", "Long tempo reps. Hold the band; don't race the second one."),
        pm: liftB(),
      },
      fri(10),
      { focus: "Long run 26 km · 10 km @ MP", am: mpLong(26, 10, { n: 1, repKm: 10 }, 6) },
      sun(15),
    ],
  }),

  wk({
    start: "2027-02-22",
    phase: PHASE.tempo,
    type: "threshold",
    vdot: 57,
    focus: "Plan W7 · 4 × 2 km + 8 km @ MP + 28 km long · 97 km",
    notes:
      "Biggest week so far. Thursday is 8 km at MP as a standalone session; Saturday is a 28 km easy long run. If Lift B and the MP run leave the legs heavy for Saturday, drop the step-ups.",
    days: [
      mon(),
      { focus: "4 × 2 km @ 10K", pm: reps(15, 2, 4, 2000, 90, "P10") },
      wed(12),
      { focus: "8 km @ MP + Major lift B", am: block(15, 5, 8, "PM"), pm: liftB() },
      fri(12),
      { focus: "Long run 28 km", am: easyLong(28) },
      sun(15),
    ],
  }),

  wk({
    start: "2027-03-01",
    phase: PHASE.tempo,
    type: "race-sim",
    vdot: 57,
    focus: "Plan W8 · half-marathon simulation · 81 km",
    notes:
      "Cutback week ending in a half-marathon simulation on Saturday, run at half pace (3:40–3:45/km, ~1:18). Thursday is easy with strides. Treat Saturday as a race: taper the lift, race breakfast, race shoes. The result is the best fitness check before Vancouver.",
    days: [
      mon(FIN_SHIN, "Normal session, but stop at RPE 7."),
      { focus: "4 × 2 km @ 10K", pm: reps(15, 2, 4, 2000, 90, "P10") },
      wed(10),
      { focus: "Easy + 10 × 20s strides · light lift", am: strides(10), pm: liftLight("Light lift B", "Half the sets — Saturday is the half sim.") },
      fri(10),
      {
        focus: "HALF-MARATHON SIMULATION",
        am: workout("Half-marathon simulation · 21.1 km", 21.1, "Run 21.1 km @ {PH} (warm up 2 km easy beforehand, not counted)", {
          pace: "PH",
          zone: "HR 165–174 late",
          duration: "80 min",
          steps: [{ kind: "work", km: 21.1, pace: "PH" }],
          notes:
            "A solo time trial. Flat route or treadmill at 1%. First 3 km at the slow end of the band, then settle. Gel at 35 min. Send the result to Claude so the paces and goal can be checked." + ICE,
        }),
      },
      sun(15),
    ],
  }),

  /* ------------------------------ Volume --------------------------------- */
  wk({
    start: "2027-03-08",
    phase: PHASE.volume,
    type: "threshold",
    vdot: 57.5,
    focus: "Plan W9 · 4 × 2 km + 8 km @ MP + 30 km long · 99 km",
    notes:
      "Volume block begins. Same quality as W7, long run to 30 km. Nearly 100 km — sleep and carbs are part of the training now.",
    days: [
      mon(),
      { focus: "4 × 2 km @ 10K", pm: reps(15, 2, 4, 2000, 90, "P10") },
      wed(12),
      { focus: "8 km @ MP + Major lift B", am: block(15, 5, 8, "PM"), pm: liftB() },
      fri(12),
      { focus: "Long run 30 km", am: easyLong(30, "Z2 throughout. 60–90 g carbs/hr from 30 min. This is fuel practice as much as running.") },
      sun(15),
    ],
  }),

  wk({
    start: "2027-03-15",
    phase: PHASE.volume,
    type: "race-sim",
    vdot: 57.5,
    focus: "Plan W10 · 5 × 2 km + 13 km steady + 3 × 6 km @ MP · 102 km",
    notes:
      "Three quality days in effect: Tuesday 5 × 2 km, Thursday 13 km steady at ~4:20/km, Saturday 3 × 6 km at MP inside 30 km. Keep Wednesday and Friday truly easy.",
    days: [
      mon(),
      { focus: "5 × 2 km @ 10K", pm: reps(18, 2, 5, 2000, 90, "P10") },
      wed(12),
      {
        focus: "13 km steady + Major lift B",
        am: workout("13 km steady (~4:20/km)", 15, "1 km WU · 13 km steady @ ~4:20/km · 1 km CD", {
          zone: "HR 151–162",
          notes: "Steady, not tempo: between easy and marathon pace. Conversation in short sentences." + ICE,
          steps: [
            { kind: "warmup", km: 1, pace: "E" },
            { kind: "steady", km: 13, target: "~4:20/km" },
            { kind: "cooldown", km: 1, pace: "E" },
          ],
        }),
        pm: liftB(FIN_SHIN, "Skip the step-ups this week — Saturday is a big MP session."),
      },
      fri(12),
      { focus: "Long run 30 km · 3 × 6 km @ MP", am: mpLong(30, 5, { n: 3, repKm: 6, jogKm: 1 }, 5, "18 km at MP. The marathon in miniature — race kit and race fuelling. If MP slips more than 5 s/km in the third rep, run it at 4:10 and finish.") },
      sun(15),
    ],
  }),

  wk({
    start: "2027-03-22",
    phase: PHASE.volume,
    type: "threshold",
    vdot: 57.5,
    focus: "Plan W11 · 8 km @ MP + 5 × 2 km + 32 km long · 104 km",
    notes:
      "Quality days swap: MP block on Tuesday, 5 × 2 km on Thursday. Long run 32 km easy.",
    days: [
      mon(),
      { focus: "8 km @ MP", pm: block(15, 5, 8, "PM") },
      wed(12),
      { focus: "5 × 2 km @ 10K + Major lift B", am: reps(18, 2, 5, 2000, 90, "P10"), pm: liftB() },
      fri(12),
      { focus: "Long run 32 km", am: easyLong(32, "Longest easy run yet. Fuel 60–90 g/hr; carry fluids.") },
      sun(15),
    ],
  }),

  wk({
    start: "2027-03-29",
    phase: PHASE.volume,
    type: "threshold",
    vdot: 57.5,
    focus: "Plan W12 · 5 × 2 km + 10 km @ MP + 34 km long · 109 km",
    notes:
      "Second-biggest week of the plan. Thursday's 10 km at MP and Saturday's 34 km are two days apart — easy Friday is essential. Lift B goes upper-body only this week.",
    days: [
      mon(),
      { focus: "5 × 2 km @ 10K", pm: reps(18, 2, 5, 2000, 90, "P10") },
      wed(12),
      { focus: "10 km @ MP + Major lift B (upper only)", am: block(18, 5, 10, "PM"), pm: liftB(FIN_SHIN, "Upper body only: skip hip thrusts and step-ups this week.") },
      fri(12),
      { focus: "Long run 34 km", am: easyLong(34, "Z2. Fuel 60–90 g/hr from 30 min. Take it on rolling terrain if you can — Vancouver isn't flat.") },
      sun(15),
    ],
  }),

  wk({
    start: "2027-04-05",
    phase: PHASE.volume,
    type: "race-sim",
    vdot: 57.5,
    focus: "PEAK · Plan W13 · 36 km with 24 km @ MP · 111 km",
    notes:
      "Peak week and the session of the cycle: 24 km at marathon pace inside a 36 km run on Saturday. Thursday is easy with strides; Lift B is light. Nail Saturday and the goal is real. Every week after this gets easier.",
    days: [
      mon(FIN_SHIN, "Last heavy lift of the block. RPE 7."),
      { focus: "5 × 2 km @ 10K", pm: reps(18, 2, 5, 2000, 90, "P10") },
      wed(12),
      { focus: "Easy + 10 × 20s strides · light lift", am: strides(18), pm: liftLight("Light lift B", "Upper body, 2 sets. Saturday is the key session.") },
      fri(12),
      {
        focus: "KEY · 36 km with 24 km @ MP",
        am: mpLong(36, 6, { n: 1, repKm: 24 }, 6, "The dress rehearsal. Race kit, race breakfast, gel every 25 min from km 6. Even splits through the MP block. If MP slips more than 5 s/km after 15 km, ease to 4:10 and finish — the volume still counts."),
      },
      sun(15),
    ],
  }),

  /* ------------------------------ Taper ---------------------------------- */
  wk({
    start: "2027-04-12",
    phase: PHASE.taper,
    type: "taper",
    vdot: 57.5,
    focus: "Taper · Plan W14 · 12 × 400 m + 8 × 1 km · 95 km",
    notes:
      "Volume down ~15%, intensity stays. Back to the speed sessions from February so the legs stay sharp. Lifts go light from here.",
    days: [
      { focus: "No run · light lift A", am: liftLight("Light lift A", "Same patterns, half the sets, RPE 6.") },
      { focus: "12 × 400 m @ mile", pm: reps(15, 5, 12, 400, 60, "P1") },
      wed(10),
      { focus: "8 × 1 km @ 5K", am: reps(15, 4, 8, 1000, 90, "P5") },
      fri(10),
      { focus: "Long run 30 km", am: easyLong(30) },
      sun(15),
    ],
  }),

  wk({
    start: "2027-04-19",
    phase: PHASE.taper,
    type: "taper",
    vdot: 57.5,
    focus: "Taper · Plan W15 · last MP rehearsal · 73 km",
    notes:
      "Same shape as W2. Saturday's 6 km at MP is the last rehearsal: controlled, finishing wanting more. Last light lift on Monday.",
    days: [
      { focus: "No run · light lift", am: liftLight("Light lift (last before the race)", "2 sets each, RPE 6. Nothing new.") },
      { focus: "10 × 400 m @ mile", pm: reps(10, 2, 10, 400, 90, "P1") },
      wed(10, "Mobility and trunk only, nothing that makes you sore."),
      { focus: "6 × 1 km @ 5K", am: reps(10, 2, 6, 1000, 120, "P5") },
      fri(10),
      { focus: "Long run 21 km · 6 km @ MP", am: mpLong(21, 10, { n: 1, repKm: 6 }, 5, "Last rehearsal. Controlled; finish wanting more.") },
      sun(12),
    ],
  }),

  /* ------------------------------ Race ----------------------------------- */
  wk({
    start: "2027-04-26",
    phase: PHASE.race,
    type: "race",
    vdot: 57.5,
    focus: "RACE WEEK · BMO Vancouver Marathon · Sun May 2",
    notes:
      "Freshen up. Tuesday's 8 × 400 m is the last workout. No lifting this week; Wednesday is mobility only. Carb load Thursday–Saturday (8–10 g/kg/day). Vancouver has real hills: run them by effort, not pace.",
    days: [
      { focus: "Rest", pm: rest("Rest", "Off your feet. Start thinking about race logistics.") },
      { focus: "8 × 400 m", pm: reps(10, 2, 8, 400, 90, "P1", "Last workout. Smooth and quick, not hard.") },
      { focus: "Easy 5 km + mobility", am: easyRun(5), pm: mobility(20, "Hips, ankles, T-spine. No loading.") },
      { focus: "Easy + 10 × 20s strides", pm: strides(10) },
      { focus: "Travel · rest", pm: rest("Travel / rest", "Carb load continues. Expo: get in and out, stay off your feet.") },
      { focus: "Shakeout with strides", am: shakeoutRun(5, "20–25 min + 4 strides. Lay out everything tonight.") },
      {
        focus: "RACE · Vancouver Marathon",
        am: raceSession(
          "RACE · BMO Vancouver Marathon · sub-2:50",
          42.2,
          "Plan MP 3:55–4:00/km (~2:47). Km 1–5 at 4:00–4:03 (crowds and hills — bank nothing). Settle into the band by km 8. Climbs by effort, descents relaxed. Gel every 25 min, water every station. Km 30–35 hold form; from 35, race. Sub-2:50 is the floor — never chase lost seconds.",
          "PM",
        ),
      },
    ],
  }),
];
