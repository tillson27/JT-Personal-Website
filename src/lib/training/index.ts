import { tfuaWeeks } from "./archive";
import type { BuiltWeek } from "./build";
import { hyroxWeeks } from "./phases/00-hyrox";
import { resetWeeks } from "./phases/01-reset";
import { vancouverWeeks } from "./phases/02-vancouver";
import { postVancouverWeeks } from "./phases/04-post-vancouver";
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
    phase: { id: "hyrox", name: "Hyrox sharpen", short: "Hyrox", summary: "Threshold, VO2 and station work. 52 → 60 km. Race moved from Dec 17 to Jan 30." },
    weeks: hyroxWeeks,
  },
  {
    phase: { id: "reset", name: "Reset", short: "Reset", summary: "Easy running and light lifting over the holidays." },
    weeks: resetWeeks,
  },
  ...vancouverPhases(),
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

/** The Vancouver plan's periods (from the spreadsheet) become timeline phases. */
function vancouverPhases() {
  const meta: Omit<Phase, "start" | "end">[] = [
    { id: "foundation", name: "Foundation", short: "Found.", summary: "Bridge week + plan W1–2. Mile-pace 400s, 5K-pace 1 km reps, Hyrox station finishers. 62 → 73 km." },
    { id: "speed", name: "Speed", short: "Speed", summary: "Plan W3–5. Hyrox on Sat Jan 30, then 2 km reps and the first MP long runs. 83 → 86 km." },
    { id: "tempo", name: "Tempo", short: "Tempo", summary: "Plan W6–8. Half-pace and MP blocks, ending in a half-marathon simulation on Mar 6. 81 → 97 km." },
    { id: "volume", name: "Volume", short: "Volume", summary: "Plan W9–13. Long runs 30 → 36 km, peaking with 24 km @ MP. 99 → 111 km." },
    { id: "taper", name: "Taper", short: "Taper", summary: "Plan W14–15. Volume down, speed sessions back. 95 → 73 km." },
    { id: "vancouver", name: "Vancouver race week", short: "Race", summary: "Plan W16. BMO Vancouver Marathon, Sun May 2." },
  ];
  return meta.map((phase) => ({ phase, weeks: vancouverWeeks.filter((w) => w.phaseId === phase.id) }));
}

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
  hyrox: "Sub-60:00 Pro · Sat Jan 30, 2027",
  halfSim: "Half sim @ 3:40–3:45/km (~1:18) · Mar 6, 2027",
  marathon: "Sub-2:50 → ~2:47 Vancouver · May 2, 2027",
};

export const principles = [
  {
    title: "80/20 by time",
    body: "Roughly 80% of running time is easy (HR ≤ 150), 20% is quality. If an easy day feels like work, it's too fast. HR beats pace on easy days, every time.",
  },
  {
    title: "Two kinds of pace",
    body: "From Jan 11 the quality sessions use the Vancouver plan's fixed zones: mile, 5K, 10K, half and marathon pace. Easy runs still come from VDOT and the HR cap. If the fixed zones feel out of reach in the first weeks, run the slow end of the band and send Claude the splits.",
  },
  {
    title: "Three strength sessions",
    body: "Monday: major lift A, heavy lower body plus pull, on the no-run day. Wednesday: stability, mobility and core after the easy run. Thursday: major lift B, upper body led, after the quality run. Legs stay light from Thursday so Saturday's long run isn't compromised.",
  },
  {
    title: "Threshold is the engine",
    body: "Cruise intervals and tempos are the backbone of the half and marathon builds. Hold the band: running faster than threshold turns them into VO2 sessions and costs the next workout.",
  },
  {
    title: "Recovery flag",
    body: "HRV below your watch's baseline and resting HR up ≥ 5 bpm on the same morning: swap that day's quality for easy. Two days in a row: take the next day off. Check it on the watch each morning — Strava doesn't carry HRV or sleep, so the dashboard can't.",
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
