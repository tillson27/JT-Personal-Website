import { buildWeek, type BuiltWeek } from "../build";
import {
  FIN_SHIN,
  FULL_BODY_MAINT,
  bike,
  cruiseKm,
  easyRun,
  liftSession,
  longRun,
  mediumLong,
  mobility,
  raceSession,
  recoveryRun,
  rest,
  shakeoutRun,
  stridesRun,
  swim,
  tempoRun,
  vo2Reps,
  workout,
} from "../library";

/*
 * Phase 3 — Marathon build (Mar 1 → May 2) and Phase 4 — Recovery (May 3 → 16).
 * Peaks at ~86 km. Adds a midweek medium-long run, grows the long run to 35 km,
 * and puts goal marathon pace ({MG}, 4:02/km) inside the long runs. Lifting
 * drops to one full-body maintenance session plus daily shin insurance.
 * VDOT 57.5 is the plan — reset it from the actual Hypothermic Half result.
 */

const M = "marathon";
const REC = "post-vancouver";
const V = 57.5;

const maint = () =>
  liftSession("Full body · maintenance", FULL_BODY_MAINT, {
    duration: "40 min",
    finisher: FIN_SHIN,
    notes: "Hold strength, build none. RPE 7 max. Never the day before a long run or key session.",
  });

const mpLong = (km: number, mgKm: number, notes?: string) =>
  workout(`Long run · ${mgKm} km @ goal MP`, km, `${km - mgKm - 2} km Z2 · ${mgKm} km @ {MG} · 2 km easy`, {
    pace: "MG",
    duration: `${Math.round(km * 4.6)} min`,
    notes:
      notes ??
      "Race rehearsal: race shoes, race breakfast, a gel every 25–30 min from the start of the MP block (60–90 g carbs/hr). Even splits — the last MP km should be the same as the first.",
  });

export const marathonWeeks: BuiltWeek[] = [
  buildWeek(M, {
    start: "2027-03-01",
    type: "recovery",
    vdot: V,
    focus: "Post-half recovery · easy only · 55 km",
    notes:
      "Seven days of easy running after the half. No quality until next week. Send the Hypothermic Half result to Claude so the VDOT (and every pace) is reset from real data before Tuesday's session next week.",
    days: [
      { focus: "Off · mobility", am: mobility(30, "Day after the race. Walk and mobility only.") },
      { focus: "Recovery run", pm: recoveryRun(6) },
      { focus: "Easy Z2", pm: easyRun(8) },
      { focus: "Easy Z2 + strides", pm: stridesRun(9, 6) },
      { focus: "Easy Z2 + maintenance lift", am: easyRun(6), pm: maint() },
      { focus: "Long Z2", am: longRun(16) },
      { focus: "Easy Z2", am: easyRun(10) },
    ],
  }),

  buildWeek(M, {
    start: "2027-03-08",
    type: "threshold",
    vdot: V,
    focus: "Threshold · 3 × 3 km + medium-long · 66 km",
    notes:
      "Marathon block week 1 of 8. New shape: Tuesday threshold, Wednesday medium-long, Saturday long. The medium-long run is the marathon-specific addition — easy pace, real distance.",
    days: [
      { focus: "Easy Z2 + maintenance lift", am: easyRun(7), pm: maint() },
      { focus: "Cruise · 3 × 3 km", pm: cruiseKm(3, 3, 12) },
      { focus: "Medium-long", pm: mediumLong(14) },
      { focus: "Easy Z2 + strides", pm: stridesRun(8, 6) },
      { focus: "Off", pm: rest() },
      { focus: "Long Z2", am: longRun(20) },
      { focus: "Recovery run", am: recoveryRun(5) },
    ],
  }),

  buildWeek(M, {
    start: "2027-03-15",
    type: "race-sim",
    vdot: V,
    focus: "Race sim · 26 km with 12 @ goal MP · 72 km",
    notes:
      "First long run with a big goal-pace block: 12 km at 4:02/km. Treat it like a race day — same breakfast, same gels, same shoes. This is where you find out what your gut tolerates.",
    days: [
      { focus: "Easy Z2 + maintenance lift", am: easyRun(7), pm: maint() },
      { focus: "Cruise · 4 × 2 km", pm: cruiseKm(4, 2, 12) },
      { focus: "Medium-long", pm: mediumLong(15) },
      { focus: "Easy Z2 + strides", pm: stridesRun(8, 6) },
      { focus: "Off", pm: rest("Off", "Carb up a little tonight — 7 g/kg.") },
      { focus: "KEY · 26 km w/ 12 @ goal MP", am: mpLong(26, 12) },
      { focus: "Recovery run", am: recoveryRun(4) },
    ],
  }),

  buildWeek(M, {
    start: "2027-03-22",
    type: "vo2",
    vdot: V,
    focus: "VO2 · 5 × 1200 + tempo · 78 km",
    notes:
      "Top-end touch inside the marathon build — 5 × 1200 m at I-pace keeps the engine big so MP feels relatively easier. Thursday's tempo plus a 28 km long run make this a big week. Sunday is fully off.",
    days: [
      { focus: "Easy Z2 + maintenance lift", am: easyRun(8), pm: maint() },
      { focus: "VO2 · 5 × 1200 m", pm: vo2Reps(5, 1200, 12) },
      { focus: "Medium-long", pm: mediumLong(16) },
      { focus: "Tempo 30 min", pm: tempoRun(10, 30) },
      { focus: "Shakeout", pm: shakeoutRun(4) },
      {
        focus: "Long run · MP finish",
        am: workout("Long run · 28 km, MP finish", 28, "23 km Z2 · 5 km @ {M}", { pace: "E", duration: "150 min", notes: "Fuel 60–90 g/hr. The last 5 km at MP on tired legs is the marathon in miniature." }),
      },
      { focus: "Off", pm: rest() },
    ],
  }),

  buildWeek(M, {
    start: "2027-03-29",
    type: "deload",
    vdot: V,
    focus: "Deload · absorb · 62 km",
    notes:
      "~20% down before the two biggest weeks of the year. One light threshold session, a shorter long run. If HRV or resting HR is off, cut Thursday.",
    days: [
      { focus: "Easy Z2 + maintenance lift", am: easyRun(7), pm: maint() },
      { focus: "Light threshold", pm: workout("4 × 1 km @ T", 9, "2 km WU · 4 × 1 km @ {T} / 90s jog · 2 km CD", { pace: "T" }) },
      { focus: "Medium-long (short)", pm: mediumLong(12) },
      { focus: "Easy Z2 + strides", pm: stridesRun(8, 6) },
      { focus: "Off", pm: rest() },
      { focus: "Long Z2", am: longRun(20) },
      { focus: "Easy Z2", am: easyRun(6) },
    ],
  }),

  buildWeek(M, {
    start: "2027-04-05",
    type: "race-sim",
    vdot: V,
    focus: "Race sim · 32 km with 20 @ goal MP · 84 km",
    notes:
      "The session of the cycle. 20 km at 4:02/km inside a 32 km run. Nail it and 2:50 is genuinely on. Taper the two days before it like a mini-race. Sunday is off.",
    days: [
      { focus: "Easy Z2 + maintenance lift", am: easyRun(8), pm: maint() },
      { focus: "Cruise · 4 × 2 km", pm: cruiseKm(4, 2, 13) },
      { focus: "Medium-long", pm: mediumLong(17) },
      { focus: "Easy Z2 + strides", pm: stridesRun(9, 6) },
      { focus: "Shakeout", pm: shakeoutRun(5, "Carb load: 8 g/kg today.") },
      { focus: "KEY · 32 km w/ 20 @ goal MP", am: mpLong(32, 20, "The big one. Exact race-day routine. Gel every 25 min from km 8. If MP slips by more than 5 s/km after 15 km, back off to 4:10 and finish — the volume still counts.") },
      { focus: "Off", pm: rest("Off", "Recover hard: protein, carbs, sleep.") },
    ],
  }),

  buildWeek(M, {
    start: "2027-04-12",
    type: "threshold",
    vdot: V,
    focus: "PEAK · 86 km · 35 km long run",
    notes:
      "Peak week. 35 km long run (easy, last 8 at marathon pace) is the longest run before Vancouver. After Saturday, every week gets easier. Protect sleep above everything.",
    days: [
      { focus: "Easy Z2 + maintenance lift", am: easyRun(8), pm: maint() },
      { focus: "Cruise · 3 × 3 km", pm: cruiseKm(3, 3, 13) },
      { focus: "Medium-long", pm: mediumLong(16) },
      { focus: "Easy Z2", pm: easyRun(8) },
      { focus: "Shakeout", pm: shakeoutRun(6) },
      {
        focus: "PEAK long · 35 km",
        am: workout("Peak long run · 35 km", 35, "27 km Z2 · 8 km @ {M}", { pace: "E", duration: "180 min", notes: "Longest run of the build. Fuel 60–90 g/hr from 30 min. Run the last 8 at MP only if the first 27 felt easy." }),
      },
      { focus: "Off", pm: rest() },
    ],
  }),

  buildWeek(M, {
    start: "2027-04-19",
    type: "taper",
    vdot: V,
    focus: "Taper · 66 km · last MP rehearsal",
    notes:
      "Volume down ~25%, intensity stays. Saturday's 10 km at goal MP is the last rehearsal. The legs may feel flat mid-week — that's normal in a taper.",
    days: [
      { focus: "Easy Z2 + maintenance (light)", am: easyRun(7), pm: liftSession("Full body (light)", FULL_BODY_MAINT, { duration: "30 min", notes: "Last lift before the race. 2 sets each, RPE 6." }) },
      { focus: "Threshold · 5 × 1 km", pm: workout("5 × 1 km @ T", 11, "3 km WU · 5 × 1 km @ {T} / 90s jog · 3 km CD", { pace: "T" }) },
      { focus: "Medium-long (short)", pm: mediumLong(13) },
      { focus: "Easy Z2 + strides", pm: stridesRun(8, 6) },
      { focus: "Off", pm: rest() },
      { focus: "22 km w/ 10 @ goal MP", am: mpLong(22, 10, "Last rehearsal. Controlled — finish wanting more.") },
      { focus: "Recovery run", am: recoveryRun(5) },
    ],
  }),

  buildWeek(M, {
    start: "2027-04-26",
    type: "race",
    vdot: V,
    focus: "RACE WEEK · BMO Vancouver Marathon · Sun May 2",
    notes:
      "Freshen up. Tuesday's 3 × 1.6 km at goal MP is the last workout. Carb load Thursday–Saturday (8–10 g/kg/day). Vancouver has real hills — run them by effort, not pace, and check the current course map for where they fall.",
    days: [
      { focus: "Easy Z2", pm: easyRun(6) },
      { focus: "Sharpener", pm: workout("3 × 1.6 km @ goal MP", 8, "2 km easy · 3 × 1.6 km @ {MG} / 2 min jog · 1 km easy", { pace: "MG" }) },
      { focus: "Easy Z2", pm: easyRun(6) },
      { focus: "Easy + strides", pm: stridesRun(5, 4) },
      { focus: "Travel · off", pm: rest("Travel / off", "Carb load continues. Expo Fri–Sat — get in and out, stay off your feet.") },
      { focus: "Shakeout", am: shakeoutRun(3, "15 min + 3 strides. Lay out everything tonight.") },
      {
        focus: "RACE · Vancouver Marathon · 2:50",
        am: raceSession(
          "RACE · BMO Vancouver Marathon · 2:50 (4:02/km)",
          42.2,
          "Km 1–5 at 4:05–4:08 (crowds and hills — bank nothing). Settle at 4:02 by km 8. Climbs by effort, descents relaxed. Halfway ~1:25:15. Gel every 25 min, water every station. Km 30–35 hold form; from 35, race. Sub-3 is the floor — never chase lost seconds.",
          "MG",
        ),
      },
    ],
  }),
];

export const postVancouverWeeks: BuiltWeek[] = [
  buildWeek(REC, {
    start: "2027-05-03",
    type: "recovery",
    vdot: V,
    focus: "Recovery · cross-train · 13 km",
    notes:
      "A marathon takes about 3 weeks to fully recover from at the cellular level. No running until Thursday. Swim and spin are welcome. The 70.3 block starts May 17 — arriving fresh matters more than any session this week.",
    days: [
      { focus: "Walk + mobility", am: mobility(20, "Day after. Walk 20–30 min, gentle mobility.") },
      { focus: "Easy swim", am: swim("Easy swim", 1500, "Continuous easy, mix in pull buoy", "Pure recovery — the water is the best place for marathon legs.") },
      { focus: "Easy spin", am: bike("Easy spin", "45 min", "Z1, high cadence (90+), no resistance") },
      { focus: "First run back", pm: recoveryRun(5, "Very easy. Stop if anything hurts.") },
      { focus: "Easy swim", am: swim("Easy swim", 2000, "400 easy · 6 × 200 steady / 20s · 400 easy") },
      { focus: "Easy Z2", am: easyRun(8) },
      { focus: "Easy ride", am: bike("Easy ride", "60 min", "Z1–Z2 outdoors if the weather's good") },
    ],
  }),

  buildWeek(REC, {
    start: "2027-05-10",
    type: "recovery",
    vdot: V,
    focus: "Return · swim/bike/run easy · 27 km",
    notes:
      "Easy volume in all three sports, plus one strength session. Do your bike fit check and open-water wetsuit check this week. Next week: FTP and CSS tests to set the tri block's numbers.",
    days: [
      { focus: "Swim", am: swim("Aerobic swim", 2000, "400 easy · 8 × 150 steady / 20s · 400 easy") },
      { focus: "Easy Z2", pm: easyRun(7) },
      { focus: "Endurance ride", am: bike("Endurance ride", "60 min", "Z2, include 4 × 1 min high cadence") },
      { focus: "Easy Z2 + strides + maintenance", am: stridesRun(8, 4), pm: maint() },
      { focus: "Swim", am: swim("Aerobic swim", 2500, "500 easy · 4 × 300 steady / 30s · 400 pull · 400 easy") },
      { focus: "Easy Z2", am: easyRun(12) },
      { focus: "Long easy ride", am: bike("Long easy ride", "90 min", "Z2 · fuel 60 g/hr — re-train the bike gut") },
    ],
  }),
];

