import type { Exercise, Finisher, Session, Step } from "./types";
import { Z2_CAP } from "./paces";

/*
 * Workout library. Run sessions carry a numeric `km` (for weekly totals) and a
 * `pace` key or `{KEY}` tokens — the UI resolves those into live min/km bands
 * from the week's VDOT, so no pace is hard-coded here.
 */

/* -------------------------------------------------------------------------- */
/* Core / accessory blocks                                                    */
/* -------------------------------------------------------------------------- */

export const CORE_A: Exercise[] = [
  { name: "Hollow hold", sets: "3 × 30s" },
  { name: "Pallof press", sets: "3 × 10 / side" },
];

export const CORE_B: Exercise[] = [
  { name: "Dead bug", sets: "3 × 10 / side" },
  { name: "Side plank", sets: "3 × 30s / side" },
];

export const CORE_C: Exercise[] = [
  { name: "Bird dog", sets: "3 × 8 / side" },
  { name: "Weighted plank", sets: "3 × 45s" },
];

export const CORE_D: Exercise[] = [
  { name: "Hanging knee raise", sets: "3 × 10" },
  { name: "Cable woodchop", sets: "3 × 10 / side" },
];

export const CORE_E: Exercise[] = [
  { name: "Ab wheel rollout", sets: "3 × 8", notes: "Slow eccentric — protect low back" },
  { name: "L-sit hold (bar or parallettes)", sets: "3 × 20s" },
];

/* -------------------------------------------------------------------------- */
/* Hyrox finishers                                                            */
/* -------------------------------------------------------------------------- */

export const FIN_PUSH_A: Finisher = {
  label: "SkiErg engine",
  exercises: [{ name: "SkiErg", sets: "3 × 400m @ RPE 8", notes: "60s rest. Race the last one." }],
  notes: "Station #1 on already-taxed shoulders and lats — highest-transfer finisher for pressing days.",
};

export const FIN_PUSH_B: Finisher = {
  label: "Wall ball ladder",
  exercises: [{ name: "Wall balls (9kg)", sets: "3 × 20", notes: "60s rest. Full ROM every rep." }],
  notes: "Squat-throw rhythm for station #8 — most people leak 30–60s here on race day.",
};

export const FIN_PULL_A: Finisher = {
  label: "Sled push burst",
  exercises: [{ name: "Sled push", sets: "4 × 20m (moderate-heavy)", notes: "Walk-back rest (~60s)." }],
  notes: "Total-body power on a taxed posterior chain — direct carryover to station #2.",
};

export const FIN_PULL_B: Finisher = {
  label: "Farmer carry + row",
  exercises: [
    { name: "Farmer carry (2 × 24kg)", sets: "3 × 40m", notes: "45s rest. Tall posture." },
    { name: "Row", sets: "1 × 500m easy", notes: "Cool-down — station #5 pattern." },
  ],
  notes: "Grip + posture endurance for late-race farmer carry when your hands are gone.",
};

export const FIN_LEGS: Finisher = {
  label: "Sandbag lunges",
  exercises: [{ name: "Sandbag lunge (20kg)", sets: "3 × 20m", notes: "Brace hard every step. 60s rest." }],
  notes: "Station #7 in a controlled setting — most brutal transfer after front squats.",
};

export const FIN_ROW: Finisher = {
  label: "Hyrox row",
  exercises: [
    { name: "Row (erg)", sets: "3 × 500m @ race pace", notes: "90s rest. Target sub-2:00 /500m — settle in, don't sprint." },
  ],
  notes: "Three 500m splits on already-taxed arms trains the exact 1000m station demand. Pull with lats, not arms.",
};

export const FIN_DELOAD: Finisher = {
  label: "Light SkiErg",
  exercises: [{ name: "SkiErg", sets: "2 × 300m @ RPE 6", notes: "Movement quality only." }],
  notes: "Keep the pattern alive without loading the week.",
};

export const FIN_SHIN: Finisher = {
  label: "Lower-leg insurance",
  exercises: [
    { name: "Tibialis raise", sets: "2 × 20" },
    { name: "Bent-knee calf raise (soleus)", sets: "2 × 15 / leg", notes: "Slow 3s lowering." },
  ],
  notes: "Shin history: this is non-negotiable as mileage climbs. 6 minutes.",
};

/* -------------------------------------------------------------------------- */
/* Lift blocks                                                                */
/* -------------------------------------------------------------------------- */

export const PUSH_A: Exercise[] = [
  { name: "Bench press", sets: "4 × 6 @ RPE 7" },
  { name: "Overhead press", sets: "3 × 8" },
  { name: "Incline DB press", sets: "3 × 10" },
  { name: "Lateral raise", sets: "3 × 12" },
  { name: "Tricep pressdown", sets: "3 × 12" },
  ...CORE_A,
];

export const PUSH_B: Exercise[] = [
  { name: "Landmine press", sets: "3 × 10 / side", notes: "Shoulder-friendly, sport-carryover" },
  { name: "Weighted dip (or DB bench)", sets: "3 × 8" },
  { name: "Cable fly", sets: "3 × 12" },
  { name: "DB skullcrusher", sets: "3 × 10" },
  { name: "Rear delt fly", sets: "3 × 15" },
  ...CORE_D,
];

export const PULL_A: Exercise[] = [
  { name: "Trap bar RDL", sets: "4 × 6 @ RPE 7", notes: "Trap bar > barbell for your back." },
  { name: "Weighted pull-up", sets: "4 × 6" },
  { name: "Chest-supported row", sets: "3 × 10" },
  { name: "Face pull", sets: "3 × 15" },
  { name: "Barbell curl", sets: "3 × 10" },
  ...CORE_C,
];

export const PULL_B: Exercise[] = [
  { name: "1-arm DB row", sets: "3 × 10 / side" },
  { name: "Lat pulldown", sets: "3 × 12" },
  { name: "Cable row (neutral grip)", sets: "3 × 10" },
  { name: "Hammer curl", sets: "3 × 10" },
  { name: "Rear delt cable", sets: "3 × 15" },
  ...CORE_E,
];

export const LEGS: Exercise[] = [
  { name: "Front squat", sets: "4 × 5 @ RPE 7", notes: "Front > back squat given lower-back caution" },
  { name: "Bulgarian split squat", sets: "3 × 8 / leg" },
  { name: "Nordic curl (or seated leg curl)", sets: "3 × 8" },
  { name: "Standing calf raise", sets: "3 × 15" },
  { name: "Tibialis raise", sets: "2 × 20", notes: "Daily insurance for the shins" },
  ...CORE_B,
];

export const DELOAD_PUSH: Exercise[] = [
  { name: "Bench press", sets: "3 × 5 @ RPE 6", notes: "Leave 4 in the tank" },
  { name: "DB shoulder press", sets: "3 × 8" },
  { name: "Cable fly", sets: "2 × 12" },
  { name: "Tricep pressdown", sets: "2 × 12" },
  ...CORE_A,
];

export const DELOAD_PULL: Exercise[] = [
  { name: "Trap bar RDL", sets: "3 × 5 @ RPE 6" },
  { name: "Pull-up (bodyweight)", sets: "3 × 6" },
  { name: "Chest-supported row", sets: "2 × 10" },
  { name: "Face pull", sets: "2 × 15" },
  ...CORE_C,
];

export const DELOAD_LEGS: Exercise[] = [
  { name: "Front squat", sets: "3 × 5 @ RPE 6" },
  { name: "Reverse lunge", sets: "2 × 8 / leg" },
  { name: "Leg curl", sets: "2 × 10" },
  { name: "Tibialis raise", sets: "2 × 20" },
  ...CORE_B,
];

/** Run-phase legs: heavy-ish, low volume, single-leg + lower-leg robustness. */
export const LEGS_RUN: Exercise[] = [
  { name: "Trap bar deadlift", sets: "3 × 5 @ RPE 7", notes: "Strength without soreness — stop 2–3 reps shy." },
  { name: "Bulgarian split squat", sets: "3 × 6 / leg" },
  { name: "Single-leg RDL", sets: "2 × 8 / leg" },
  { name: "Bent-knee calf raise (soleus)", sets: "3 × 12 / leg", notes: "Loaded. Soleus takes ~6× bodyweight per stride." },
  { name: "Tibialis raise", sets: "2 × 20" },
  { name: "Copenhagen plank", sets: "2 × 20s / side" },
];

/** Upper body for run phases — 40 min, keeps the Hyrox-built strength. */
export const UPPER_PULL_RUN: Exercise[] = [
  { name: "Weighted pull-up", sets: "4 × 5" },
  { name: "Chest-supported row", sets: "3 × 8" },
  { name: "Face pull", sets: "3 × 15" },
  { name: "Hammer curl", sets: "2 × 10" },
  ...CORE_C,
];

export const UPPER_PUSH_RUN: Exercise[] = [
  { name: "Bench press", sets: "4 × 5 @ RPE 7" },
  { name: "Overhead press", sets: "3 × 6" },
  { name: "Lateral raise", sets: "3 × 12" },
  { name: "Tricep pressdown", sets: "2 × 12" },
  ...CORE_A,
];

/** Marathon-peak / tri maintenance: one full-body session a week. */
export const FULL_BODY_MAINT: Exercise[] = [
  { name: "Trap bar deadlift", sets: "3 × 4 @ RPE 7" },
  { name: "Pull-up", sets: "3 × 6" },
  { name: "DB bench press", sets: "3 × 8" },
  { name: "Step-up (knee height)", sets: "2 × 8 / leg" },
  { name: "Bent-knee calf raise", sets: "3 × 12 / leg" },
  { name: "Tibialis raise", sets: "2 × 20" },
  ...CORE_B,
];

/*
 * Vancouver block (Jan → May 2027): two major lifts + one stability day a week.
 * Lift A sits on Monday (the plan's no-run day) and carries the heavy lower-body
 * work. Lift B follows Thursday's quality run — upper-body led, light on the
 * legs so Saturday's long run isn't compromised.
 */

/** Major lift A — heavy lower + pull. Monday, no running. */
export const MAJOR_A: Exercise[] = [
  { name: "Trap bar deadlift", sets: "4 × 4 @ RPE 7–8", notes: "Trap bar > barbell for your back. Stop with 2 reps in reserve." },
  { name: "Front squat", sets: "3 × 5 @ RPE 7" },
  { name: "Weighted pull-up", sets: "4 × 5" },
  { name: "Single-leg RDL (DB)", sets: "3 × 6 / leg" },
  { name: "Bent-knee calf raise (soleus)", sets: "3 × 12 / leg", notes: "Loaded, 3s lowering." },
  { name: "Tibialis raise", sets: "2 × 20" },
];

/** Major lift B — upper push + posterior chain, low leg fatigue. After Thursday's quality run. */
export const MAJOR_B: Exercise[] = [
  { name: "Bench press", sets: "4 × 5 @ RPE 7" },
  { name: "Chest-supported row", sets: "3 × 8" },
  { name: "Overhead press (or landmine press)", sets: "3 × 6" },
  { name: "Hip thrust", sets: "3 × 8", notes: "Glute strength without the soreness of squats." },
  { name: "Step-up (knee height)", sets: "2 × 8 / leg", notes: "Light. Skip in peak weeks if Saturday is a key long run." },
  { name: "Face pull", sets: "2 × 15" },
];

/** Taper / race-adjacent version of either lift: same patterns, half the stress. */
export const MAJOR_LIGHT: Exercise[] = [
  { name: "Trap bar deadlift", sets: "2 × 4 @ RPE 6" },
  { name: "Pull-up", sets: "2 × 6" },
  { name: "DB bench press", sets: "2 × 8" },
  { name: "Bent-knee calf raise", sets: "2 × 12 / leg" },
  { name: "Tibialis raise", sets: "2 × 20" },
];

/** Stability / mobility / core day — the third session of the week. */
export const STABILITY_CORE: Exercise[] = [
  { name: "Hip airplane", sets: "2 × 5 / side", notes: "Slow. Balance and hip control for single-leg stance." },
  { name: "Banded lateral walk + monster walk", sets: "2 × 15 m each way" },
  { name: "Copenhagen plank", sets: "3 × 20s / side" },
  { name: "Single-leg balance on foam (eyes closed last 10s)", sets: "2 × 30s / leg" },
  { name: "Dead bug", sets: "3 × 10 / side" },
  { name: "Side plank with top-leg raise", sets: "3 × 30s / side" },
  { name: "Pallof press", sets: "3 × 10 / side" },
  { name: "Bird dog", sets: "2 × 8 / side" },
  { name: "Mobility flow: 90/90 hips · couch stretch · T-spine openers · ankle rocks", sets: "10 min" },
];

/** Ultra block: eccentric quad strength for descents + hiking power. */
export const LEGS_TRAIL: Exercise[] = [
  { name: "Trap bar deadlift", sets: "3 × 5 @ RPE 7" },
  { name: "Slow eccentric step-down", sets: "3 × 8 / leg", notes: "4s lowering off a 30–40cm box — this is the descent armour." },
  { name: "Weighted step-up (high box)", sets: "3 × 10 / leg", notes: "Power-hike pattern." },
  { name: "Walking lunge (loaded)", sets: "2 × 20m" },
  { name: "Bent-knee calf raise", sets: "3 × 15 / leg" },
  { name: "Tibialis raise", sets: "2 × 20" },
  ...CORE_D,
];

export const HYROX_STATIONS: Exercise[] = [
  { name: "SkiErg", sets: "3 × 500m", notes: "Race pace" },
  { name: "Sled push", sets: "4 × 25m", notes: "Race load" },
  { name: "Sled pull (rope or harness)", sets: "4 × 25m" },
  { name: "Burpee broad jump", sets: "2 × 20m" },
  { name: "Row (erg)", sets: "2 × 500m @ race pace" },
  { name: "Farmer carry (2 × 24kg)", sets: "4 × 50m" },
  { name: "Sandbag lunges (20kg)", sets: "3 × 20m", notes: "Brace hard on every step" },
  { name: "Wall balls (9kg)", sets: "3 × 30" },
];

export const HYROX_FULL_SIM: Exercise[] = [
  { name: "1 km run", sets: "@ race pace" },
  { name: "SkiErg", sets: "1000 m" },
  { name: "1 km run", sets: "@ race pace" },
  { name: "Sled push", sets: "50 m (race load)" },
  { name: "1 km run", sets: "@ race pace" },
  { name: "Sled pull", sets: "50 m (race load)" },
  { name: "1 km run", sets: "@ race pace" },
  { name: "Burpee broad jump", sets: "80 m" },
  { name: "1 km run", sets: "@ race pace" },
  { name: "Row", sets: "1000 m" },
  { name: "1 km run", sets: "@ race pace" },
  { name: "Farmer carry", sets: "200 m (2 × 24kg)" },
  { name: "1 km run", sets: "@ race pace" },
  { name: "Sandbag lunges", sets: "100 m (20kg)" },
  { name: "1 km run", sets: "@ race pace" },
  { name: "Wall balls", sets: "100 reps (9kg)" },
];

/* -------------------------------------------------------------------------- */
/* Generic session helpers                                                    */
/* -------------------------------------------------------------------------- */

const mins = (km: number, perKm = 5.4) => `${Math.round(km * perKm)} min`;

const easySteps = (km: number): Step[] => [{ kind: "easy", km, pace: "E" }];

export const liftSession = (
  title: string,
  exercises: Exercise[],
  opts?: { duration?: string; finisher?: Finisher; notes?: string },
): Session => ({
  kind: "lift",
  title,
  duration: opts?.duration ?? "60 min",
  exercises,
  finisher: opts?.finisher,
  notes: opts?.notes,
});

export const hyroxSession = (title: string, duration: string, exercises: Exercise[], notes?: string, km?: number): Session => ({
  kind: "hyrox",
  title,
  duration,
  exercises,
  notes,
  km,
});

export const recoveryCardio = (minutes: number, notes?: string): Session => ({
  kind: "recovery",
  title: "Recovery cardio",
  duration: `${minutes} min`,
  zone: "Z1 (very easy)",
  notes: notes ?? "Bike, SkiErg, swim or walk. Restorative — not depleting. Add 10 min mobility after.",
});

export const mobility = (minutes = 30, notes?: string): Session => ({
  kind: "recovery",
  title: "Mobility",
  duration: `${minutes} min`,
  notes: notes ?? "Full-body flow. Extra calf / soleus / tib and hip-flexor work. No loading.",
});

export const rest = (title = "Full rest", notes?: string): Session => ({
  kind: "rest",
  title,
  notes: notes ?? "Off your feet. Eat, hydrate, sleep 8+ hrs.",
});

/* -------------------------------------------------------------------------- */
/* Run sessions                                                               */
/* -------------------------------------------------------------------------- */

export const easyRun = (km: number, notes?: string): Session => ({
  kind: "run",
  title: "Easy Z2 run",
  distance: `${km} km`,
  km,
  steps: easySteps(km),
  pace: "E",
  zone: Z2_CAP,
  duration: mins(km),
  notes: notes ?? "Conversational. Cap HR at 150 — if pace and HR disagree, obey HR. This is where the base is absorbed.",
});

export const stridesRun = (km: number, strides = 6, notes?: string): Session => ({
  kind: "run",
  title: `Easy Z2 + ${strides} strides`,
  distance: `${km} km`,
  km,
  steps: [
    { kind: "easy", km: km - 1, pace: "E" },
    { kind: "strides", sec: 20, repeat: strides, pace: "R", recover: { sec: 60, label: "walk back" } },
  ],
  pace: "E",
  zone: Z2_CAP,
  duration: mins(km),
  intervals: `${km - 1} km easy · ${strides} × 20s strides building to ~{R} / full walk-back recovery`,
  notes: notes ?? "Strides are relaxed speed, not sprints. Tall, quick feet. Keeps leg speed alive at zero aerobic cost.",
});

export const shakeoutRun = (km: number, notes?: string): Session => ({
  kind: "run",
  title: "Shakeout",
  distance: `${km} km`,
  km,
  steps: easySteps(km),
  pace: "E",
  zone: "HR < 140",
  duration: mins(km, 5.7),
  notes: notes ?? "Loose and easy. Blood flow, not fitness. Stop early if anything feels off.",
});

export const recoveryRun = (km: number, notes?: string): Session => ({
  kind: "run",
  title: "Recovery run",
  distance: `${km} km`,
  km,
  steps: easySteps(km),
  pace: "E",
  zone: "HR < 140",
  duration: mins(km, 5.8),
  notes: notes ?? "Slower than easy. If it feels like a workout, walk-jog it. Soft surface if you have one.",
});

export const longRun = (km: number, notes?: string, title?: string): Session => ({
  kind: "run",
  title: title ?? `Long run · ${km} km`,
  distance: `${km} km`,
  km,
  steps: easySteps(km),
  pace: "E",
  zone: Z2_CAP,
  duration: mins(km, 5.3),
  notes:
    notes ??
    "Z2 throughout. Fuel from 45 min: 60g carbs/hr with electrolytes — the gut is trainable and this is where you train it.",
});

export const mediumLong = (km: number, notes?: string): Session => ({
  kind: "run",
  title: `Medium-long run · ${km} km`,
  distance: `${km} km`,
  km,
  steps: easySteps(km),
  pace: "E",
  zone: Z2_CAP,
  duration: mins(km, 5.2),
  notes:
    notes ??
    "The Pfitzinger staple — midweek volume that builds glycogen storage and fat oxidation. Steady Z2, last 3 km can drift toward {M} if you feel good.",
});

/** Any structured run. `intervals` may contain `{KEY}` pace tokens. */
export const workout = (
  title: string,
  km: number,
  intervals: string,
  opts?: { pace?: Session["pace"]; notes?: string; zone?: string; duration?: string; steps?: Step[] },
): Session => ({
  kind: "run",
  title,
  distance: `${km} km`,
  km,
  intervals,
  steps: opts?.steps,
  pace: opts?.pace,
  zone: opts?.zone,
  duration: opts?.duration ?? mins(km, 4.9),
  notes: opts?.notes,
});

export const thresholdCruise = (reps: number, minPerRep: number, km: number, notes?: string): Session =>
  workout(`Threshold cruise · ${reps} × ${minPerRep} min`, km, `2 km WU · ${reps} × ${minPerRep} min @ {T} / 2 min jog · 2 km CD`, {
    pace: "T",
    zone: "HR 163–174",
    notes:
      notes ??
      "Comfortably hard, never desperate — 3-word sentences. Even effort across reps. If the last rep is the fastest, you paced it right.",
  });

export const cruiseKm = (reps: number, repKm: number, km: number, notes?: string): Session =>
  workout(`Cruise intervals · ${reps} × ${repKm} km`, km, `2–3 km WU · ${reps} × ${repKm} km @ {T} / ${repKm >= 3 ? 3 : 2} min jog · 2 km CD`, {
    pace: "T",
    zone: "HR 163–174",
    notes:
      notes ??
      "The single best half-marathon session there is. Hold the band — faster than threshold turns it into a VO2 session and costs you Thursday.",
  });

export const tempoRun = (km: number, tempoMin: number, notes?: string): Session =>
  workout(`Tempo · ${tempoMin} min continuous`, km, `2–3 km WU · ${tempoMin} min @ {T} · 2 km CD`, {
    pace: "T",
    zone: "HR 163–172",
    notes: notes ?? "One continuous threshold effort. Settle in by minute 5; the last 5 minutes are the workout.",
  });

export const vo2Reps = (reps: number, repM: number, km: number, notes?: string): Session =>
  workout(`VO2 · ${reps} × ${repM >= 1000 ? `${repM / 1000} km` : `${repM} m`}`, km, `3 km WU · ${reps} × ${repM} m @ {I} / ${repM >= 1000 ? "2:30" : "90s"} jog · 2 km CD`, {
    pace: "I",
    zone: "HR 175+ by end of each rep",
    notes:
      notes ??
      "Hard but controlled — you should feel like you could do one more. Track, flat loop or treadmill at 1%. Shin twinge in WU = swap to SkiErg intervals.",
  });

export const steadyMp = (km: number, mpKm: number, pace: "M" | "MG" = "M", notes?: string): Session =>
  workout(`Steady · ${mpKm} km @ ${pace === "MG" ? "goal MP" : "MP"}`, km, `${Math.round((km - mpKm) / 2)} km easy · ${mpKm} km @ {${pace}} · ${km - mpKm - Math.round((km - mpKm) / 2)} km easy`, {
    pace,
    zone: "HR 151–162",
    notes: notes ?? "Marathon pace should feel 'controlled-boring'. Practice race fuelling: 1 gel at the start of the MP block.",
  });

export const hillSprints = (count = 10, km = 8, notes?: string): Session => ({
  kind: "run",
  title: `Hill sprints · ${count} × 10s`,
  distance: `${km} km`,
  km,
  pace: "E",
  duration: "50 min",
  notes:
    notes ??
    `Easy run to a steep hill. ${count} × 8–10s max-effort uphill, full walk-back recovery (2–3 min). Easy home. Neuromuscular power + tendon stiffness for free.`,
});

export const stabilitySession = (notes?: string, minutes = 35): Session =>
  liftSession("Stability · mobility · core", STABILITY_CORE, {
    duration: `${minutes} min`,
    notes:
      notes ??
      "The third strength session. Bodyweight or bands only — it should leave you feeling better than when you started. Hip control and trunk stiffness are what hold form at km 35.",
  });

export const fiveKTimeTrial = (): Session =>
  workout("5 km TIME TRIAL", 10, "3 km WU incl. 4 strides · 5 km all-out, evenly paced · 2 km CD", {
    zone: "Race effort",
    duration: "55 min",
    notes:
      "Benchmark. Flat route or track; treadmill at 1% if it's icy. Start at {HMG}-ish for 1 km, then race. Log it — this resets the VDOT that every pace in Feb is built from.",
  });

/* -------------------------------------------------------------------------- */
/* Hyrox                                                                      */
/* -------------------------------------------------------------------------- */

export const hyroxCircuit = (level: "base" | "build" | "race", notes?: string): Session => {
  const exercises: Exercise[] =
    level === "base"
      ? [
          { name: "Row (erg)", sets: "2 × 500m @ race pace", notes: "90s rest." },
          { name: "SkiErg", sets: "2 × 500m @ race pace" },
          { name: "Sled push", sets: "3 × 20m (moderate)" },
          { name: "Farmer carry (2 × 24kg)", sets: "3 × 30m" },
          { name: "Wall balls (9kg)", sets: "2 × 15" },
        ]
      : level === "build"
        ? [
            { name: "Row (erg)", sets: "3 × 500m @ race pace" },
            { name: "SkiErg", sets: "3 × 500m @ race pace" },
            { name: "Sled push", sets: "4 × 20m (race-ish load)" },
            { name: "Sled pull", sets: "4 × 20m" },
            { name: "Farmer carry (2 × 24kg)", sets: "3 × 40m" },
            { name: "Wall balls (9kg)", sets: "2 × 20" },
            { name: "Sandbag lunges (20kg)", sets: "2 × 20m" },
          ]
        : [
            { name: "1 km run → SkiErg 500m", sets: "× 2", notes: "Run at {T}. Compromised-running practice." },
            { name: "1 km run → Sled push 4 × 12.5m", sets: "× 1", notes: "Race load." },
            { name: "1 km run → Wall balls 50", sets: "× 1" },
            { name: "Farmer carry", sets: "2 × 100m" },
            { name: "Sandbag lunges (20kg)", sets: "2 × 25m" },
          ];
  return {
    kind: "hyrox",
    title: `Hyrox stations · ${level}`,
    duration: { base: "30–35 min", build: "40–45 min", race: "45–55 min" }[level],
    exercises,
    km: level === "race" ? 4 : undefined,
    notes:
      notes ??
      (level === "race"
        ? "Run-in / station-out transitions. Time each station — these splits project your race."
        : "Station familiarity at race pace. Row + SkiErg first while arms are fresh."),
  };
};

/* -------------------------------------------------------------------------- */
/* Swim / bike / brick                                                        */
/* -------------------------------------------------------------------------- */

export const swim = (title: string, meters: number, main: string, notes?: string): Session => ({
  kind: "swim",
  title,
  distance: `${(meters / 1000).toFixed(1)} km`,
  duration: `${Math.round((meters / 100) * 2)} min`,
  intervals: main,
  notes,
});

export const bike = (title: string, duration: string, main: string, notes?: string): Session => ({
  kind: "bike",
  title,
  duration,
  intervals: main,
  notes,
});

export const brick = (title: string, bikePart: string, runKm: number, runPart: string, notes?: string): Session => ({
  kind: "brick",
  title,
  km: runKm,
  distance: `bike + ${runKm} km run`,
  intervals: `${bikePart} → straight into ${runPart}`,
  notes: notes ?? "Transition under 2 min. First km off the bike always feels wrong — cadence up, short stride, it clears by km 2.",
});

/* -------------------------------------------------------------------------- */
/* Trail / ultra                                                              */
/* -------------------------------------------------------------------------- */

export const trailRun = (km: number, duration: string, notes?: string, title?: string): Session => ({
  kind: "trail",
  title: title ?? `Trail run · ${duration}`,
  distance: `~${km} km`,
  km,
  duration,
  zone: "Z1–Z2 by HR (ignore pace)",
  notes:
    notes ??
    "Time on feet, not pace. Power-hike anything you can't run under HR 150. Eat every 30–40 min from the start.",
});

export const hike = (duration: string, notes?: string): Session => ({
  kind: "recovery",
  title: `Hike · ${duration}`,
  duration,
  zone: "Z1–Z2",
  notes: notes ?? "Hills or trail. Full aerobic credit, minimal impact.",
});

export const raceSession = (title: string, km: number, notes: string, pace?: Session["pace"]): Session => ({
  kind: "race",
  title,
  distance: `${km} km`,
  km,
  steps: pace ? [{ kind: "work", km, pace }] : undefined,
  pace,
  notes,
});
