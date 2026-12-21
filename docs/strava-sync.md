# Strava sync (training dashboard)

The /workouts dashboard reads `/data/training-summary.json`. Since Dec 2026 that
file is built from **Strava, pulled by Claude through the Strava MCP connector**.
It replaced the Garmin Personal API sync and its GitHub Actions job.

There is no API key and no CI job: the connector only works inside a Claude
session, so a sync is "ask Claude to sync Strava", then publish.

## Steps (for Claude)

1. `list_activities` with `range_start` 60 days back and `range_end` now
   (`first: 100`; page with `after` if `has_next_page`).
2. `get_athlete_best_efforts` for `Fastest1k`, `Fastest5k`, `Fastest10k`,
   `Run`, this year (and last year if the window crosses Jan 1), `top_n: 5`.
3. For every `Run` / `TrailRun` of 5 km or more in the window, call
   `get_activity_streams` with `streams: ["time", "heart_rate"]` and
   `resolution: 60`. Skip manual entries (`max_speed` 0, no `location_summary`):
   they have no HR.
4. Write `data/strava/import.json` (gitignored):
   - `fetchedAt` (ISO), `range: { from, to }`
   - `activities`: rows of
     `[id, start_local, sport_type, distance_m, moving_s, elapsed_s, elev_m, relative_effort, is_trainer]`
   - `bestEfforts`: rows of `[type, seconds, activity_id]`
   - `hr`: `{ "<activity id>": { "time": [...], "heart_rate": [...] } }`

   Leave out names, descriptions, locations and polylines. The summary is public.
5. `npm run strava:build` to check the output, then `npm run strava:publish`
   (needs local AWS credentials) to upload to S3 and invalidate the path.

## What Strava doesn't provide

HRV, sleep and resting HR aren't in Strava. The dashboard hides the recovery
flag and recovery trends when the summary has no wellness days.

Time in zone is computed from the 60-sample HR stream against the plan's LTHR
zones (`HR_ZONES` in `src/lib/training/paces.ts`), so it's an approximation.
