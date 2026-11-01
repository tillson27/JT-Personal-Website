import { buildWeek, type BuiltWeek } from "../build";
import {
  DELOAD_LEGS,
  DELOAD_PULL,
  DELOAD_PUSH,
  FIN_DELOAD,
  FIN_LEGS,
  FIN_PULL_A,
  FIN_PULL_B,
  FIN_PUSH_A,
  FIN_PUSH_B,
  FIN_ROW,
  HYROX_FULL_SIM,
  LEGS,
  PULL_A,
  PULL_B,
  PUSH_A,
  PUSH_B,
  easyRun,
  hyroxCircuit,
  hyroxSession,
  liftSession,
  longRun,
  mobility,
  raceSession,
  recoveryCardio,
  rest,
  shakeoutRun,
  stridesRun,
  thresholdCruise,
  vo2Reps,
  workout,
} from "../library";

/*
 * Phase 0 — Hyrox sharpen (Nov 2 → Dec 20, 2026). Continues the TFUA base
 * (Sep 14 → Nov 1), re-based on Garmin: the real base is ~45–50 km, not 60.
 * Lift order follows Josh's habit: Sun push · Mon pull · Tue push B ·
 * Wed legs · Thu pull B. Race is Thu Dec 17.
 */

const P = "hyrox";
const V = 55;

const hyroxPace = (reps: number, km: number, notes?: string) =>
  workout(`Hyrox run pace · ${reps} × 1 km`, km, `2 km WU · ${reps} × 1 km @ sub-4:00/km / 90s jog · 2 km CD`, {
    zone: "Sub-4:00 fresh · ≤ 4:15 compromised",
    notes:
      notes ??
      "Race pace on fresh legs. On race day these come after stations, so expect 4:05–4:15. Track or flat road — hold even splits.",
  });

const fullSim = (notes: string) =>
  hyroxSession("FULL HYROX SIMULATION", "60–70 min", HYROX_FULL_SIM, notes, 10);

export const hyroxWeeks: BuiltWeek[] = [
  buildWeek(P, {
    start: "2026-11-02",
    type: "threshold",
    vdot: V,
    focus: "Threshold block opens · 52 km · cruise intervals",
    notes:
      "Last week closed at ~50 km (Garmin) rather than the planned 60, so there's no deload needed — straight into threshold. Tuesday's cruise intervals are the key run. Thursday is your station day. Easy days stay under HR 150, no exceptions.",
    days: [
      { focus: "Pull A + Easy Z2", am: liftSession("Pull A", PULL_A, { finisher: FIN_PULL_A }), pm: easyRun(7) },
      { focus: "Push B + THRESHOLD cruise", am: liftSession("Push B", PUSH_B, { duration: "50 min", finisher: FIN_PUSH_B }), pm: thresholdCruise(3, 10, 10) },
      { focus: "Legs + Easy Z2 + strides", am: liftSession("Legs + Core", LEGS, { finisher: FIN_LEGS }), pm: stridesRun(8, 6) },
      { focus: "Pull B + Hyrox stations (build)", am: liftSession("Pull B", PULL_B, { finisher: FIN_ROW }), pm: hyroxCircuit("build") },
      { focus: "Mobility + Shakeout", am: mobility(30), pm: shakeoutRun(5) },
      { focus: "Long Z2 run", am: longRun(16) },
      { focus: "Easy Z2 + Push A", am: easyRun(6), pm: liftSession("Push A", PUSH_A, { finisher: FIN_PUSH_A }) },
    ],
  }),

  buildWeek(P, {
    start: "2026-11-09",
    type: "race-sim",
    vdot: V,
    focus: "Race simulation #1 · full Hyrox sim · 55 km",
    notes:
      "First full simulation on Thursday — all 8 km of running and all 8 stations. Not an all-out race: run at ~4:10/km and hold stations at 'race minus 5%'. The goal is pacing data and finding the station that costs you the most. Friday is fully off running.",
    days: [
      { focus: "Pull A + Easy Z2", am: liftSession("Pull A", PULL_A, { finisher: FIN_PULL_B }), pm: easyRun(6) },
      { focus: "Push B + Hyrox run pace", am: liftSession("Push B", PUSH_B, { duration: "50 min", finisher: FIN_PUSH_B }), pm: hyroxPace(6, 10) },
      { focus: "Legs (lighter) + Easy Z2", am: liftSession("Legs (lighter)", DELOAD_LEGS, { duration: "45 min" }), pm: stridesRun(7, 4) },
      {
        focus: "FULL HYROX SIM",
        am: mobility(15, "Activation: hips, ankles, T-spine, 4 × 20m sled at light load."),
        pm: fullSim("Time every run and station. Runs at ~4:10/km, stations at controlled race effort. Write the splits down — they drive the last 4 weeks."),
      },
      { focus: "Recovery", pm: recoveryCardio(40, "Easy spin or swim. Legs will be cooked from the sled — let them be.") },
      { focus: "Long Z2 run", am: longRun(16) },
      { focus: "Easy Z2 + Push A", am: easyRun(6), pm: liftSession("Push A", PUSH_A, { finisher: FIN_PUSH_A }) },
    ],
  }),

  buildWeek(P, {
    start: "2026-11-16",
    type: "vo2",
    vdot: V,
    focus: "VO2 week · 1 km repeats + race circuit · 58 km",
    notes:
      "The top-end week. Tuesday's 5 × 1 km at I-pace raises the ceiling the Hyrox runs sit under. Thursday's race circuit is run-in / station-out. Saturday's long run finishes steady. Biggest Hyrox-block week — sleep is the non-negotiable variable.",
    days: [
      { focus: "Pull A + Easy Z2", am: liftSession("Pull A", PULL_A, { finisher: FIN_PULL_A }), pm: easyRun(7) },
      { focus: "Push B + VO2 1 km repeats", am: liftSession("Push B (lighter)", PUSH_B, { duration: "45 min", finisher: FIN_PUSH_B }), pm: vo2Reps(5, 1000, 10) },
      { focus: "Legs + Easy Z2 + strides", am: liftSession("Legs + Core", LEGS, { finisher: FIN_LEGS }), pm: stridesRun(8, 6) },
      { focus: "Pull B + Hyrox race circuit", am: liftSession("Pull B", PULL_B, { finisher: FIN_ROW }), pm: hyroxCircuit("race") },
      { focus: "Mobility + Shakeout", am: mobility(30), pm: shakeoutRun(6) },
      {
        focus: "Long run · steady finish",
        am: workout("Long run · steady finish", 16, "13 km Z2 · 3 km @ {M}", {
          pace: "E",
          duration: "85 min",
          notes: "Steady finish teaches you to push on tired legs — exactly the back half of a Hyrox. Fuel from 45 min.",
        }),
      },
      { focus: "Easy Z2 + Push A", am: easyRun(7), pm: liftSession("Push A", PUSH_A, { finisher: FIN_PUSH_A }) },
    ],
  }),

  buildWeek(P, {
    start: "2026-11-23",
    type: "deload",
    vdot: V,
    focus: "Deload · absorb · 46 km",
    notes:
      "Three hard weeks in — volume drops ~20% and lifts drop to RPE 6. One light threshold touch on Tuesday so you don't go flat. This is where the last three weeks actually turn into fitness. If HRV is below baseline, take Friday fully off.",
    days: [
      { focus: "Pull (deload) + Easy Z2", am: liftSession("Pull (deload)", DELOAD_PULL, { duration: "45 min", finisher: FIN_DELOAD }), pm: easyRun(6) },
      { focus: "Push (deload) + Light tempo", am: liftSession("Push (deload)", DELOAD_PUSH, { duration: "45 min", finisher: FIN_DELOAD }), pm: thresholdCruise(2, 10, 9, "Light touch — 2 reps only. Stop feeling 'good' on rep 2, don't add a third.") },
      { focus: "Legs (deload) + Easy Z2 + strides", am: liftSession("Legs (deload)", DELOAD_LEGS, { duration: "45 min" }), pm: stridesRun(6, 4) },
      { focus: "Pull B (light) + Stations (base)", am: liftSession("Pull B (light)", PULL_B, { duration: "40 min" }), pm: hyroxCircuit("base", "Deload — move the patterns, don't chase the times. 25 min cap.") },
      { focus: "Shakeout", pm: shakeoutRun(5) },
      { focus: "Long Z2 (shorter)", am: longRun(14) },
      { focus: "Easy Z2 + Push (deload)", am: easyRun(6), pm: liftSession("Push (deload)", DELOAD_PUSH, { duration: "40 min", finisher: FIN_DELOAD }) },
    ],
  }),

  buildWeek(P, {
    start: "2026-11-30",
    type: "race-sim",
    vdot: V,
    focus: "Race simulation #2 · race kit, race pace · 60 km",
    notes:
      "Dress rehearsal. Thursday's sim is in race shoes, race breakfast, race warm-up — everything you'll do on Dec 17. This one is at race pace: sub-4:00 runs fresh, stations at full effort. Compare splits to sim #1. Peak run volume of the block.",
    days: [
      { focus: "Pull A + Easy Z2", am: liftSession("Pull A", PULL_A, { finisher: FIN_PULL_A }), pm: easyRun(8) },
      { focus: "Push B + Hyrox run pace", am: liftSession("Push B", PUSH_B, { duration: "50 min", finisher: FIN_PUSH_B }), pm: hyroxPace(5, 9) },
      { focus: "Legs (lighter) + Easy Z2 + strides", am: liftSession("Legs (lighter)", DELOAD_LEGS, { duration: "40 min" }), pm: stridesRun(9, 6) },
      {
        focus: "FULL HYROX SIM · race kit",
        am: mobility(15, "Your exact race-morning warm-up. Time it."),
        pm: fullSim("Race pace, race kit, race fuelling. Target: runs sub-4:05 average, total under 62 min with transitions. This is the confidence session."),
      },
      { focus: "Shakeout", pm: shakeoutRun(5) },
      { focus: "Long Z2 run", am: longRun(14) },
      { focus: "Easy Z2 + Push A (moderate)", am: easyRun(5), pm: liftSession("Push A (moderate)", PUSH_A, { duration: "50 min", finisher: FIN_PUSH_A }) },
    ],
  }),

  buildWeek(P, {
    start: "2026-12-07",
    type: "taper",
    vdot: V,
    focus: "Taper · stay sharp · 48 km",
    notes:
      "Volume down, intensity kept. Tuesday's race-pace km and Thursday's half-sim keep the engine primed. Lifts are moderate — no soreness allowed from here on. Don't add anything because you feel good; that's the taper working.",
    days: [
      { focus: "Pull A (moderate) + Easy Z2", am: liftSession("Pull A (moderate)", PULL_A, { duration: "50 min", finisher: FIN_PULL_B }), pm: easyRun(7) },
      { focus: "Push B (light) + Race-pace km", am: liftSession("Push B (light)", DELOAD_PUSH, { duration: "40 min" }), pm: hyroxPace(4, 8, "Crisp, not hard. Sub-4:00 should feel controlled now.") },
      { focus: "Legs (light) + Easy Z2", am: liftSession("Legs (light)", DELOAD_LEGS, { duration: "35 min" }), pm: easyRun(8) },
      {
        focus: "Pull (light) + Half sim",
        am: liftSession("Pull (light)", DELOAD_PULL, { duration: "35 min" }),
        pm: hyroxSession(
          "Half Hyrox sim",
          "35–40 min",
          [
            { name: "1 km run", sets: "@ race pace" },
            { name: "SkiErg", sets: "1000 m" },
            { name: "1 km run", sets: "@ race pace" },
            { name: "Sled push", sets: "50 m" },
            { name: "1 km run", sets: "@ race pace" },
            { name: "Sled pull", sets: "50 m" },
            { name: "1 km run", sets: "@ race pace" },
            { name: "Wall balls", sets: "50" },
          ],
          "Half volume, full intensity. Last hard session before the race. Finish feeling like you could do it twice.",
          8,
        ),
      },
      { focus: "Shakeout", pm: shakeoutRun(5) },
      { focus: "Long Z2 (short)", am: longRun(12) },
      { focus: "Push (light) + Recovery", am: liftSession("Push (light)", DELOAD_PUSH, { duration: "35 min" }), pm: recoveryCardio(30) },
    ],
  }),

  buildWeek(P, {
    start: "2026-12-14",
    type: "race",
    vdot: V,
    focus: "RACE WEEK · Hyrox Thu Dec 17",
    notes:
      "Nothing creates fatigue this week. Monday and Tuesday keep the legs awake; Wednesday is almost nothing. Thursday you race. Friday–Sunday is recovery — the 2027 season starts Monday Dec 21 with a reset week.",
    days: [
      {
        focus: "Activation + Easy Z2 + strides",
        am: { kind: "lift", title: "Light full body (activation only)", duration: "25 min", notes: "Light weights, no failure, no new movements." },
        pm: stridesRun(6, 4),
      },
      {
        focus: "Race-sharp openers",
        pm: workout("Openers", 6, "3 km easy · 3 × 1 min @ sub-4:00/km / 2 min jog · 4 strides · easy home", {
          notes: "Feel fast, not fit. Done in 35 min.",
        }),
      },
      { focus: "Mobility + Shakeout", am: mobility(15, "Hips, ankles, T-spine. Lay out race kit."), pm: shakeoutRun(3) },
      {
        focus: "RACE DAY · Hyrox · Sub-60",
        am: raceSession(
          "RACE · Hyrox Pro · Sub-60:00",
          8,
          "Runs 1–3 at 4:05, not faster — you'll be grateful at the lunges. SkiErg: efficient, don't blow up. Sled: lean in, grind. Burpees: rhythm. Row: lats. Carry: tall. Lunges: brace. Wall balls: sets of 15–20, short breaks. Last km is everything you have.",
        ),
        pm: recoveryCardio(15, "Easy cool-down spin or walk. Protein + carbs within the hour."),
      },
      { focus: "Post-race recovery", pm: { kind: "recovery", title: "Walk, eat, celebrate", duration: "30–45 min", notes: "Rest is the workout. Easy walk if the legs want to move." } },
      { focus: "Recovery run (optional)", am: shakeoutRun(5, "Only if the legs feel good — otherwise walk. Zero pressure.") },
      { focus: "Rest", pm: rest("Rest", "Full rest or light mobility. Well earned.") },
    ],
  }),
];

