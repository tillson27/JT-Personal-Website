import { tfuaWeeks } from "./archive";
import type { BuiltWeek } from "./build";
import { hyroxWeeks } from "./phases/00-hyrox";
import { halfWeeks, resetWeeks } from "./phases/01-02-half";
import { marathonWeeks, postVancouverWeeks } from "./phases/03-04-marathon";
import { summerResetWeeks, triWeeks, ultraWeeks } from "./phases/05-07-tri-ultra";
import { races } from "./races";
import type { Phase, Week } from "./types";

export * from "./types";
export { races } from "./races";
export { legacyLabelToIso } from "./archive";
export { mileageLabel, todayIso, formatShortDate, daysBetween, dayKm, addDays } from "./build";

const blocks: { phase: Omit<Phase, "start" | "end">; weeks: BuiltWeek[] }[] = [
  {
    phase: { id: "tfua", name: "TFUA aerobic base", short: "Base", summary: "Aerobic base + hill sprints. 32 → ~50 km.", done: true },
    weeks: tfuaWeeks,
  },
  {
    phase: { id: "hyrox", name: "Hyrox sharpen", short: "Hyrox", summary: "Threshold, VO2 and two full sims into Hyrox on Dec 17. 52 → 60 km." },
    weeks: hyroxWeeks,
  },
  {
    phase: { id: "reset", name: "Reset", short: "Reset", summary: "Recovery and base. Hill sprints, no workouts." },
    weeks: resetWeeks,
  },
  {
    phase: { id: "half", name: "Half build", short: "Half", summary: "Threshold-led build to a sub-1:20 Hypothermic Half. ~60 km." },
    weeks: halfWeeks,
  },
  {
    phase: { id: "marathon", name: "Marathon build", short: "Marathon", summary: "Medium-long runs, 32–35 km long runs, goal-MP blocks. Peaks at 86 km." },
    weeks: marathonWeeks,
  },
  {
    phase: { id: "post-vancouver", name: "Recovery", short: "Recover", summary: "Two weeks of cross-training after Vancouver." },
    weeks: postVancouverWeeks,
  },
  {
    phase: { id: "tri", name: "IRONMAN 70.3", short: "70.3", summary: "Swim ×3, bike ×3, run 35–45 km. Race sim Jul 3." },
    weeks: triWeeks,
  },
  {
    phase: { id: "summer-reset", name: "Summer reset", short: "Reset", summary: "Recover from the 70.3, back to trail." },
    weeks: summerResetWeeks,
  },
  {
    phase: { id: "ultra", name: "Ultra / trail", short: "Ultra", summary: "Back-to-backs, vert, gear rehearsal. La Cloche → backyard." },
    weeks: ultraWeeks,
  },
];

export const season: Week[] = blocks.flatMap((b) => b.weeks).map((w, i) => ({ ...w, number: i + 1 }));

export const phases: Phase[] = blocks.map((b) => ({
  ...b.phase,
  start: b.weeks[0].startDate,
  end: b.weeks[b.weeks.length - 1].endDate,
}));

export const phaseById = Object.fromEntries(phases.map((p) => [p.id, p])) as Record<string, Phase>;

/** Index of the week containing `iso`, clamped to the season's ends. */
export function weekIndexForDate(iso: string): number {
  const idx = season.findIndex((w) => iso >= w.startDate && iso <= w.endDate);
  if (idx >= 0) return idx;
  return iso < season[0].startDate ? 0 : season.length - 1;
}

export function nextRace(iso: string) {
  return races.find((r) => r.date >= iso) ?? null;
}

export const goals = {
  hyrox: "Sub-60:00 Pro · Dec 17, 2026",
  half: "Sub-1:20 Hypothermic Half · Feb 28, 2027",
  marathon: "Sub-3 → 2:50 Vancouver · May 2, 2027",
};

export const principles = [
  {
    title: "80/20 by time",
    body: "Roughly 80% of running time is easy (HR ≤ 150), 20% is quality. If an easy day feels like work, it's too fast. HR beats pace on easy days, every time.",
  },
  {
    title: "Paces follow fitness",
    body: "Every pace on this page comes from a VDOT number. When a race or time trial says you're fitter, the VDOT goes up and every session updates. Train at current fitness; goal pace only appears in race-sim sessions.",
  },
  {
    title: "Threshold is the engine",
    body: "Cruise intervals and tempos are the backbone of the half and marathon builds. Hold the band: running faster than threshold turns them into VO2 sessions and costs the next workout.",
  },
  {
    title: "Recovery flag",
    body: "HRV below your Garmin baseline and resting HR up ≥ 5 bpm on the same morning: swap that day's quality for easy. Two days in a row: take the next day off. The dashboard shows the flag.",
  },
  {
    title: "Shin insurance",
    body: "Tibialis raises and bent-knee calf raises every lift, more as mileage climbs. A sharp shin twinge in a warm-up ends the run session: swap to bike or SkiErg.",
  },
  {
    title: "Fuel the long stuff",
    body: "60 g carbs/hr on runs over 90 min, rising to 80–90 g/hr in the marathon and 70.3 rehearsals. The gut is trainable, and the long run is where you train it.",
  },
  {
    title: "Back protocol",
    body: "Trap bar over straight bar. Front squat over back squat. Brace hard on carries and sandbag work.",
  },
  {
    title: "Winter in Calgary",
    body: "Below −15 °C or on ice, every quality session moves to the treadmill at 1% with the same paces. Easy runs can stay outside with traction.",
  },
];
