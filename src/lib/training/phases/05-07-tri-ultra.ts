import { buildWeek, type BuiltWeek, type DaySpec, type WeekSpec } from "../build";
import {
  FIN_SHIN,
  FULL_BODY_MAINT,
  LEGS_TRAIL,
  UPPER_PULL_RUN,
  bike,
  brick,
  cruiseKm,
  easyRun,
  hike,
  liftSession,
  longRun,
  mobility,
  raceSession,
  recoveryRun,
  rest,
  steadyMp,
  stridesRun,
  swim,
  tempoRun,
  thresholdCruise,
  trailRun,
  workout,
} from "../library";
import type { Session, WeekType } from "../types";

/*
 * Phase 5 — IRONMAN 70.3 (May 17 → Jul 25), Phase 6 — recovery (Jul 26 → Aug 8),
 * Phase 7 — Ultra/trail (Aug 9 → Oct 3). Written in full but marked
 * provisional: re-tune at each phase boundary from Garmin data (FTP, CSS,
 * run volume tolerance). Bike numbers are % of the FTP tested in week 1;
 * swim numbers are per 100 m relative to the CSS tested in week 1.
 */

const TRI = "tri";
const SUMMER = "summer-reset";
const ULTRA = "ultra";
const V = 57.5;

const maint = () => liftSession("Full body · maintenance", FULL_BODY_MAINT, { duration: "35 min", finisher: FIN_SHIN });

interface TriParams {
  start: string;
  type: WeekType;
  focus: string;
  notes: string;
  mon: Session;
  tue: Session;
  tueRunKm: number;
  wed: Session;
  thu: [Session, Session];
  fri?: Session;
  sat: Session;
  sun: Session;
  lift?: boolean;
}

/** Standard 70.3 week: swim Mon/Thu(/Fri), bike Tue/Thu/Sat, run Tue/Wed/Sat/Sun. */
function triWeek(p: TriParams): BuiltWeek {
  const days: WeekSpec["days"] = [
    { focus: "Swim" + (p.lift === false ? "" : " + maintenance lift"), am: p.mon, pm: p.lift === false ? undefined : maint() },
    { focus: "Bike quality + easy run", am: p.tue, pm: easyRun(p.tueRunKm, "Easy off-bike legs. HR ≤ 150.") },
    { focus: "Run quality", pm: p.wed },
    { focus: "Swim + endurance ride", am: p.thu[0], pm: p.thu[1] },
    { focus: p.fri ? "Open water / easy swim" : "Off", am: p.fri ?? rest("Off", "Full rest. Three-sport weeks need one.") },
    { focus: "Long ride + brick", am: p.sat },
    { focus: "Long run", am: p.sun },
  ] as [DaySpec, DaySpec, DaySpec, DaySpec, DaySpec, DaySpec, DaySpec];
  return buildWeek(TRI, { start: p.start, type: p.type, vdot: V, focus: p.focus, notes: p.notes, provisional: true, days });
}

const css = (meters: number, main: string, notes?: string) => swim(`Swim · CSS`, meters, main, notes ?? "CSS = critical swim speed from the week-1 test. Hold it, don't sprint the first reps.");
const ows = (title: string, meters: number, main: string) =>
  swim(title, meters, main, "Open water: wetsuit, sighting every 6–8 strokes, practise a deep-water start. Never alone.");
const z2Ride = (duration: string, extra = "") => bike(`Endurance ride · ${duration}`, duration, `Z2 (65–75% FTP), cadence 85–95${extra}`);

export const triWeeks: BuiltWeek[] = [
  triWeek({
    start: "2027-05-17",
    type: "tri",
    focus: "70.3 wk 1 · tests + base",
    notes:
      "Two tests set every number for the next 10 weeks: CSS on Monday (400 m + 200 m time trials) and FTP on Tuesday (20 min all-out × 0.95). Running drops to 35–45 km/week through the tri block — the marathon base carries it.",
    mon: swim("CSS test", 2200, "600 WU · 400 m TT · 6 min easy · 200 m TT · 600 CD", "CSS ≈ 200 / ((T400 − T200) / 100) s per 100 m. Log both times."),
    tue: bike("FTP test", "60 min", "20 min WU incl. 3 × 1 min fast · 5 min easy · 20 min ALL-OUT · 15 min CD", "FTP = 0.95 × avg power of the 20 min. Every bike session keys off this number."),
    tueRunKm: 5,
    wed: thresholdCruise(3, 8, 9),
    thu: [css(2500, "500 WU · 10 × 100 @ CSS / 15s · 500 pull · 500 CD"), z2Ride("60 min")],
    sat: brick("Long ride + brick", "2:00 ride Z2 (fuel 70–80 g/hr)", 3, "15 min run @ easy-steady"),
    sun: longRun(14),
  }),
  triWeek({
    start: "2027-05-24",
    type: "tri",
    focus: "70.3 wk 2 · sweet spot",
    notes: "Sweet-spot work (88–93% FTP) is the biggest bang-for-buck bike stimulus for a 70.3. Long ride to 2:15.",
    mon: css(2800, "600 WU · 12 × 100 @ CSS / 15s · 4 × 100 kick · 600 CD"),
    tue: bike("Sweet spot · 3 × 12 min", "70 min", "15 min WU · 3 × 12 min @ 88–93% FTP / 4 min easy · CD"),
    tueRunKm: 6,
    wed: thresholdCruise(3, 10, 10),
    thu: [swim("Aerobic swim", 2500, "500 WU · 4 × 400 steady / 30s · 400 CD"), z2Ride("75 min")],
    sat: brick("Long ride + brick", "2:15 ride Z2", 4, "20 min run, first 10 min @ {M}"),
    sun: longRun(15),
  }),
  triWeek({
    start: "2027-05-31",
    type: "tri",
    focus: "70.3 wk 3 · race power appears",
    notes: "First race-power blocks on the long ride (75–80% FTP — your 70.3 bike target). Brick run at marathon pace to learn the feel off the bike.",
    mon: css(3000, "600 WU · 5 × 300 @ CSS +3s / 20s · 6 × 50 fast · 400 CD"),
    tue: bike("Sweet spot · 2 × 20 min", "75 min", "15 min WU · 2 × 20 min @ 88–92% FTP / 5 min easy · CD"),
    tueRunKm: 6,
    wed: tempoRun(10, 25),
    thu: [swim("Aerobic swim", 2500, "500 WU · 10 × 150 steady / 20s · 500 CD"), z2Ride("75 min", " · 4 × 5 min high cadence (100+)")],
    sat: brick("Long ride + race-pace brick", "2:30 ride incl. 3 × 15 min @ 75–80% FTP", 5, "25 min run, first 10 @ {M}"),
    sun: longRun(16),
  }),
  triWeek({
    start: "2027-06-07",
    type: "deload",
    focus: "70.3 wk 4 · deload",
    notes: "Absorb week. Shorter everything, technique focus in the pool.",
    mon: swim("Technique swim", 2500, "Drills: catch-up, fingertip drag, 6-kick switch · 8 × 100 smooth"),
    tue: bike("Short openers", "50 min", "Z2 · 4 × 4 min @ 95% FTP / 4 min easy"),
    tueRunKm: 5,
    wed: steadyMp(8, 4),
    thu: [swim("Easy swim", 2000, "Continuous, bilateral breathing"), z2Ride("50 min")],
    sat: brick("Easy ride + brick", "1:45 ride Z2", 3, "15 min easy run"),
    sun: longRun(12),
  }),
  triWeek({
    start: "2027-06-14",
    type: "tri",
    focus: "70.3 wk 5 · build",
    notes: "Back to building. Open water starts Thursday (or Friday if the lake isn't warm enough). Long ride to 2:45 with race-power blocks.",
    mon: css(3200, "600 WU · 15 × 100 @ CSS / 10s · 400 pull · 400 CD"),
    tue: bike("Threshold · 3 × 15 min", "80 min", "15 min WU · 3 × 15 min @ 90% FTP / 5 min easy · CD"),
    tueRunKm: 6,
    wed: cruiseKm(4, 2, 12),
    thu: [ows("Open water", 2000, "10 min easy · 6 × 3 min hard / 1 min easy · sighting practice"), z2Ride("75 min")],
    fri: swim("Easy swim", 1500, "Easy, long strokes"),
    sat: brick("Long ride + race-pace brick", "2:45 ride incl. 2 × 20 min @ 75–80% FTP", 6, "30 min run, first 10 @ {M}"),
    sun: workout("Long run · MP finish", 16, "12 km Z2 · 4 km @ {M}", { pace: "E", duration: "80 min" }),
  }),
  triWeek({
    start: "2027-06-21",
    type: "tri",
    focus: "70.3 wk 6 · biggest volume",
    notes: "Biggest training-hours week (~12 h). 3:00 long ride. Practise race nutrition exactly: 80–90 g carbs/hr on the bike, sodium to taste.",
    mon: css(3200, "600 WU · 8 × 200 @ CSS +2s / 20s · 400 CD"),
    tue: bike("VO2 · 4 × 10 min", "80 min", "15 min WU · 4 × 10 min @ 95–100% FTP / 5 min easy · CD"),
    tueRunKm: 6,
    wed: tempoRun(11, 30),
    thu: [ows("Open water", 2200, "Continuous 1500 at race effort + easy"), z2Ride("90 min")],
    fri: swim("Easy swim", 1500, "Easy, long strokes"),
    sat: brick("Long ride + brick", "3:00 ride incl. 2 × 30 min @ 75–80% FTP", 6, "30 min run @ easy-steady"),
    sun: longRun(18),
  }),
  triWeek({
    start: "2027-06-28",
    type: "race-sim",
    focus: "70.3 wk 7 · RACE SIM Sat Jul 3",
    notes:
      "Saturday is the full rehearsal: 90 km at race power straight into 15 km with the first 10 at race pace. Race kit, race nutrition, race transitions. The long run moves to Wednesday. Sunday is an easy swim only.",
    mon: css(3000, "600 WU · 10 × 150 @ CSS / 15s · 400 CD"),
    tue: bike("Sweet spot · 3 × 8 min", "60 min", "15 min WU · 3 × 8 min @ 90% FTP / 4 min easy · CD"),
    tueRunKm: 6,
    wed: longRun(14, "Easy long run moved from Sunday. Keep it truly easy."),
    thu: [ows("Open water · race sim", 1900, "1900 m continuous at race effort (the 70.3 swim)"), z2Ride("60 min")],
    sat: brick(
      "RACE SIMULATION · 90 km + 15 km",
      "90 km @ 75–80% FTP (race nutrition, aero position)",
      15,
      "15 km run: first 10 km @ {M}, last 5 easy",
      "The confidence session. Log NP, HR drift, run pace and gut response. These numbers set race-day targets.",
    ),
    sun: swim("Recovery swim", 1500, "Easy continuous"),
  }),
  triWeek({
    start: "2027-07-05",
    type: "tri",
    focus: "70.3 wk 8 · peak",
    notes: "Last big week. Long ride with three race-power blocks, a hard threshold run on Wednesday, long run on Sunday. Taper starts next week.",
    mon: css(3200, "600 WU · 4 × 400 @ CSS +2s / 30s · 400 CD"),
    tue: bike("Threshold · 3 × 15 min", "80 min", "15 min WU · 3 × 15 min @ 90–95% FTP / 5 min easy · CD"),
    tueRunKm: 6,
    wed: cruiseKm(3, 3, 12),
    thu: [ows("Open water", 2000, "Race-pace pieces: 4 × 400 / 1 min tread"), z2Ride("75 min")],
    fri: swim("Easy swim", 1500, "Easy"),
    sat: brick("Long ride + brick", "3:00 ride incl. 3 × 20 min @ 75–80% FTP", 4, "20 min run @ {M}"),
    sun: longRun(17),
  }),
  triWeek({
    start: "2027-07-12",
    type: "taper",
    focus: "70.3 wk 9 · taper",
    notes: "Volume down ~30%, race-pace touches stay in all three sports. No lifting from here.",
    lift: false,
    mon: swim("Race-pace swim", 2500, "500 WU · 8 × 100 @ race pace / 20s · 4 × 50 fast · 500 CD"),
    tue: bike("Race-power openers", "60 min", "15 min WU · 3 × 8 min @ 80% FTP / 4 min easy · CD"),
    tueRunKm: 5,
    wed: steadyMp(8, 4),
    thu: [ows("Open water", 1500, "Easy + 4 × 2 min at race effort"), z2Ride("60 min")],
    sat: brick("Shorter ride + brick", "2:00 ride incl. 2 × 15 min @ 75–80% FTP", 3, "15 min run @ {M}"),
    sun: longRun(13),
  }),
  buildWeek(TRI, {
    start: "2027-07-19",
    type: "race",
    vdot: V,
    provisional: true,
    focus: "RACE WEEK · IRONMAN 70.3 Calgary · Sun Jul 25",
    notes:
      "Freshen up. Short race-pace openers in each sport. Bike check-in is usually Saturday — confirm in the athlete guide. Carb up Fri–Sat.",
    days: [
      { focus: "Easy swim", am: swim("Easy swim + speed", 2000, "Easy · 6 × 50 fast / 30s") },
      { focus: "Bike openers + easy run", am: bike("Bike openers", "45 min", "Z2 · 3 × 3 min @ race power"), pm: easyRun(5) },
      { focus: "Run openers", pm: workout("3 × 1 km @ race pace", 6, "2 km easy · 3 × 1 km @ {M} / 2 min jog · 1 km easy", { pace: "M" }) },
      { focus: "Open water", am: ows("Open water openers", 1500, "Easy · 4 × 100 at race effort") },
      { focus: "Travel · off", am: rest("Travel / off", "Bike check, race kit check, nutrition laid out.") },
      { focus: "Openers (all three)", am: brick("Shakeout brick", "20 min easy spin w/ 3 × 30s race power", 2, "10 min easy run"), pm: swim("Shakeout swim", 600, "15 min easy in the race lake if allowed") },
      {
        focus: "RACE · IRONMAN 70.3 Calgary",
        am: raceSession(
          "RACE · IRONMAN 70.3 Calgary",
          21.1,
          "Swim: steady, sight often, find feet. Bike: NP 75–80% FTP — cap the first 20 km at 75%. 80–90 g carbs/hr, drink to thirst + sodium. Run: first 5 km at {M} + 10 s/km, settle into {M}, race from 15 km. Walk the aid stations if needed — it costs less than blowing up.",
          "M",
        ),
      },
    ],
  }),
];

export const summerResetWeeks: BuiltWeek[] = [
  buildWeek(SUMMER, {
    start: "2027-07-26",
    type: "recovery",
    vdot: V,
    provisional: true,
    focus: "Post-70.3 recovery · 13 km",
    notes: "Easy everything. No running until Thursday. The trail block starts Aug 9 — arrive fresh, not sharp.",
    days: [
      { focus: "Walk + mobility", am: mobility(20) },
      { focus: "Easy swim", am: swim("Easy swim", 1500, "Continuous easy") },
      { focus: "Easy spin", am: bike("Easy spin", "45 min", "Z1") },
      { focus: "Recovery run", pm: recoveryRun(5) },
      { focus: "Hike", am: hike("90 min") },
      { focus: "Easy Z2", am: easyRun(8) },
      { focus: "Off", pm: rest() },
    ],
  }),
  buildWeek(SUMMER, {
    start: "2027-08-02",
    type: "base",
    vdot: V,
    provisional: true,
    focus: "Back to trail · 41 km",
    notes: "Re-introduce trail running and eccentric leg strength before the ultra build. Long hike on Sunday is aerobic credit with no impact.",
    days: [
      { focus: "Swim + Legs (trail)", am: swim("Aerobic swim", 2000, "Steady"), pm: liftSession("Legs · trail strength", LEGS_TRAIL, { duration: "45 min", notes: "First week back — RPE 6." }) },
      { focus: "Easy Z2", pm: easyRun(8) },
      { focus: "Trail run", am: trailRun(10, "75 min") },
      { focus: "Easy Z2 + strides + upper", am: stridesRun(8, 6), pm: liftSession("Upper · pull", UPPER_PULL_RUN, { duration: "35 min" }) },
      { focus: "Off", pm: rest() },
      { focus: "Long trail", am: trailRun(15, "2:00") },
      { focus: "Long hike", am: hike("2–3 h", "Hills with a loaded pack (5–6 kg) — the La Cloche pack weight.") },
    ],
  }),
];

const legsTrail = (note?: string) => liftSession("Legs · trail strength", LEGS_TRAIL, { duration: "45 min", notes: note });
const upperPull = () => liftSession("Upper · pull", UPPER_PULL_RUN, { duration: "35 min", finisher: FIN_SHIN });
const vert = (title: string, km: number, intervals: string, notes: string) =>
  workout(title, km, intervals, { zone: "HR 160–172 on the climbs", duration: "70 min", notes });

export const ultraWeeks: BuiltWeek[] = [
  buildWeek(ULTRA, {
    start: "2027-08-09",
    type: "ultra",
    vdot: V,
    provisional: true,
    focus: "Ultra build 1 · back-to-backs begin · ~59 km",
    notes:
      "La Cloche is about time on feet over rough rock, not speed. Saturday/Sunday back-to-backs teach the legs to work tired. Eat on every run over 90 minutes — this block is gut training as much as leg training.",
    days: [
      { focus: "Mobility + Legs (trail)", am: mobility(20), pm: legsTrail() },
      { focus: "Trail easy + hill strides", pm: trailRun(10, "70 min", "Easy trail + 6 × 15s uphill strides.") },
      { focus: "Vert · uphill threshold", pm: vert("Uphill threshold · 6 × 4 min", 10, "Easy to a long hill · 6 × 4 min uphill @ threshold effort / jog down", "Climbing strength at threshold. Run if you can hold form, power-hike if you can't — both count.") },
      { focus: "Easy Z2 + upper", am: easyRun(8), pm: upperPull() },
      { focus: "Off", pm: rest() },
      { focus: "Long trail · 2:45", am: trailRun(21, "2:45", "Rocky, technical if possible. Eat 60 g carbs/hr from minute 30. Practise walking the steep bits.") },
      { focus: "Back-to-back · 1:15", am: trailRun(10, "1:15", "On yesterday's legs. Easy. This is the adaptation.") },
    ],
  }),
  buildWeek(ULTRA, {
    start: "2027-08-16",
    type: "ultra",
    vdot: V,
    provisional: true,
    focus: "Ultra build 2 · headlamp + longer B2B · ~71 km",
    notes: "Longer back-to-backs. Saturday finishes in the dark with a headlamp — La Cloche may too. Test the filter and soft flasks on Sunday.",
    days: [
      { focus: "Mobility + Legs (trail)", am: mobility(20), pm: legsTrail() },
      { focus: "Trail easy + hill strides", pm: trailRun(10, "70 min") },
      { focus: "Vert · longer climbs", pm: vert("Uphill threshold · 5 × 6 min", 11, "Easy to a long hill · 5 × 6 min uphill @ threshold effort / jog down", "Longer reps. Practise efficient power-hiking on the steepest pitches.") },
      { focus: "Easy Z2 + upper", am: easyRun(8), pm: upperPull() },
      { focus: "Off", pm: rest() },
      { focus: "Long trail · 3:30 (finish at dusk)", am: trailRun(28, "3:30", "Start late enough that the last 45 min is by headlamp. Practise footing on rock in low light.") },
      { focus: "Back-to-back · 1:45", am: trailRun(14, "1:45", "Carry the full La Cloche water setup and refill from a stream with the filter.") },
    ],
  }),
  buildWeek(ULTRA, {
    start: "2027-08-23",
    type: "ultra",
    vdot: V,
    provisional: true,
    focus: "Ultra peak · full gear rehearsal · ~79 km",
    notes:
      "Peak week. Saturday is the full La Cloche rehearsal: 4.5 h with the exact pack, food, filter, headlamp and clothing you'll carry. Anything that chafes, bounces or upsets your gut, fix it this week.",
    days: [
      { focus: "Mobility + Legs (trail)", am: mobility(20), pm: legsTrail("Last heavy legs session. RPE 7.") },
      { focus: "Trail easy + hill strides", pm: trailRun(10, "70 min") },
      { focus: "Vert · power-hike + run", pm: vert("Climb repeats · 4 × 10 min", 12, "4 × 10 min climbing: 5 min run / 5 min power-hike @ threshold effort / easy down", "Race-specific: alternate running and hiking the way you will on the ridges.") },
      { focus: "Easy Z2 + upper", am: easyRun(8), pm: upperPull() },
      { focus: "Off", pm: rest() },
      { focus: "FULL GEAR REHEARSAL · 4:30", am: trailRun(33, "4:30", "Exact race kit, pack and food. Eat 60–80 g carbs/hr. Note what's left in the pack at the end — that's your margin.", "Full gear rehearsal · 4:30") },
      { focus: "Back-to-back · 2:00", am: trailRun(16, "2:00", "Easy. The last big day before the taper.") },
    ],
  }),
  buildWeek(ULTRA, {
    start: "2027-08-30",
    type: "taper",
    vdot: V,
    provisional: true,
    focus: "Taper begins · ~56 km",
    notes:
      "The 10-day taper starts Wednesday. Volume drops, a little intensity stays. Thursday's dusk run is the last headlamp practice. Finalise logistics: permits, car shuttle (none needed — it's a loop), emergency plan, someone tracking you.",
    days: [
      { focus: "Legs (light)", am: legsTrail("RPE 6, half the sets. Last strength session.") },
      { focus: "Easy Z2", pm: easyRun(10) },
      { focus: "Short climbs", pm: vert("Uphill · 5 × 3 min", 10, "Easy · 5 × 3 min uphill @ threshold effort / jog down", "Sharp, short, done.") },
      { focus: "Headlamp run", pm: trailRun(8, "55 min", "Dusk-to-dark. Final low-light practice.") },
      { focus: "Off", pm: rest() },
      { focus: "Trail · 2:30", am: trailRun(20, "2:30", "Comfortable. Full pack once more.") },
      { focus: "Easy Z2", am: easyRun(8) },
    ],
  }),
  buildWeek(ULTRA, {
    start: "2027-09-06",
    type: "race",
    vdot: V,
    provisional: true,
    focus: "RACE WEEK · La Cloche Silhouette · Sat Sep 11",
    notes:
      "Freshen up and travel. Daylight is about 6:55–19:35 in mid-September; start at first light with the headlamp anyway. Leave your route plan and expected check-in times with someone. Carry the filter, a light shell and an emergency blanket.",
    days: [
      { focus: "Off", pm: rest("Off", "Pack list review. Food laid out by hour.") },
      { focus: "Easy Z2 + strides", pm: stridesRun(8, 4) },
      { focus: "Trail openers", pm: trailRun(8, "50 min", "Easy trail + 4 × 2 min uphill at steady effort.") },
      { focus: "Easy Z2", pm: easyRun(6) },
      { focus: "Travel to Killarney", am: rest("Travel", "Drive in, check trailhead, early night. Carb up.") },
      {
        focus: "LA CLOCHE SILHOUETTE · ~78 km",
        am: raceSession(
          "LA CLOCHE SILHOUETTE · single-day loop",
          78,
          "Start at first light. Hike every steep climb from the first hour. Eat 250–300 kcal/hr on a timer, not on feel. Filter at every good lake. The quartzite ridges are slow and technical — budget time, not pace. Check-in with your contact at planned points. Getting out safely beats finishing fast.",
        ),
      },
      { focus: "Recovery", pm: { kind: "recovery", title: "Walk, eat, sleep", duration: "as needed", notes: "Gentle walk. Big meals. Compression if you have it." } },
    ],
  }),
  buildWeek(ULTRA, {
    start: "2027-09-13",
    type: "recovery",
    vdot: V,
    provisional: true,
    focus: "Recovery · no running Mon–Wed · ~19 km",
    notes:
      "Two weeks between La Cloche and the backyard. This first week is recovery only. Watch HRV and resting HR — if they're not back to baseline by Friday, the backyard becomes a 3–4 loop fun run.",
    days: [
      { focus: "Walk + mobility", am: mobility(20, "Walk 30 min, gentle mobility.") },
      { focus: "Easy swim", am: swim("Easy swim", 1500, "Continuous easy") },
      { focus: "Easy spin", am: bike("Easy spin", "45 min", "Z1") },
      { focus: "First run back", pm: recoveryRun(5) },
      { focus: "Easy swim", am: swim("Easy swim", 1500, "Easy") },
      { focus: "Easy Z2", am: easyRun(8) },
      { focus: "Easy Z2", am: easyRun(6) },
    ],
  }),
  buildWeek(ULTRA, {
    start: "2027-09-20",
    type: "race",
    vdot: V,
    provisional: true,
    focus: "RACE WEEK · Backyard Ultra · Sat Sep 25",
    notes:
      "Rehearse the rhythm on Tuesday: two 6.7 km loops at backyard pace with a full stop between. On race day, finish each loop in ~45–50 min, then sit, eat, reset. Go loop by loop. Stopping at 6–8 yards (40–54 km) is a win this close to La Cloche.",
    days: [
      { focus: "Easy Z2", pm: easyRun(8) },
      {
        focus: "Backyard rehearsal",
        pm: workout("Backyard rehearsal · 2 yards", 13, "2 × 6.7 km @ {BY}, finishing each in ~45 min · rest to the top of the hour between", {
          pace: "BY",
          duration: "2 × 60 min",
          notes: "Practise the between-loop routine: drink, eat 200–300 kcal, shoes/socks check, back on the line with 2 min to spare.",
        }),
      },
      { focus: "Easy Z2 (HRV gate)", pm: easyRun(6, "Only if HRV is in your normal range — otherwise swap for a walk.") },
      { focus: "Easy + strides", pm: stridesRun(5, 4) },
      { focus: "Off", pm: rest("Off", "Pack the aid box: food, layers, spare shoes, headlamp.") },
      {
        focus: "BACKYARD ULTRA · run on feel",
        am: raceSession(
          "BACKYARD ULTRA · 6.7 km every hour",
          47,
          "Target 6–8 yards (40–54 km). Each loop at {BY} — finish in 45–50 min, never faster. Eat every loop. Stop the moment it stops being fun or anything twinges — this one is for joy.",
          "BY",
        ),
      },
      { focus: "Recovery", pm: { kind: "recovery", title: "Walk, eat, celebrate", duration: "as needed", notes: "Season's done." } },
    ],
  }),
  buildWeek(ULTRA, {
    start: "2027-09-27",
    type: "recovery",
    vdot: V,
    provisional: true,
    focus: "Season close · unstructured",
    notes: "Off-season begins. Move however you like for two weeks, then a season review with Claude using the full year of Garmin data to plan 2028.",
    days: [
      { focus: "Off", pm: rest() },
      { focus: "Walk / swim", am: swim("Easy swim", 1500, "For fun") },
      { focus: "Easy run (optional)", pm: recoveryRun(5) },
      { focus: "Off", pm: rest() },
      { focus: "Hike", am: hike("90 min") },
      { focus: "Easy run (optional)", am: easyRun(8) },
      { focus: "Season review", pm: { kind: "recovery", title: "Season review", notes: "Pull the year's Garmin summary and plan 2028." } },
    ],
  }),
];
