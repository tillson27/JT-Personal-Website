import { buildWeek, type BuiltWeek } from "../build";
import {
  FIN_PUSH_A,
  FIN_SHIN,
  LEGS_RUN,
  UPPER_PULL_RUN,
  UPPER_PUSH_RUN,
  cruiseKm,
  easyRun,
  fiveKTimeTrial,
  hillSprints,
  liftSession,
  longRun,
  mobility,
  raceSession,
  recoveryCardio,
  recoveryRun,
  rest,
  shakeoutRun,
  steadyMp,
  stridesRun,
  swim,
  tempoRun,
  thresholdCruise,
  vo2Reps,
  workout,
} from "../library";
import { HYPO_HALF_DATE } from "../races";

/*
 * Phase 1 — Reset (Dec 21 → Jan 3) and Phase 2 — Half build (Jan 4 → Feb 28).
 * Threshold is the limiter for a half, so it's the backbone: one cruise /
 * tempo session every week, a VO2 touch every other week, and goal-pace
 * ({HMG}, 3:47/km) only in race-sim weeks. Paces come from current VDOT.
 * Calgary winter: every quality day has a treadmill fallback (1% incline).
 */

const RESET = "reset";
const HALF = "half";

const upperPull = () => liftSession("Upper · pull", UPPER_PULL_RUN, { duration: "40 min", finisher: FIN_SHIN });
const upperPush = () => liftSession("Upper · push", UPPER_PUSH_RUN, { duration: "40 min", finisher: FIN_PUSH_A });
const legsRun = (note?: string) => liftSession("Legs · run strength", LEGS_RUN, { duration: "45 min", notes: note });
const easySwim = () =>
  swim("Easy swim (optional)", 2000, "400 easy · 8 × 100 pull @ steady / 15s · 400 kick w/ fins · 400 easy", "Keeps the swim feel alive for July without costing the run. Skip freely.");

const ICE = " Icy? Treadmill at 1% — same paces.";

export const resetWeeks: BuiltWeek[] = [
  buildWeek(RESET, {
    start: "2026-12-21",
    type: "recovery",
    vdot: 55,
    focus: "Reset · easy only · 40 km",
    notes:
      "Hyrox is done. One week of easy running, light lifting and zero structure. Christmas Friday is off. If anything is niggling from the race, this is the week to deal with it — don't carry it into January.",
    days: [
      { focus: "Mobility", am: mobility(30) },
      { focus: "Easy Z2", pm: easyRun(7) },
      { focus: "Easy Z2 + Legs (light)", am: easyRun(8), pm: legsRun("RPE 6 — reintroduce the pattern only.") },
      { focus: "Easy Z2 + Upper pull", am: easyRun(6), pm: upperPull() },
      { focus: "Christmas · off", pm: rest("Off", "Merry Christmas. Walk if you want to.") },
      { focus: "Long Z2", am: longRun(13) },
      { focus: "Easy Z2 + Upper push", am: easyRun(6), pm: upperPush() },
    ],
  }),

  buildWeek(RESET, {
    start: "2026-12-28",
    type: "base",
    vdot: 55,
    focus: "Base · hill sprints + strides · 55 km",
    notes:
      "Back to a normal week, still no workouts. Hill sprints build power and tendon stiffness at almost no aerobic cost — the perfect bridge into the threshold block. Long run back to 17 km.",
    days: [
      { focus: "Easy Z2 + Upper pull", am: easyRun(8), pm: upperPull() },
      { focus: "Hill sprints", pm: hillSprints(8, 8) },
      { focus: "Easy Z2 + strides + Legs", am: stridesRun(9, 6), pm: legsRun() },
      { focus: "Easy Z2", pm: easyRun(8) },
      { focus: "New Year's Day · easy", am: easyRun(5, "Easy New Year's run. Optional swim after.") },
      { focus: "Long Z2", am: longRun(17) },
      { focus: "Upper push + recovery", am: upperPush(), pm: recoveryCardio(30) },
    ],
  }),
];

export const halfWeeks: BuiltWeek[] = [
  buildWeek(HALF, {
    start: "2027-01-04",
    type: "threshold",
    vdot: 55.5,
    focus: "Threshold · 4 × 2 km cruise · 58 km",
    notes:
      "Half build week 1 of 8. Two quality days: Tuesday cruise intervals, Thursday steady marathon-pace work. Everything else is easy. This is the shape of every week until the race — learn it.",
    days: [
      { focus: "Easy Z2 + Upper pull", am: easyRun(7), pm: upperPull() },
      { focus: "Cruise intervals", pm: cruiseKm(4, 2, 11, "Four 2 km reps at threshold, 2 min jog. Hold the band; don't race it." + ICE) },
      { focus: "Easy Z2 + strides + Legs", am: stridesRun(8, 6), pm: legsRun() },
      { focus: "Steady MP", pm: steadyMp(10, 6) },
      { focus: "Off / easy swim", am: easySwim() },
      { focus: "Long Z2", am: longRun(17) },
      { focus: "Recovery run + Upper push", am: recoveryRun(5), pm: upperPush() },
    ],
  }),

  buildWeek(HALF, {
    start: "2027-01-11",
    type: "vo2",
    vdot: 55.5,
    focus: "VO2 · 6 × 1 km + tempo · 60 km",
    notes:
      "Top-end week. 6 × 1 km at I-pace lifts the ceiling; Thursday's 25-min tempo keeps threshold ticking. Saturday's long run finishes at marathon pace — the first taste of running fast on tired legs.",
    days: [
      { focus: "Easy Z2 + Upper pull", am: easyRun(7), pm: upperPull() },
      { focus: "VO2 1 km repeats", pm: vo2Reps(6, 1000, 11, "6 × 1 km at I-pace, 2:30 jog. Track or treadmill." + ICE) },
      { focus: "Easy Z2 + strides + Legs", am: stridesRun(8, 6), pm: legsRun() },
      { focus: "Tempo 25 min", pm: tempoRun(10, 25) },
      { focus: "Off / easy swim", am: easySwim() },
      {
        focus: "Long run · MP finish",
        am: workout("Long run · MP finish", 19, "15 km Z2 · 4 km @ {M}", { pace: "E", duration: "100 min", notes: "Practise the gel you'll race with at the start of the MP section." }),
      },
      { focus: "Recovery run + Upper push", am: recoveryRun(5), pm: upperPush() },
    ],
  }),

  buildWeek(HALF, {
    start: "2027-01-18",
    type: "threshold",
    vdot: 56,
    focus: "Threshold · 3 × 3 km · 63 km",
    notes:
      "Longest threshold reps yet. 3 × 3 km is about 35 minutes at LT — the dose that moves your half time most. Thursday's steady MP run is aerobic support, not a second hard day; keep it honest.",
    days: [
      { focus: "Easy Z2 + Upper pull", am: easyRun(8), pm: upperPull() },
      { focus: "Cruise intervals · 3 × 3 km", pm: cruiseKm(3, 3, 13, "3 min jog between. The third rep is the workout." + ICE) },
      { focus: "Easy Z2 + strides + Legs", am: stridesRun(9, 6), pm: legsRun() },
      { focus: "Steady MP", pm: steadyMp(10, 6) },
      { focus: "Off / easy swim", am: easySwim() },
      { focus: "Long Z2", am: longRun(19) },
      { focus: "Recovery run + Upper push", am: recoveryRun(4), pm: upperPush() },
    ],
  }),

  buildWeek(HALF, {
    start: "2027-01-25",
    type: "deload",
    vdot: 56,
    focus: "Deload + 5 km time trial · 50 km",
    notes:
      "Lighter week ending in a 5 km time trial on Saturday. The result resets the VDOT for the last four weeks — run it properly. Rough guide: 17:40 or faster means you're on track for sub-1:20 (VDOT ≈ 57+).",
    days: [
      { focus: "Easy Z2 + Upper pull", am: easyRun(7), pm: upperPull() },
      { focus: "Easy Z2 + strides", pm: stridesRun(8, 6) },
      { focus: "Easy Z2 + Legs (light)", am: easyRun(7), pm: legsRun("RPE 6 — time trial on Saturday.") },
      { focus: "Shakeout + strides", pm: stridesRun(5, 4, "Short and sharp. Keep the legs fresh for Saturday.") },
      { focus: "Off", pm: rest("Off", "Hydrate, sleep. Time trial tomorrow.") },
      { focus: "5 km TIME TRIAL", am: fiveKTimeTrial() },
      { focus: "Easy long + Upper push", am: longRun(13, "Easy and relaxed — just volume the day after the TT."), pm: upperPush() },
    ],
  }),

  buildWeek(HALF, {
    start: "2027-02-01",
    type: "race-sim",
    vdot: 56.5,
    focus: "Race sim · 2 × 6 km @ goal pace · 64 km",
    notes:
      "First goal-pace session: Saturday's long run includes 2 × 6 km at 3:47/km. That's 12 km at race pace — if it feels controlled, sub-1:20 is real. Tuesday is a short VO2 session to keep the top end sharp.",
    days: [
      { focus: "Easy Z2 + Upper pull", am: easyRun(8), pm: upperPull() },
      { focus: "VO2 · 5 × 1 km", pm: vo2Reps(5, 1000, 10, "Short and crisp — Saturday is the priority." + ICE) },
      { focus: "Easy Z2 + strides + Legs", am: stridesRun(9, 6), pm: legsRun() },
      { focus: "Threshold cruise", pm: thresholdCruise(3, 10, 10) },
      { focus: "Off / easy swim", am: easySwim() },
      {
        focus: "Long run · 2 × 6 km @ goal pace",
        am: workout("Long run · 2 × 6 km @ goal HMP", 20, "3 km easy · 6 km @ {HMG} · 3 min jog · 6 km @ {HMG} · 4 km easy", {
          pace: "HMG",
          duration: "95 min",
          zone: "HR 165–172 late in reps",
          notes: "Race shoes, race gel, race breakfast. If the second rep falls apart, it's a fuelling or pacing lesson, not a fitness verdict." + ICE,
        }),
      },
      { focus: "Recovery run + Upper push", am: recoveryRun(7), pm: upperPush() },
    ],
  }),

  buildWeek(HALF, {
    start: "2027-02-08",
    type: "threshold",
    vdot: 57,
    focus: "Peak · 5 × 2 km + 10 km @ goal pace · 66 km",
    notes:
      "The biggest week of the half build. Tuesday's 5 × 2 km is the threshold peak. Saturday is the key session: 10 km at goal pace inside a 16 km run. Sunday's easy long run on tired legs is marathon groundwork.",
    days: [
      { focus: "Easy Z2 + Upper pull", am: easyRun(7), pm: upperPull() },
      { focus: "Cruise · 5 × 2 km", pm: cruiseKm(5, 2, 14, "Peak threshold session. Even splits; last rep no faster than the band." + ICE) },
      { focus: "Easy Z2 + strides + Legs (light)", am: stridesRun(8, 6), pm: legsRun("RPE 6 — Saturday matters more.") },
      { focus: "Easy Z2", pm: easyRun(6) },
      { focus: "Off", pm: rest("Off", "Full rest before the key session.") },
      {
        focus: "KEY · 10 km @ goal pace",
        am: workout("10 km @ goal HMP", 16, "3 km easy · 10 km @ {HMG} · 3 km easy", {
          pace: "HMG",
          duration: "75 min",
          zone: "HR 165–172",
          notes: "The dress rehearsal. Race kit. If this is controlled, you're ready." + ICE,
        }),
      },
      { focus: "Easy long + Upper push", am: longRun(15, "Easy, tired legs. This is where marathon fitness starts."), pm: upperPush() },
    ],
  }),

  buildWeek(HALF, {
    start: "2027-02-15",
    type: "taper",
    vdot: 57,
    focus: "Taper · 4 × 2 km + goal-pace touch · 56 km",
    notes:
      "Volume down ~15%, intensity kept. Shorter threshold session, a 3 km goal-pace touch on Thursday, normal long run. Lifting goes to one light session after this week.",
    days: [
      { focus: "Easy Z2 + Upper pull", am: easyRun(7), pm: upperPull() },
      { focus: "Cruise · 4 × 2 km", pm: cruiseKm(4, 2, 12) },
      { focus: "Easy Z2 + strides + Legs (light)", am: stridesRun(8, 6), pm: legsRun("RPE 6, half the sets. Last legs session before the race.") },
      { focus: "Goal-pace touch", pm: workout("3 km @ goal HMP", 8, "3 km easy · 3 km @ {HMG} · 2 km easy", { pace: "HMG" }) },
      { focus: "Off", pm: rest() },
      { focus: "Long Z2", am: longRun(15) },
      { focus: "Recovery run + Upper push (light)", am: recoveryRun(6), pm: upperPush() },
    ],
  }),

  buildWeek(HALF, {
    start: "2027-02-22",
    type: "race",
    vdot: 57,
    focus: `RACE WEEK · Hypothermic Half · Sun ${HYPO_HALF_DATE.slice(8)} Feb`,
    notes:
      "Freshen up. Tuesday's 3 × 1 km at goal pace is the last workout. Check the weather Thursday: below −15 °C or icy, adjust the goal by feel (cold costs ~1–2%). Race at 10:00 — breakfast by 7:00.",
    days: [
      { focus: "Easy Z2 + Upper (light)", am: easyRun(6), pm: liftSession("Upper (light)", UPPER_PULL_RUN, { duration: "30 min", notes: "2 sets each, RPE 6." }) },
      { focus: "Sharpener", pm: workout("3 × 1 km @ goal HMP", 7, "2 km easy · 3 × 1 km @ {HMG} / 2 min jog · 2 km easy", { pace: "HMG" }) },
      { focus: "Easy Z2", pm: easyRun(5) },
      { focus: "Easy + strides", pm: stridesRun(4, 4) },
      { focus: "Off", pm: rest("Off", "Carb up: 8–10 g/kg today and tomorrow. Lay out cold-weather kit.") },
      { focus: "Shakeout", am: shakeoutRun(3, "15 min + 3 strides. Course recce if you can.") },
      {
        focus: "RACE · Hypothermic Half · sub-1:20",
        am: raceSession(
          "RACE · Hypothermic Half · sub-1:20",
          21.1,
          "Target 3:47/km. Km 1–3 at 3:50 (it'll feel slow — good). Settle at 3:47 through 15 km. From 15 km, race. Gel at 35 min. Warm-up: 2 km easy + 4 strides by 9:45; keep layers on until the gun.",
          "HMG",
        ),
        pm: recoveryCardio(20, "Easy walk. Eat. The marathon block starts tomorrow — but gently."),
      },
    ],
  }),
];

