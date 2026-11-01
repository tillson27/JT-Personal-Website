/**
 * Garmin Connect Personal API → training-summary.json
 *
 *   npm run garmin:sync                     # writes public/data/training-summary.json
 *   node scripts/garmin-sync.ts --out <path>
 *
 * Reads GARMIN_API_KEY from the environment (locally via `--env-file=.env`,
 * in CI from a repo secret). Pull-only: activities (last 120 days) plus HRV,
 * sleep and resting HR (last 60 days).
 *
 * The summary is served publicly (the /workouts gate is client-side), so it
 * holds aggregates only — no GPS, no names, no activity titles, no device or
 * profile data. The full raw responses go to data/garmin/ (gitignored) for
 * local analysis.
 *
 * Units: Garmin returns metres, seconds and m/s; everything here is km,
 * seconds and sec/km.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const BASE = (process.env.GARMIN_PERSONAL_API_BASE_URL ?? "https://personal.connectapi.garmin.com").replace(/\/$/, "");
const TOKEN_PATH = "/personalapitoken-service/personal-api/personal-api-key/token";
const ACTIVITY_DAYS = 120;
const WELLNESS_DAYS = 60;
const CHUNK_DAYS = 28;

const args = process.argv.slice(2);
const outArg = args.indexOf("--out");
const OUT = resolve(outArg >= 0 ? args[outArg + 1] : "public/data/training-summary.json");
const RAW_DIR = resolve("data/garmin");

type Json = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/* HTTP                                                                       */
/* -------------------------------------------------------------------------- */

async function getToken(apiKey: string): Promise<string> {
  const res = await fetch(BASE + TOKEN_PATH, {
    method: "POST",
    headers: { Accept: "*/*", Authorization: `ApiKey ${apiKey}` },
  });
  if (!res.ok) throw new Error(`Token request failed: HTTP ${res.status}`);
  return (await res.text()).trim();
}

async function get<T>(token: string, path: string, params?: Record<string, string | number>): Promise<T> {
  const qs = params ? `?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}` : "";
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${BASE}${path}${qs}`, {
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const text = await res.text();
      return (text ? JSON.parse(text) : null) as T;
    }
    if (attempt < 3 && (res.status === 429 || res.status >= 500)) {
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      continue;
    }
    throw new Error(`GET ${path} failed: HTTP ${res.status}`);
  }
}

/* -------------------------------------------------------------------------- */
/* Dates                                                                      */
/* -------------------------------------------------------------------------- */

const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return isoDay(d);
};

function chunks(startIso: string, endIso: string): [string, string][] {
  const out: [string, string][] = [];
  for (let s = startIso; s <= endIso; s = addDays(s, CHUNK_DAYS)) {
    const e = addDays(s, CHUNK_DAYS - 1);
    out.push([s, e < endIso ? e : endIso]);
  }
  return out;
}

/* -------------------------------------------------------------------------- */
/* Transform                                                                  */
/* -------------------------------------------------------------------------- */

type Sport = "run" | "trail" | "bike" | "swim" | "strength" | "hike" | "cardio" | "other";

function sportOf(typeKey: string): Sport {
  if (typeKey.includes("trail")) return "trail";
  if (typeKey.includes("run") || typeKey === "track_running") return "run";
  if (typeKey.includes("cycl") || typeKey.includes("bik") || typeKey.includes("ride")) return "bike";
  if (typeKey.includes("swim")) return "swim";
  if (typeKey.includes("strength")) return "strength";
  if (typeKey.includes("hik") || typeKey.includes("walk")) return "hike";
  if (typeKey.includes("cardio") || typeKey.includes("row") || typeKey.includes("ski") || typeKey.includes("hiit")) return "cardio";
  return "other";
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const round = (v: number | null, dp = 0): number | null => (v === null ? null : Math.round(v * 10 ** dp) / 10 ** dp);

function summariseActivity(a: Json) {
  const typeKey = String((a.activityType as Json | undefined)?.typeKey ?? "other");
  const sport = sportOf(typeKey);
  const meters = num(a.distance) ?? 0;
  const duration = num(a.duration) ?? 0;
  const moving = num(a.movingDuration) ?? duration;
  const km = meters / 1000;
  const isFoot = sport === "run" || sport === "trail";
  const gap = num(a.avgGradeAdjustedSpeed);
  return {
    date: String(a.startTimeLocal ?? "").slice(0, 10),
    start: String(a.startTimeLocal ?? "").replace(" ", "T"),
    sport,
    type: typeKey,
    km: round(km, 2),
    durationSec: Math.round(duration),
    movingSec: Math.round(moving),
    paceSecPerKm: isFoot && km > 0.5 ? Math.round(moving / km) : null,
    gapSecPerKm: isFoot && gap ? Math.round(1000 / gap) : null,
    avgHr: round(num(a.averageHR)),
    maxHr: round(num(a.maxHR)),
    elevGainM: round(num(a.elevationGain)),
    hrZoneSec: [1, 2, 3, 4, 5].map((z) => Math.round(num(a[`hrTimeInZone_${z}`]) ?? 0)),
    trainingLoad: round(num(a.activityTrainingLoad), 1),
    aerobicTE: round(num(a.aerobicTrainingEffect), 1),
    anaerobicTE: round(num(a.anaerobicTrainingEffect), 1),
    best: isFoot
      ? {
          k1: round(num(a.fastestSplit_1000)),
          k5: round(num(a.fastestSplit_5000)),
          k10: round(num(a.fastestSplit_10000)),
        }
      : null,
  };
}

/* -------------------------------------------------------------------------- */
/* Main                                                                       */
/* -------------------------------------------------------------------------- */

async function main() {
  const apiKey = process.env.GARMIN_API_KEY?.trim();
  if (!apiKey) throw new Error("GARMIN_API_KEY is not set (add it to .env or the environment).");

  const today = isoDay(new Date());
  const actStart = addDays(today, -ACTIVITY_DAYS);
  const wellStart = addDays(today, -WELLNESS_DAYS);

  const token = await getToken(apiKey);

  const activities: Json[] = [];
  for (let start = 0; ; start += 100) {
    const page = await get<Json[]>(token, "/activitylist-service/activities/search/activities", {
      start,
      limit: 100,
      startDate: actStart,
      endDate: today,
    });
    activities.push(...(page ?? []));
    if (!page || page.length < 100) break;
  }

  const hrv: Json[] = [];
  const sleep: Json[] = [];
  const daily: Json[] = [];
  for (const [s, e] of chunks(wellStart, today)) {
    const h = await get<{ hrvSummaries?: Json[] }>(token, `/hrv-service/hrv/daily/${s}/${e}`);
    hrv.push(...(h?.hrvSummaries ?? []));
    sleep.push(...((await get<Json[]>(token, "/sleep-service/sleep/dailySleepSummariesByDate", { startDate: s, endDate: e })) ?? []));
    const d = await get<{ data?: Json[] } | Json[]>(token, "/usersummary-service/v2/dailysummaries", { startDate: s, endDate: e });
    daily.push(...((Array.isArray(d) ? d : d?.data) ?? []));
  }

  const zones = (await get<Json[]>(token, "/biometric-service/heartRateZones/v2")) ?? [];
  const zone = zones.find((z) => z.sport === "RUNNING") ?? zones.find((z) => z.sport === "DEFAULT") ?? zones[0] ?? {};

  mkdirSync(RAW_DIR, { recursive: true });
  writeFileSync(resolve(RAW_DIR, `raw-${today}.json`), JSON.stringify({ activities, hrv, sleep, daily, zones }, null, 1));

  const byDate = new Map<string, Json>();
  const day = (date: unknown): Json => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return {};
    if (!byDate.has(date)) byDate.set(date, { date });
    return byDate.get(date)!;
  };
  for (const h of hrv) {
    const baseline = (h.baseline ?? {}) as Json;
    Object.assign(day(h.calendarDate), {
      hrv: num(h.lastNightAvg),
      hrvWeekly: num(h.weeklyAvg),
      hrvStatus: h.status ?? null,
      hrvBaselineLow: num(baseline.balancedLow),
      hrvBaselineHigh: num(baseline.balancedUpper),
    });
  }
  for (const s of sleep) {
    const scores = (s.sleepScores ?? {}) as Json;
    const overall = (scores.overall ?? {}) as Json;
    Object.assign(day(s.calendarDate), {
      sleepSec: num(s.sleepTimeSeconds),
      sleepScore: num(overall.value),
    });
  }
  for (const d of daily) {
    const hr = (d.heartRate ?? {}) as Json;
    Object.assign(day(d.calendarDate), { restingHr: num(hr.restingValue) });
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    range: { activitiesFrom: actStart, wellnessFrom: wellStart, to: today },
    athlete: {
      maxHr: num(zone.maxHeartRateUsed),
      lthr: num(zone.lactateThresholdHeartRateUsed),
      restingHr: num(zone.restingHeartRateUsed),
      zoneFloors: [1, 2, 3, 4, 5].map((z) => num(zone[`zone${z}Floor`])),
    },
    activities: activities
      .map(summariseActivity)
      .filter((a) => a.date)
      .sort((a, b) => b.start.localeCompare(a.start)),
    days: [...byDate.values()].sort((a, b) => String(a.date).localeCompare(String(b.date))),
  };

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(summary));
  console.log(
    `garmin-sync: ${summary.activities.length} activities (${actStart} → ${today}), ${summary.days.length} wellness days → ${OUT}`,
  );
}

main().catch((err) => {
  console.error(`garmin-sync failed: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
