/*
 * ARCHIVE — the TFUA aerobic base block (Sep 14 → Nov 1, 2026) as it was
 * originally written. Adapted into the season model by ./archive.ts so past
 * weeks and their completion ticks stay visible. Don't edit; new training
 * lives in ./phases.
 */

export type SessionKind = "lift" | "run" | "erg" | "hyrox" | "recovery" | "rest";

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

export interface Session {
  kind: SessionKind;
  title: string;
  duration?: string;
  distance?: string;
  zone?: string;
  rpe?: string;
  intervals?: string;
  exercises?: Exercise[];
  finisher?: Finisher;
  notes?: string;
}

export interface Day {
  day: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
  date: string;
  focus: string;
  am?: Session;
  pm?: Session;
}

export interface Week {
  number: number;
  dateRange: string;
  mileage: string;
  focus: string;
  notes: string;
  days: Day[];
}

/* -------------------------------------------------------------------------- */
/* Reference paces & zones                                                    */
/* -------------------------------------------------------------------------- */

export const paceReference = {
  easyZ2: "5:00 – 5:20 /km",
  steady: "4:20 – 4:40 /km",
  threshold: "4:00 – 4:15 /km",
  vo2: "3:35 – 3:50 /km",
  hyroxRunGoal: "< 4:00 /km fresh · < 4:15 /km compromised",
};

export const goals = {
  hyrox: "Sub-60:00 Pro (December 18, 2026)",
  half: "1:18 half marathon",
  block: "14-week build (Sep 14 → Dec 18). TFUA aerobic base + hill sprints Wks 1–7, threshold block Wks 9–11, race sharpening + taper. 60 km peak in Wk 7.",
};

/* -------------------------------------------------------------------------- */
/* Core / accessory blocks                                                    */
/* -------------------------------------------------------------------------- */

const CORE_A: Exercise[] = [
  { name: "Hollow hold", sets: "3 × 30s" },
  { name: "Pallof press", sets: "3 × 10 / side" },
];

const CORE_B: Exercise[] = [
  { name: "Dead bug", sets: "3 × 10 / side" },
  { name: "Side plank", sets: "3 × 30s / side" },
];

const CORE_C: Exercise[] = [
  { name: "Bird dog", sets: "3 × 8 / side" },
  { name: "Weighted plank", sets: "3 × 45s" },
];

const CORE_D: Exercise[] = [
  { name: "Hanging knee raise", sets: "3 × 10" },
  { name: "Cable woodchop", sets: "3 × 10 / side" },
];

const CORE_E: Exercise[] = [
  { name: "Ab wheel rollout", sets: "3 × 8", notes: "Slow eccentric — protect low back" },
  { name: "L-sit hold (bar or parallettes)", sets: "3 × 20s" },
];

/* -------------------------------------------------------------------------- */
/* Hyrox finishers                                                             */
/* -------------------------------------------------------------------------- */

const FIN_PUSH_A: Finisher = {
  label: "SkiErg engine",
  exercises: [
    { name: "SkiErg", sets: "3 × 400m @ RPE 8", notes: "60s rest. Race the last one." },
  ],
  notes: "Station #1 on already-taxed shoulders and lats — highest-transfer finisher for pressing days.",
};

const FIN_PUSH_B: Finisher = {
  label: "Wall ball ladder",
  exercises: [
    { name: "Wall balls (9kg)", sets: "3 × 20", notes: "60s rest. Full ROM every rep." },
  ],
  notes: "Squat-throw rhythm for station #5 — most people leak 30–60s here on race day.",
};

const FIN_PULL_A: Finisher = {
  label: "Sled push burst",
  exercises: [
    { name: "Sled push", sets: "4 × 20m (moderate-heavy)", notes: "Walk-back rest (~60s)." },
  ],
  notes: "Total-body power on a taxed posterior chain — direct carryover to station #3.",
};

const FIN_PULL_B: Finisher = {
  label: "Farmer carry + row",
  exercises: [
    { name: "Farmer carry (2 × 24kg)", sets: "3 × 40m", notes: "45s rest. Tall posture." },
    { name: "Row", sets: "1 × 500m easy", notes: "Cool-down — station #4 pattern." },
  ],
  notes: "Grip + posture endurance for late-race farmer carry when your hands are gone.",
};

const FIN_LEGS: Finisher = {
  label: "Sandbag lunges",
  exercises: [
    { name: "Sandbag lunge (20kg)", sets: "3 × 20m", notes: "Brace hard every step. 60s rest." },
  ],
  notes: "Station #8 in a controlled setting — most brutal transfer after front squats.",
};

const FIN_ROW: Finisher = {
  label: "Hyrox row",
  exercises: [
    { name: "Row (erg)", sets: "3 × 500m @ race pace", notes: "90s rest. Target sub-2:05 /500m — settle into it, don't sprint." },
  ],
  notes: "Hyrox row is 1000m total on race day. Three 500m splits here on already-taxed arms trains the exact demand. Pull with lats, not just arms.",
};

const FIN_DELOAD: Finisher = {
  label: "Light SkiErg",
  exercises: [
    { name: "SkiErg", sets: "2 × 300m @ RPE 6", notes: "Movement quality only." },
  ],
  notes: "Keep the pattern alive without loading the deload week.",
};

/* -------------------------------------------------------------------------- */
/* Lift day blocks                                                             */
/* -------------------------------------------------------------------------- */

const PUSH_A: Exercise[] = [
  { name: "Bench press", sets: "4 × 6 @ RPE 7" },
  { name: "Overhead press", sets: "3 × 8" },
  { name: "Incline DB press", sets: "3 × 10" },
  { name: "Lateral raise", sets: "3 × 12" },
  { name: "Tricep pressdown", sets: "3 × 12" },
  ...CORE_A,
];

const PUSH_B: Exercise[] = [
  { name: "Landmine press", sets: "3 × 10 / side", notes: "Shoulder-friendly, sport-carryover" },
  { name: "Weighted dip (or DB bench)", sets: "3 × 8" },
  { name: "Cable fly", sets: "3 × 12" },
  { name: "DB skullcrusher", sets: "3 × 10" },
  { name: "Rear delt fly", sets: "3 × 15" },
  ...CORE_D,
];

const PULL_A: Exercise[] = [
  { name: "Trap bar RDL", sets: "4 × 6 @ RPE 7", notes: "Trap bar > barbell for your back." },
  { name: "Weighted pull-up", sets: "4 × 6" },
  { name: "Chest-supported row", sets: "3 × 10" },
  { name: "Face pull", sets: "3 × 15" },
  { name: "Barbell curl", sets: "3 × 10" },
  ...CORE_C,
];

const PULL_B: Exercise[] = [
  { name: "1-arm DB row", sets: "3 × 10 / side" },
  { name: "Lat pulldown", sets: "3 × 12" },
  { name: "Cable row (neutral grip)", sets: "3 × 10" },
  { name: "Hammer curl", sets: "3 × 10" },
  { name: "Rear delt cable", sets: "3 × 15" },
  ...CORE_E,
];

const LEGS: Exercise[] = [
  { name: "Front squat", sets: "4 × 5 @ RPE 7", notes: "Front > back squat given lower-back caution" },
  { name: "Bulgarian split squat", sets: "3 × 8 / leg" },
  { name: "Nordic curl (or seated leg curl)", sets: "3 × 8" },
  { name: "Standing calf raise", sets: "3 × 15" },
  { name: "Tibialis raise", sets: "2 × 20", notes: "Daily insurance for the shins" },
  ...CORE_B,
];

const HYROX_STATIONS: Exercise[] = [
  { name: "SkiErg", sets: "3 × 500m", notes: "Race pace" },
  { name: "Sled push", sets: "4 × 25m", notes: "Moderate load — build up" },
  { name: "Sled pull (rope or harness)", sets: "4 × 25m" },
  { name: "Farmer carry (2 × 24kg)", sets: "4 × 50m" },
  { name: "Wall balls (9kg)", sets: "3 × 30" },
  { name: "Sandbag lunges (20kg)", sets: "3 × 20m", notes: "Brace hard on every step" },
];

const HYROX_SIM_SHORT: Exercise[] = [
  { name: "SkiErg", sets: "500m @ race pace" },
  { name: "Wall balls", sets: "30 @ race pace" },
  { name: "Sled push", sets: "25m heavy" },
  { name: "Row", sets: "500m @ race pace" },
  { name: "BBJO", sets: "20", notes: "Broad jump over — controlled landing" },
];

const DELOAD_PUSH: Exercise[] = [
  { name: "Bench press", sets: "3 × 5 @ RPE 6", notes: "Deload — leave 4 in tank" },
  { name: "DB shoulder press", sets: "3 × 8" },
  { name: "Cable fly", sets: "2 × 12" },
  { name: "Tricep pressdown", sets: "2 × 12" },
  ...CORE_A,
];

const DELOAD_PULL: Exercise[] = [
  { name: "Trap bar RDL", sets: "3 × 5 @ RPE 6" },
  { name: "Pull-up (bodyweight)", sets: "3 × 6" },
  { name: "Chest-supported row", sets: "2 × 10" },
  { name: "Face pull", sets: "2 × 15" },
  ...CORE_C,
];

const DELOAD_LEGS: Exercise[] = [
  { name: "Front squat", sets: "3 × 5 @ RPE 6" },
  { name: "Reverse lunge", sets: "2 × 8 / leg" },
  { name: "Leg curl", sets: "2 × 10" },
  { name: "Tibialis raise", sets: "2 × 20" },
  ...CORE_B,
];

/* -------------------------------------------------------------------------- */
/* Session helpers                                                             */
/* -------------------------------------------------------------------------- */

const easyRun = (km: number, notes?: string): Session => ({
  kind: "run",
  title: "Easy Z2 run",
  distance: `${km} km`,
  zone: paceReference.easyZ2,
  duration: `${Math.round(km * 5.5)} min`,
  notes: notes ?? "Nose-breathing pace throughout. If you can't hold a conversation, slow down. This is where aerobic base is absorbed, not built.",
});

const stridesRun = (km: number, strides = 4): Session => ({
  kind: "run",
  title: `Easy Z2 + ${strides} strides`,
  distance: `${km} km`,
  zone: paceReference.easyZ2,
  duration: `${Math.round(km * 5.5)} min`,
  notes: `Easy pace, then ${strides} × 20s strides building to ~mile pace. Full walk recovery between. Wakes up leg speed and neuromuscular patterns without stressing the aerobic system.`,
});

const shakeoutRun = (km: number): Session => ({
  kind: "run",
  title: "Easy shakeout",
  distance: `${km} km`,
  zone: paceReference.easyZ2,
  duration: `${Math.round(km * 5.5)} min`,
  notes: "Loose and easy. Blood flow, not fitness. Stop earlier if anything feels off.",
});

const recoveryCardio = (mins: number): Session => ({
  kind: "recovery",
  title: "Recovery cardio",
  duration: `${mins} min`,
  zone: "Z1 (very easy)",
  notes: "Bike, ski erg, or easy walk. Restorative — not depleting. Add 10 min mobility after.",
});

const ergIntervals = (label: string, intervals: string, notes?: string): Session => ({
  kind: "erg",
  title: label,
  duration: "40–50 min",
  intervals,
  notes: notes ?? "Engine work on the erg — ski erg preferred for hyrox carryover; rotate row/bike weekly.",
});

const liftSession = (
  title: string,
  exercises: Exercise[],
  opts?: { duration?: string; finisher?: Finisher },
): Session => ({
  kind: "lift",
  title,
  duration: opts?.duration ?? "60 min",
  exercises,
  finisher: opts?.finisher,
});

const hyroxSession = (
  title: string,
  duration: string,
  exercises: Exercise[],
  notes?: string,
): Session => ({
  kind: "hyrox",
  title,
  duration,
  exercises,
  notes,
});

const longRun = (km: number, addStations = false): Session => ({
  kind: "run",
  title: addStations ? `Long run + hyrox stations` : `Long Z2 run`,
  distance: `${km} km`,
  zone: paceReference.easyZ2,
  duration: `${Math.round(km * 5.5)} min${addStations ? " + 25–30 min stations" : ""}`,
  notes: addStations
    ? "Long run FIRST (fresh legs, aerobic focus). Fuel with 30g carbs/hr after 60 min. Snack + 10 min break, then 25–30 min of stations on tired legs."
    : "Nose-breathing Z2 throughout. The aerobic base session of the week — protect it. Fuel from the start: 30g carbs/hr, electrolytes. Full cool-down + mobility after.",
});

const tempoRun = (
  totalKm: number,
  blockKm: number,
  wuKm = 2,
  cdKm = 2,
  notes?: string,
): Session => ({
  kind: "run",
  title: "Tempo run",
  distance: `${totalKm} km`,
  intervals: `${wuKm} km WU · ${blockKm} km @ threshold · ${cdKm} km CD`,
  zone: paceReference.threshold,
  duration: `${Math.round(totalKm * 5)} min`,
  notes:
    notes ??
    "Comfortably hard — 3-word sentences. Grass, dirt, or track preferred; keep pounding down while the legs re-adapt to intensity.",
});

const kmRepeats = (
  reps: number,
  targetPace: "threshold" | "vo2" = "threshold",
  notes?: string,
): Session => {
  const workKm = reps;
  const jogKm = Math.round(0.4 * (reps - 1) * 10) / 10;
  const wuCd = 4;
  const total = Math.round(workKm + jogKm + wuCd);
  const paceLabel = targetPace === "threshold" ? paceReference.threshold : paceReference.vo2;
  const paceTarget = targetPace === "threshold" ? "~4:05/km" : "~3:40/km";
  const paceName = targetPace === "threshold" ? "threshold" : "5k pace";
  return {
    kind: "run",
    title: `${reps} × 1 km repeats`,
    distance: `~${total} km`,
    intervals: `2 km WU · ${reps} × 1000 m @ ${paceName} / 400 m jog · 2 km CD`,
    zone: paceLabel,
    duration: `${Math.round(total * 5)} min`,
    notes:
      notes ??
      `Even splits — target ${paceTarget}. Track or grass loop if possible. If anything sharp shows up in the shin during warm-up, abort and swap to ski erg intervals.`,
  };
};

/* -------------------------------------------------------------------------- */
/* TFUA-specific session helpers                                               */
/* -------------------------------------------------------------------------- */

const hillSprints = (count = 10, notes?: string): Session => ({
  kind: "run",
  title: `Hill sprints · ${count} × 10s`,
  distance: "3–4 km",
  duration: "45–55 min",
  notes:
    notes ??
    `15 min easy WU to a steep hill. ${count} × 8–10s absolute max-effort uphill — sprint it, don't jog it. Walk fully back to the start (2–3 min). 10 min easy CD. Mileage stays low but neuromuscular output is high. This is the TFUA power-development tool that builds speed without taxing the aerobic system.`,
});

const aerobicHike = (label: string, notes?: string): Session => ({
  kind: "recovery",
  title: `Aerobic hike · ${label}`,
  duration: label,
  zone: "Z1–Z2",
  notes:
    notes ??
    "Nose-breathing pace throughout — if you can't breathe through your nose, slow down. Trail or hills preferred. Full aerobic credit without the impact. Add 10 min mobility at the end.",
});

const hyroxCircuit = (
  phase: "base" | "build" | "race",
  notes?: string,
): Session => {
  const exercises: Exercise[] =
    phase === "base"
      ? [
          { name: "Row (erg)", sets: "2 × 500m @ race pace", notes: "90s rest. Race stroke rate — settle in." },
          { name: "SkiErg", sets: "2 × 500m @ race pace", notes: "Race form — drive with lats." },
          { name: "Sled push", sets: "3 × 20m (moderate load)", notes: "Walk back rest." },
          { name: "Farmer carry (2 × 24kg)", sets: "3 × 30m" },
          { name: "Wall balls (9kg)", sets: "2 × 15", notes: "Full depth, consistent tempo." },
        ]
      : phase === "build"
      ? [
          { name: "Row (erg)", sets: "3 × 500m @ race pace", notes: "90s rest. Build race familiarity." },
          { name: "SkiErg", sets: "3 × 500m @ race pace" },
          { name: "Sled push", sets: "4 × 20m (race-ish load)" },
          { name: "Sled pull (rope or harness)", sets: "4 × 20m" },
          { name: "Farmer carry (2 × 24kg)", sets: "3 × 40m" },
          { name: "Wall balls (9kg)", sets: "2 × 20" },
          { name: "Sandbag lunges (20kg)", sets: "2 × 20m" },
        ]
      : [
          { name: "Row (erg)", sets: "3 × 500m @ race pace", notes: "Full race rhythm. Aim sub-2:00/500m." },
          { name: "SkiErg", sets: "3 × 500m @ race pace" },
          { name: "Sled push", sets: "4 × 25m (race load)" },
          { name: "Sled pull", sets: "4 × 25m" },
          { name: "Farmer carry (2 × 24kg)", sets: "4 × 50m" },
          { name: "Wall balls (9kg)", sets: "3 × 25" },
          { name: "Sandbag lunges (20kg)", sets: "3 × 20m" },
        ];

  const durations = { base: "30–35 min", build: "35–45 min", race: "45–55 min" };
  const defaultNote =
    phase === "base"
      ? "Weekly Hyrox station work. Quality and pace familiarity — not burning out. Row every week: the 1000m erg station is often undervalued in training."
      : phase === "build"
      ? "Building race pace familiarity across all 7 stations. Row and ski erg first while arms are freshest."
      : "Race-pace circuit. Time individual stations if possible — use these numbers to project your full race split.";

  return {
    kind: "hyrox",
    title: `Hyrox station circuit · ${phase}`,
    duration: durations[phase],
    exercises,
    notes: notes ?? defaultNote,
  };
};

const thresholdCruise = (
  reps: number,
  minPerRep: number,
  totalKm: number,
  notes?: string,
): Session => ({
  kind: "run",
  title: `Threshold cruise intervals · ${reps} × ${minPerRep} min`,
  distance: `~${totalKm} km`,
  zone: paceReference.threshold,
  intervals: `2 km WU · ${reps} × ${minPerRep} min @ LT / 2 min jog · 2 km CD`,
  duration: `${Math.round(totalKm * 5)} min`,
  notes:
    notes ??
    "Cruise intervals — comfortably hard but never desperate. Even effort across all reps. If rep 1 felt easy and rep 3 felt hard, you paced it exactly right.",
});

/* -------------------------------------------------------------------------- */
/* Weeks                                                                       */
/* -------------------------------------------------------------------------- */

export const weeks: Week[] = [

  /* ========================== PHASE 1: AEROBIC BASE ======================== */

  /* ------------------------------ WEEK 1 ------------------------------ */
  {
    number: 1,
    dateRange: "Sep 14 – Sep 20",
    mileage: "~32 km",
    focus: "Restart · recovery week · reboot the engine",
    notes:
      "Setback week, not a failure week. Mon (6 km Z2 + upper body) and Wed (14 km Z2 + strength) are already banked. Thu is a light lift + alternate day — no run. Fri and Sat are short easy Z2 efforts to keep the legs moving. Sunday hike completes the week aerobically without the pounding. Back to full programming next week.",
    days: [
      {
        day: "Mon",
        date: "Sep 14",
        focus: "Push A + 6 km easy Z2 ✓",
        am: liftSession("Push A", PUSH_A, { finisher: FIN_PUSH_A }),
        pm: easyRun(6, "Done. Easy Z2, nose breathing throughout."),
      },
      {
        day: "Tue",
        date: "Sep 15",
        focus: "Rest",
        pm: { kind: "rest", title: "Rest day" },
      },
      {
        day: "Wed",
        date: "Sep 16",
        focus: "Pull A + 14 km easy Z2 ✓",
        am: liftSession("Pull A", PULL_A, { finisher: FIN_PULL_A }),
        pm: easyRun(14, "Done. Long easy Z2 effort — great aerobic work banked."),
      },
      {
        day: "Thu",
        date: "Sep 17",
        focus: "Push B lite + light recovery",
        am: liftSession("Push B (lighter)", PUSH_B, { duration: "45 min" }),
        pm: {
          kind: "recovery",
          title: "Light alternate / recovery",
          duration: "25–35 min",
          zone: "Z1",
          notes: "Easy bike, ski erg, or row at Z1. No effort — just movement and blood flow. Optional: 10 min stretching/mobility to close.",
        },
      },
      {
        day: "Fri",
        date: "Sep 18",
        focus: "Easy Z2 run",
        pm: easyRun(6, "Super easy. If legs feel heavy from the week, pull back to 5 km or swap for a walk. No ego."),
      },
      {
        day: "Sat",
        date: "Sep 19",
        focus: "Easy Z2 + strides",
        pm: stridesRun(6, 4),
      },
      {
        day: "Sun",
        date: "Sep 20",
        focus: "Long aerobic hike",
        am: aerobicHike("2 hr", "Long hike to close the week. Terrain with gain preferred. Z1–Z2 nose-breathing throughout — this is active recovery and aerobic base work at the same time. Enjoy it."),
      },
    ],
  },

  /* ------------------------------ WEEK 2 ------------------------------ */
  {
    number: 2,
    dateRange: "Sep 21 – Sep 27",
    mileage: "~37 km",
    focus: "Back to work · hill sprints introduced · TFUA base phase begins",
    notes:
      "Full week of regular programming. Hill sprints land on Tuesday after Pull — 10 × 10s max uphill effort. These are the cornerstone of the TFUA base phase: low mileage, high neuromuscular output, no aerobic fatigue. All other runs stay Z2. Long run hits 15 km — purely aerobic, no stations yet. Build the engine first.",
    days: [
      {
        day: "Mon",
        date: "Sep 21",
        focus: "Push A + Easy Z2",
        am: liftSession("Push A", PUSH_A, { finisher: FIN_PUSH_A }),
        pm: easyRun(5),
      },
      {
        day: "Tue",
        date: "Sep 22",
        focus: "Pull A + Hill sprints",
        am: liftSession("Pull A", PULL_A, { finisher: FIN_ROW }),
        pm: hillSprints(10),
      },
      {
        day: "Wed",
        date: "Sep 23",
        focus: "Legs + Hyrox circuit",
        am: liftSession("Legs + Core", LEGS, { finisher: FIN_LEGS }),
        pm: hyroxCircuit("base"),
      },
      {
        day: "Thu",
        date: "Sep 24",
        focus: "Push B + Easy Z2 + strides",
        am: liftSession("Push B", PUSH_B, { duration: "50 min", finisher: FIN_PUSH_B }),
        pm: stridesRun(6, 4),
      },
      {
        day: "Fri",
        date: "Sep 25",
        focus: "Pull B + Shakeout",
        am: liftSession("Pull B", PULL_B, { finisher: FIN_PULL_B }),
        pm: shakeoutRun(3),
      },
      {
        day: "Sat",
        date: "Sep 26",
        focus: "Long Z2 run (anchor session)",
        am: longRun(15),
      },
      {
        day: "Sun",
        date: "Sep 27",
        focus: "Active recovery",
        pm: recoveryCardio(40),
      },
    ],
  },

  /* ------------------------------ WEEK 3 ------------------------------ */
  {
    number: 3,
    dateRange: "Sep 28 – Oct 4",
    mileage: "~40 km",
    focus: "Base build · hill power grows · longer long run",
    notes:
      "Hill sprints step up to 12 reps — max effort still, walk back fully. Everything else stays Z2. Long run climbs to 16 km. This is the core of TFUA base building: boring on paper, transformative over time. Resist the urge to push the easy runs faster.",
    days: [
      {
        day: "Mon",
        date: "Sep 28",
        focus: "Push A + Easy Z2",
        am: liftSession("Push A", PUSH_A, { finisher: FIN_PUSH_A }),
        pm: easyRun(5),
      },
      {
        day: "Tue",
        date: "Sep 29",
        focus: "Pull A + Hill sprints",
        am: liftSession("Pull A", PULL_A, { finisher: FIN_PULL_A }),
        pm: hillSprints(12),
      },
      {
        day: "Wed",
        date: "Sep 30",
        focus: "Legs + Hyrox circuit",
        am: liftSession("Legs + Core", LEGS, { finisher: FIN_LEGS }),
        pm: hyroxCircuit("base"),
      },
      {
        day: "Thu",
        date: "Oct 1",
        focus: "Push B + Easy Z2 + strides",
        am: liftSession("Push B", PUSH_B, { duration: "50 min", finisher: FIN_PUSH_B }),
        pm: stridesRun(6, 5),
      },
      {
        day: "Fri",
        date: "Oct 2",
        focus: "Pull B + Shakeout",
        am: liftSession("Pull B", PULL_B, { finisher: FIN_PULL_B }),
        pm: shakeoutRun(4),
      },
      {
        day: "Sat",
        date: "Oct 3",
        focus: "Long Z2 run",
        am: longRun(16),
      },
      {
        day: "Sun",
        date: "Oct 4",
        focus: "Active recovery / hike",
        pm: aerobicHike("1.5 hr", "Easy hike or long walk. Z1 only. Let the week sink in."),
      },
    ],
  },

  /* ------------------------------ WEEK 4 ------------------------------ */
  {
    number: 4,
    dateRange: "Oct 5 – Oct 11",
    mileage: "~44 km",
    focus: "Base build · hill volume + aerobic volume up",
    notes:
      "Fourth week of base work. Hill sprints stay at 12 reps — the goal now is that each rep feels more controlled and explosive than last week. Thursday easy run stretches to 7 km. Long run hits 18 km. Still no threshold work — you're building the furnace, not turning it up yet.",
    days: [
      {
        day: "Mon",
        date: "Oct 5",
        focus: "Push A + Easy Z2",
        am: liftSession("Push A", PUSH_A, { finisher: FIN_PUSH_A }),
        pm: easyRun(6),
      },
      {
        day: "Tue",
        date: "Oct 6",
        focus: "Pull A + Hill sprints",
        am: liftSession("Pull A", PULL_A, { finisher: FIN_ROW }),
        pm: hillSprints(12, "Same count as last week — focus on explosiveness. Each rep should feel like you're fully switching on, not grinding. If hills aren't available, 10s max sprints on flat work too."),
      },
      {
        day: "Wed",
        date: "Oct 7",
        focus: "Legs + Hyrox circuit",
        am: liftSession("Legs + Core", LEGS, { finisher: FIN_LEGS }),
        pm: hyroxCircuit("base"),
      },
      {
        day: "Thu",
        date: "Oct 8",
        focus: "Push B + Easy Z2 + strides",
        am: liftSession("Push B", PUSH_B, { duration: "50 min", finisher: FIN_PUSH_B }),
        pm: stridesRun(7, 5),
      },
      {
        day: "Fri",
        date: "Oct 9",
        focus: "Pull B + Shakeout",
        am: liftSession("Pull B", PULL_B, { finisher: FIN_PULL_B }),
        pm: shakeoutRun(4),
      },
      {
        day: "Sat",
        date: "Oct 10",
        focus: "Long Z2 run",
        am: longRun(18),
      },
      {
        day: "Sun",
        date: "Oct 11",
        focus: "Active recovery",
        pm: recoveryCardio(45),
      },
    ],
  },

  /* ------------------------------ WEEK 5 ------------------------------ */
  {
    number: 5,
    dateRange: "Oct 12 – Oct 18",
    mileage: "~49 km",
    focus: "Base + first light intervals · aerobic volume surges",
    notes:
      "Hill sprints stay but Thursday gets a small upgrade: a short VO2-ish interval session — 6 × 400m at 5k effort. These are short enough to not trash the aerobic base but start waking up the higher end. Long run pushes to 20 km. You're approaching the top of the base phase — two more weeks before the peak.",
    days: [
      {
        day: "Mon",
        date: "Oct 12",
        focus: "Push A + Easy Z2",
        am: liftSession("Push A", PUSH_A, { finisher: FIN_PUSH_A }),
        pm: easyRun(6),
      },
      {
        day: "Tue",
        date: "Oct 13",
        focus: "Pull A + Hill sprints",
        am: liftSession("Pull A", PULL_A, { finisher: FIN_PULL_A }),
        pm: hillSprints(12, "These should feel familiar now. Focus on arm drive and full hip extension. Max effort means max effort — not 90%."),
      },
      {
        day: "Wed",
        date: "Oct 14",
        focus: "Legs + Hyrox circuit",
        am: liftSession("Legs + Core", LEGS, { finisher: FIN_LEGS }),
        pm: hyroxCircuit("build"),
      },
      {
        day: "Thu",
        date: "Oct 15",
        focus: "Push B + Short VO2 intervals",
        am: liftSession("Push B", PUSH_B, { duration: "50 min", finisher: FIN_PUSH_B }),
        pm: {
          kind: "run",
          title: "Short VO2 intervals · 6 × 400m",
          distance: "~7 km",
          intervals: "2 km WU · 6 × 400m @ 5k effort / 90s walk · 2 km CD",
          zone: paceReference.vo2,
          duration: "38 min",
          notes: "Short reps, sharp effort. These are fast but not destructive — 400m is over quickly. Even splits. Don't make the first two reps a sprint. Track or flat grass if possible.",
        },
      },
      {
        day: "Fri",
        date: "Oct 16",
        focus: "Pull B + Shakeout",
        am: liftSession("Pull B", PULL_B, { finisher: FIN_PULL_B }),
        pm: shakeoutRun(5),
      },
      {
        day: "Sat",
        date: "Oct 17",
        focus: "Long Z2 run",
        am: longRun(20),
      },
      {
        day: "Sun",
        date: "Oct 18",
        focus: "Active recovery / hike",
        pm: aerobicHike("2 hr", "Longer hike this week — good way to add aerobic time without pounding. Z2 cap throughout."),
      },
    ],
  },

  /* ------------------------------ WEEK 6 ------------------------------ */
  {
    number: 6,
    dateRange: "Oct 19 – Oct 25",
    mileage: "~54 km",
    focus: "Pre-peak push · volume surges · strides extend",
    notes:
      "Second-to-last base week. Volume takes a meaningful jump — 54 km. Monday and Thursday easy runs lengthen. Saturday hits 22 km. The aerobic system is deep in adaptation now; trust it. Hill sprints stay, short intervals rotate back Thursday. Don't race the easy runs.",
    days: [
      {
        day: "Mon",
        date: "Oct 19",
        focus: "Push A + Easy Z2",
        am: liftSession("Push A", PUSH_A, { finisher: FIN_PUSH_A }),
        pm: easyRun(7),
      },
      {
        day: "Tue",
        date: "Oct 20",
        focus: "Pull A + Hill sprints",
        am: liftSession("Pull A", PULL_A, { finisher: FIN_ROW }),
        pm: hillSprints(12, "Step up to 12 reps again if any sessions felt like 10 was easy. Otherwise hold 12 and focus on quality. Every rep should feel like a controlled explosion."),
      },
      {
        day: "Wed",
        date: "Oct 21",
        focus: "Legs + Hyrox circuit",
        am: liftSession("Legs + Core", LEGS, { finisher: FIN_LEGS }),
        pm: hyroxCircuit("build"),
      },
      {
        day: "Thu",
        date: "Oct 22",
        focus: "Push B + Easy Z2 + extended strides",
        am: liftSession("Push B", PUSH_B, { duration: "50 min", finisher: FIN_PUSH_B }),
        pm: stridesRun(8, 6),
      },
      {
        day: "Fri",
        date: "Oct 23",
        focus: "Pull B + Shakeout",
        am: liftSession("Pull B", PULL_B, { finisher: FIN_PULL_B }),
        pm: shakeoutRun(5),
      },
      {
        day: "Sat",
        date: "Oct 24",
        focus: "Long Z2 run",
        am: longRun(22),
      },
      {
        day: "Sun",
        date: "Oct 25",
        focus: "Active recovery",
        pm: recoveryCardio(50),
      },
    ],
  },

  /* ------------------------------ WEEK 7 ------------------------------ */
  {
    number: 7,
    dateRange: "Oct 26 – Nov 1",
    mileage: "~60 km",
    focus: "PEAK · 60 km · aerobic base complete",
    notes:
      "Biggest week of the program — 60 km. The aerobic base phase peaks here. Hill sprints are at their sharpest. Long run hits 25 km — the longest run of the block. Sleep 8+ hrs every night this week. Don't add anything extra. After this week, the deload and threshold block begin. This is the last week you should feel purely 'aerobic' — enjoy it.",
    days: [
      {
        day: "Mon",
        date: "Oct 26",
        focus: "Push A + Easy Z2",
        am: liftSession("Push A", PUSH_A, { finisher: FIN_PUSH_A }),
        pm: easyRun(8),
      },
      {
        day: "Tue",
        date: "Oct 27",
        focus: "Pull A + Hill sprints (peak)",
        am: liftSession("Pull A", PULL_A, { finisher: FIN_PULL_A }),
        pm: hillSprints(12, "Peak hill sprint session. These have earned their place — 7 weeks of building to this. Max effort, full recovery. Walk down slow enough that you feel fully recovered before each rep."),
      },
      {
        day: "Wed",
        date: "Oct 28",
        focus: "Legs + Hyrox circuit",
        am: liftSession("Legs + Core", LEGS, { finisher: FIN_LEGS }),
        pm: hyroxCircuit("build"),
      },
      {
        day: "Thu",
        date: "Oct 29",
        focus: "Push B + Easy Z2 + strides",
        am: liftSession("Push B", PUSH_B, { duration: "50 min", finisher: FIN_PUSH_B }),
        pm: stridesRun(8, 6),
      },
      {
        day: "Fri",
        date: "Oct 30",
        focus: "Pull B + Shakeout",
        am: liftSession("Pull B", PULL_B, { finisher: FIN_PULL_B }),
        pm: shakeoutRun(6),
      },
      {
        day: "Sat",
        date: "Oct 31",
        focus: "Peak long run (25 km, Z2)",
        am: longRun(25),
      },
      {
        day: "Sun",
        date: "Nov 1",
        focus: "Recovery",
        pm: recoveryCardio(50),
      },
    ],
  },

];
