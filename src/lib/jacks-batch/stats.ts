import { OWN, QUIZ, type StatKey } from "./survey";
import type { Survey } from "./types";

export const STATS: { key: StatKey; label: string }[] = [
  { key: "clutch", label: "Clutch" },
  { key: "stamina", label: "Stamina" },
  { key: "chirping", label: "Chirping" },
  { key: "beerPong", label: "Beer pong" },
  { key: "loyalty", label: "Loyalty" },
  { key: "chaos", label: "Chaos" },
];

export type StatKeyed = Record<StatKey, number>;

const BASE = 52;
const clamp = (n: number) => Math.min(99, Math.max(35, n));

export function surveyStats(survey: Survey): Record<StatKey, number> {
  const out = Object.fromEntries(STATS.map((s) => [s.key, BASE])) as Record<StatKey, number>;
  for (const q of QUIZ) {
    const picked = [...q.options, OWN].find((o) => o.value === survey[q.id]);
    for (const [key, delta] of Object.entries(picked?.stats ?? {})) out[key as StatKey] += delta;
  }
  for (const { key } of STATS) out[key] = clamp(out[key]);
  return out;
}

/** Best four of six, so nobody's card is sunk by one bad stat. */
export function overall(stats: Record<StatKey, number>): number {
  const best = Object.values(stats).sort((a, b) => b - a).slice(0, 4);
  return Math.round(best.reduce((sum, n) => sum + n, 0) / best.length);
}
