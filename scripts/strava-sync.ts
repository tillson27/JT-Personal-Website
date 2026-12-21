/**
 * Strava (via the Strava MCP connector) → training-summary.json
 *
 *   npm run strava:build                 # data/strava/import.json → public/data/training-summary.json
 *   npm run strava:publish               # same, then upload to S3 + invalidate CloudFront
 *   npm run strava:commit-build          # cloud task: → data/training-summary.json (committed; CI publishes)
 *   node scripts/strava-sync.ts --in <file> --out <file> [--merge <prev summary>] [--publish]
 *
 * --merge reuses HR data (avg/max HR, time in zone) from a previous summary for
 * activities the import has no HR stream for, so a daily refresh only needs
 * streams for new runs.
 *
 * Strava data reaches this repo only through a Claude session with the Strava
 * connector: Claude pulls activities, best efforts and low-resolution HR
 * streams and writes them to data/strava/import.json (gitignored). See
 * docs/strava-sync.md for the exact steps. There is no API key or CI job.
 *
 * The summary is served publicly (the /workouts gate is client-side), so it
 * holds aggregates only: no GPS, names, descriptions, locations or profile data.
 *
 * Units: Strava returns metres, seconds and m/s; everything here is km,
 * seconds and sec/km. Time in zone uses the plan's LTHR zones (paces.ts
 * HR_ZONES), not Strava's max-HR zones.
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const args = process.argv.slice(2);
const arg = (name: string, fallback: string) => {
  const i = args.indexOf(name);
  return resolve(i >= 0 ? args[i + 1] : fallback);
};
const IN = arg("--in", "data/strava/import.json");
const MERGE = args.includes("--merge") ? arg("--merge", "") : null;
const OUT = arg("--out", "public/data/training-summary.json");
const PUBLISH = args.includes("--publish");

const S3_BUCKET = process.env.S3_BUCKET ?? "joshtillson.com";
const CLOUDFRONT_DISTRIBUTION_ID = process.env.CLOUDFRONT_DISTRIBUTION_ID ?? "E1ALISDHVKHCI5";
const AWS_REGION = process.env.AWS_REGION ?? "ca-central-1";

/** Must match HR_ZONES in src/lib/training/paces.ts (LTHR 173, max 196). */
const ZONE_FLOORS = [0, 140, 151, 163, 175];
const ATHLETE = { maxHr: 196, lthr: 173, restingHr: 51 };
/** A gap longer than this between HR samples is a pause, not time in zone. */
const MAX_SAMPLE_GAP_S = 180;

type Row = [id: string, startLocal: string, sportType: string, distanceM: number, movingS: number, elapsedS: number, elevM: number, relativeEffort: number | null, isTrainer: boolean];

interface Import {
  fetchedAt: string;
  range: { from: string; to: string };
  activities: Row[];
  bestEfforts: [type: string, seconds: number, activityId: string][];
  hr: Record<string, { time: number[]; heart_rate: number[] }>;
}

type Sport = "run" | "trail" | "bike" | "swim" | "strength" | "hike" | "cardio" | "other";

function sportOf(t: string): Sport {
  if (t === "TrailRun") return "trail";
  if (t === "Run" || t === "VirtualRun") return "run";
  if (/Ride|Cycling|Velomobile|Handcycle/.test(t)) return "bike";
  if (t === "Swim") return "swim";
  if (t === "WeightTraining" || t === "Crossfit") return "strength";
  if (t === "Hike" || t === "Walk" || t === "Snowshoe") return "hike";
  if (/Ski|Row|Workout|HighIntensityIntervalTraining|Elliptical|StairStepper|Pilates|Yoga/.test(t)) return "cardio";
  return "other";
}

const round = (x: number, dp = 0) => Math.round(x * 10 ** dp) / 10 ** dp;

/** Time-weighted zone seconds, average and max HR from a (down-sampled) stream. */
function hrStats(stream?: { time: number[]; heart_rate: number[] }) {
  if (!stream || stream.time.length < 2) return { zoneSec: [], avgHr: null, maxHr: null };
  const zoneSec = [0, 0, 0, 0, 0];
  let weighted = 0;
  let total = 0;
  let max = 0;
  for (let i = 1; i < stream.time.length; i++) {
    const dt = stream.time[i] - stream.time[i - 1];
    const hr = stream.heart_rate[i];
    if (dt <= 0 || dt > MAX_SAMPLE_GAP_S || !hr || hr < 60) continue;
    let z = 0;
    for (let k = ZONE_FLOORS.length - 1; k >= 0; k--) if (hr >= ZONE_FLOORS[k]) { z = k; break; }
    zoneSec[z] += dt;
    weighted += hr * dt;
    total += dt;
    max = Math.max(max, hr);
  }
  return { zoneSec: zoneSec.map((s) => Math.round(s)), avgHr: total ? Math.round(weighted / total) : null, maxHr: max || null };
}

interface PrevHr {
  avgHr: number | null;
  maxHr: number | null;
  hrZoneSec: number[];
}

function previousHr(path: string | null): Map<string, PrevHr> {
  const out = new Map<string, PrevHr>();
  if (!path || !existsSync(path)) return out;
  const prev = JSON.parse(readFileSync(path, "utf8")) as { activities?: (PrevHr & { start: string })[] };
  for (const a of prev.activities ?? []) if (a.hrZoneSec?.length) out.set(a.start, { avgHr: a.avgHr, maxHr: a.maxHr, hrZoneSec: a.hrZoneSec });
  return out;
}

function build(src: Import, prevHr: Map<string, PrevHr>) {
  const best = new Map<string, { k1: number | null; k5: number | null; k10: number | null }>();
  for (const [type, sec, id] of src.bestEfforts) {
    const b = best.get(id) ?? { k1: null, k5: null, k10: null };
    const key = ({ Fastest1k: "k1", Fastest5k: "k5", Fastest10k: "k10" } as const)[type as "Fastest1k"];
    if (key && (b[key] === null || sec < b[key]!)) b[key] = sec;
    best.set(id, b);
  }

  const activities = src.activities
    .map(([id, startLocal, sportType, distanceM, movingS, elapsedS, elevM, relativeEffort]) => {
      const sport = sportOf(sportType);
      const km = distanceM > 0 ? round(distanceM / 1000, 2) : null;
      const foot = sport === "run" || sport === "trail";
      const fresh = hrStats(src.hr[id]);
      const hr = fresh.zoneSec.length ? fresh : (() => {
        const p = prevHr.get(startLocal);
        return p ? { zoneSec: p.hrZoneSec, avgHr: p.avgHr, maxHr: p.maxHr } : fresh;
      })();
      return {
        date: startLocal.slice(0, 10),
        start: startLocal,
        sport,
        type: sportType,
        km,
        durationSec: elapsedS,
        movingSec: movingS,
        paceSecPerKm: foot && km ? Math.round(movingS / km) : null,
        gapSecPerKm: null,
        avgHr: hr.avgHr,
        maxHr: hr.maxHr,
        elevGainM: elevM || null,
        hrZoneSec: hr.zoneSec,
        relativeEffort: relativeEffort ?? null,
        best: best.get(id) ?? null,
      };
    })
    .sort((a, b) => b.start.localeCompare(a.start));

  return {
    source: "strava" as const,
    generatedAt: src.fetchedAt,
    range: { activitiesFrom: src.range.from, wellnessFrom: src.range.to, to: src.range.to },
    athlete: { ...ATHLETE, zoneFloors: ZONE_FLOORS },
    activities,
    days: [],
  };
}

// Read the previous summary before OUT (which may be the same file) is overwritten.
const summary = build(JSON.parse(readFileSync(IN, "utf8")) as Import, previousHr(MERGE));
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(summary) + "\n");
const runKm = summary.activities.filter((a) => a.sport === "run" || a.sport === "trail").reduce((s, a) => s + (a.km ?? 0), 0);
const withHr = summary.activities.filter((a) => a.hrZoneSec.length).length;
console.log(`Wrote ${OUT}: ${summary.activities.length} activities (${withHr} with HR), ${runKm.toFixed(1)} run km, ${summary.range.activitiesFrom} → ${summary.range.to}`);

if (PUBLISH) {
  const aws = (...a: string[]) => execFileSync("aws", a, { stdio: "inherit" });
  aws("s3", "cp", OUT, `s3://${S3_BUCKET}/data/training-summary.json`, "--region", AWS_REGION, "--content-type", "application/json", "--cache-control", "public, max-age=300");
  aws("cloudfront", "create-invalidation", "--distribution-id", CLOUDFRONT_DISTRIBUTION_ID, "--paths", "/data/training-summary.json");
  console.log("Published to S3 and invalidated /data/training-summary.json");
}
