import { buildWeek, type BuiltWeek } from "../build";
import {
  FIN_PUSH_A,
  FIN_SHIN,
  LEGS_RUN,
  UPPER_PULL_RUN,
  UPPER_PUSH_RUN,
  easyRun,
  hillSprints,
  liftSession,
  longRun,
  mobility,
  recoveryCardio,
  rest,
  stridesRun,
} from "../library";

/*
 * Phase 1 — Reset (Dec 21 → Jan 3). Easy running and light lifting between the
 * autumn block and the Vancouver plan (see 02-vancouver.ts).
 */

const RESET = "reset";

const upperPull = () => liftSession("Upper · pull", UPPER_PULL_RUN, { duration: "40 min", finisher: FIN_SHIN });
const upperPush = () => liftSession("Upper · push", UPPER_PUSH_RUN, { duration: "40 min", finisher: FIN_PUSH_A });
const legsRun = (note?: string) => liftSession("Legs · run strength", LEGS_RUN, { duration: "45 min", notes: note });

export const resetWeeks: BuiltWeek[] = [
  buildWeek(RESET, {
    start: "2026-12-21",
    type: "recovery",
    vdot: 55,
    focus: "Reset · easy only · 40 km",
    notes:
      "Hyrox moved to Jan 30, so this is a breather before the Vancouver block, not a post-race reset. One week of easy running, light lifting and zero structure. Christmas Friday is off. If anything is niggling from the autumn block, this is the week to deal with it — don't carry it into January.",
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
