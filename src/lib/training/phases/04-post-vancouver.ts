import { buildWeek, type BuiltWeek } from "../build";
import {
  FIN_SHIN,
  FULL_BODY_MAINT,
  bike,
  easyRun,
  liftSession,
  mobility,
  recoveryRun,
  stridesRun,
  swim,
} from "../library";

/*
 * Phase 4 — Recovery after Vancouver (May 3 → 16). Cross-training first, then
 * easy volume in all three sports before the 70.3 block.
 */

const REC = "post-vancouver";
const V = 57.5;

const maint = () =>
  liftSession("Full body · maintenance", FULL_BODY_MAINT, {
    duration: "40 min",
    finisher: FIN_SHIN,
    notes: "Hold strength, build none. RPE 7 max. Never the day before a long run or key session.",
  });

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

