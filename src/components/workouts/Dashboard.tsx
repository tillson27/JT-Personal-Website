import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CheckCircle2, CircleSlash, HeartPulse, RefreshCw } from "lucide-react";
import { addDays, daysBetween, formatShortDate, nextRace, season, weekIndexForDate, dayKm } from "@/lib/training";
import {
  EFFICIENCY_HR,
  bestEffortVdot,
  dailyVolume,
  efficiencyTrend,
  hasWellness,
  isFoot,
  plannedKm,
  rangeStats,
  recoveryFlag,
  weeklyVolume,
  type RecoveryFlag,
  type TrainingSummary,
} from "@/lib/training/summary";
import { formatDuration, formatPace, predictRaceSeconds, vdotFromRace, GOAL_TIMES } from "@/lib/training/paces";

/* Dark chart surface tokens. Series: actual = emerald, plan = outline only. */
const C = {
  actual: "#34d399",
  planned: "rgba(255,255,255,0.35)",
  grid: "rgba(255,255,255,0.06)",
  axis: "rgba(255,255,255,0.4)",
  line: "#38bdf8",
  // Ordinal intensity ramp (one hue, light → dark), validated for CVD separation.
  easy: "#bae6fd",
  moderate: "#38bdf8",
  hard: "#0369a1",
};

const tooltipStyle = {
  contentStyle: { background: "#111", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, fontSize: 12 },
  labelStyle: { color: "rgba(255,255,255,0.7)" },
  itemStyle: { color: "rgba(255,255,255,0.9)" },
  cursor: { fill: "rgba(255,255,255,0.04)" },
};

type Range = 7 | 30;

function Panel({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/50 font-mono">{title}</p>
        {hint ? <p className="text-[11px] text-white/35">{hint}</p> : null}
      </div>
      {children}
    </section>
  );
}

function Delta({ now, prev, unit, invert = false, dp = 0 }: { now: number | null; prev: number | null; unit: string; invert?: boolean; dp?: number }) {
  if (now === null || prev === null || prev === 0) return <span className="text-white/30">—</span>;
  const d = now - prev;
  const good = invert ? d < 0 : d > 0;
  const sign = d > 0 ? "+" : d < 0 ? "−" : "±";
  return (
    <span className={Math.abs(d) < 10 ** -dp ? "text-white/40" : good ? "text-emerald-300/80" : "text-white/50"}>
      {sign}
      {Math.abs(d).toFixed(dp)}
      {unit} vs prev
    </span>
  );
}

function Tile({ label, value, sub }: { label: string; value: string; sub: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="text-[10px] font-mono uppercase tracking-wider text-white/40">{label}</p>
      <p className="mt-1 text-2xl font-medium tabular-nums text-white">{value}</p>
      <p className="mt-1 text-[11px] font-mono">{sub}</p>
    </div>
  );
}

const flagMeta: Record<RecoveryFlag["level"], { Icon: typeof CheckCircle2; tone: string }> = {
  good: { Icon: CheckCircle2, tone: "border-emerald-400/30 bg-emerald-400/[0.06] text-emerald-200" },
  watch: { Icon: AlertTriangle, tone: "border-amber-400/30 bg-amber-400/[0.06] text-amber-200" },
  "back-off": { Icon: HeartPulse, tone: "border-rose-400/40 bg-rose-400/[0.08] text-rose-200" },
  unknown: { Icon: CircleSlash, tone: "border-white/15 bg-white/[0.03] text-white/60" },
};

export function RecoveryBadge({ flag }: { flag: RecoveryFlag }) {
  const { Icon, tone } = flagMeta[flag.level];
  return (
    <div className={`flex items-start gap-2 rounded-xl border px-3 py-2 ${tone}`}>
      <Icon size={14} className="mt-0.5 shrink-0" aria-hidden />
      <div className="min-w-0">
        <p className="text-xs font-medium">{flag.headline}</p>
        <p className="text-[11px] opacity-75">{flag.detail}</p>
      </div>
    </div>
  );
}

const hhmm = (sec: number) => `${Math.floor(sec / 3600)}:${String(Math.floor((sec % 3600) / 60)).padStart(2, "0")}`;
const fmtKm = (km: number) => (km >= 100 ? km.toFixed(0) : km.toFixed(1));
const ago = (iso: string) => {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${mins} min ago`;
  if (mins < 48 * 60) return `${Math.round(mins / 60)} h ago`;
  return `${Math.round(mins / 1440)} days ago`;
};

const sportLabel: Record<string, string> = {
  run: "Run",
  trail: "Trail",
  bike: "Bike",
  swim: "Swim",
  strength: "Strength",
  hike: "Hike",
  cardio: "Cardio",
  other: "Other",
};

export default function Dashboard({ summary, today, isLoading }: { summary: TrainingSummary | null | undefined; today: string; isLoading: boolean }) {
  const [range, setRange] = useState<Range>(7);

  const data = useMemo(() => {
    if (!summary) return null;
    const from = addDays(today, -(range - 1));
    const prevFrom = addDays(from, -range);
    const prevTo = addDays(from, -1);
    const now = rangeStats(summary, from, today);
    const prev = rangeStats(summary, prevFrom, prevTo);
    const plan = plannedKm(season, from, today);
    const volume = range === 7 ? dailyVolume(summary, season, today, 7) : weeklyVolume(summary, season, today, 5);
    const efficiency = efficiencyTrend(summary, addDays(today, -59));
    const effort = bestEffortVdot(summary, addDays(today, -59));
    const wellness = summary.days.filter((d) => d.date >= addDays(today, -(Math.max(range, 14) - 1)));
    const planned = new Map<string, string>();
    for (const w of season) for (const d of w.days) if (d.date >= from && d.date <= today) planned.set(d.date, d.focus);
    const recent = summary.activities.filter((a) => a.date >= from && a.sport !== "other").slice(0, 14);
    return { from, now, prev, plan, volume, efficiency, effort, wellness, planned, recent, flag: recoveryFlag(summary), showWellness: hasWellness(summary) };
  }, [summary, today, range]);

  if (isLoading) {
    return <p className="py-16 text-center text-sm text-white/40">Loading Strava data…</p>;
  }
  if (!summary || !data) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center">
        <p className="text-sm text-white/70">No Strava data synced yet.</p>
        <p className="mt-2 text-xs text-white/40">
          Ask Claude to sync Strava, then <code className="font-mono">npm run strava:publish</code>.
        </p>
      </div>
    );
  }

  const { now, prev, plan, flag } = data;
  const week = season[weekIndexForDate(today)];
  const race = nextRace(today);
  const zoneTotal = now.zoneSec[0] + now.zoneSec[1] + now.zoneSec[2];
  const zones = [
    { key: "easy", label: "Easy (< Z4)", sec: now.zoneSec[0], color: C.easy },
    { key: "moderate", label: "Threshold (Z4)", sec: now.zoneSec[1], color: C.moderate },
    { key: "hard", label: "VO2 (Z5)", sec: now.zoneSec[2], color: C.hard },
  ];
  const halfNeed = vdotFromRace(21097.5, GOAL_TIMES.half);
  const marNeed = vdotFromRace(42195, GOAL_TIMES.marathon);
  const effortVdot = data.effort?.vdot ?? null;

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-white/10 p-0.5" role="tablist" aria-label="Time range">
          {([7, 30] as Range[]).map((r) => (
            <button
              key={r}
              role="tab"
              aria-selected={range === r}
              onClick={() => setRange(r)}
              className={`rounded-md px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider transition-colors ${
                range === r ? "bg-white/10 text-white" : "text-white/45 hover:text-white/75"
              }`}
            >
              Last {r} days
            </button>
          ))}
        </div>
        <p className="inline-flex items-center gap-1.5 text-[11px] font-mono text-white/35">
          <RefreshCw size={11} /> Strava synced {ago(summary.generatedAt)}
        </p>
      </div>

      {data.showWellness ? <RecoveryBadge flag={flag} /> : null}

      {/* KPI tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile
          label="Run km"
          value={fmtKm(now.runKm)}
          sub={
            <span className={now.runKm >= plan * 0.9 ? "text-emerald-300/80" : "text-white/50"}>
              plan {fmtKm(plan)} · {now.runKm - plan >= 0 ? "+" : "−"}
              {fmtKm(Math.abs(now.runKm - plan))}
            </span>
          }
        />
        <Tile label="Run days · sessions" value={`${now.runs} · ${now.sessions}`} sub={<Delta now={now.sessions} prev={prev.sessions} unit="" />} />
        <Tile
          label="Easy share (80/20)"
          value={now.easyShare === null ? "—" : `${Math.round(now.easyShare * 100)}%`}
          sub={
            now.easyShare === null ? (
              <span className="text-white/30">no HR data</span>
            ) : (
              <span className={now.easyShare >= 0.75 ? "text-emerald-300/80" : "text-amber-300/80"}>
                {now.easyShare >= 0.75 ? "on target" : "too much intensity"} · goal ≥ 80%
              </span>
            )
          }
        />
        <Tile label="Longest run" value={`${fmtKm(now.longestRunKm)} km`} sub={<Delta now={now.longestRunKm} prev={prev.longestRunKm} unit=" km" dp={1} />} />
        <Tile label="Training time" value={hhmm(now.timeSec)} sub={<span className="text-white/40">h:mm, all sports</span>} />
        {data.showWellness ? (
          <>
        <Tile
          label="Resting HR"
          value={now.restingHr === null ? "—" : `${Math.round(now.restingHr)}`}
          sub={<Delta now={now.restingHr} prev={prev.restingHr} unit=" bpm" invert />}
        />
        <Tile label="HRV (overnight)" value={now.hrv === null ? "—" : `${Math.round(now.hrv)} ms`} sub={<Delta now={now.hrv} prev={prev.hrv} unit=" ms" />} />
        <Tile
          label="Sleep"
          value={now.sleepHours === null ? "—" : `${now.sleepHours.toFixed(1)} h`}
          sub={<Delta now={now.sleepHours} prev={prev.sleepHours} unit=" h" dp={1} />}
        />
          </>
        ) : (
          <>
            <Tile label="Strength sessions" value={`${now.strength}`} sub={<Delta now={now.strength} prev={prev.strength} unit="" />} />
            <Tile label="Other cardio" value={hhmm(now.crossSec)} sub={<span className="text-white/40">h:mm · ski, hike, bike, erg</span>} />
            <Tile label="Run time" value={hhmm(now.runSec)} sub={<Delta now={now.runSec / 3600} prev={prev.runSec / 3600} unit=" h" dp={1} />} />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Volume */}
        <Panel title={range === 7 ? "Daily run km · actual vs plan" : "Weekly run km · actual vs plan"} hint="Outline = planned">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.volume} barGap={2} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <CartesianGrid vertical={false} stroke={C.grid} />
                <XAxis dataKey="label" tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} unit="" />
                <Tooltip {...tooltipStyle} formatter={(v: number, n: string) => [`${v} km`, n === "actual" ? "Actual" : "Planned"]} />
                <Bar dataKey="planned" fill="transparent" stroke={C.planned} strokeWidth={1.5} strokeDasharray="3 2" radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="actual" fill={C.actual} radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex gap-4 text-[11px] text-white/55">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: C.actual }} /> Actual</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-dashed border-white/40" /> Planned</span>
          </div>
        </Panel>

        {/* Intensity */}
        <Panel title="Intensity split · running" hint="Plan HR zones (LTHR 173) · Z4 starts 163 bpm">
          {zoneTotal ? (
            <>
              <div className="flex h-4 w-full gap-[2px] overflow-hidden rounded">
                {zones.map((z) =>
                  z.sec ? <div key={z.key} title={`${z.label}: ${Math.round(z.sec / 60)} min`} style={{ width: `${(z.sec / zoneTotal) * 100}%`, background: z.color }} /> : null,
                )}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {zones.map((z) => (
                  <div key={z.key}>
                    <p className="inline-flex items-center gap-1.5 text-[11px] text-white/55">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: z.color }} />
                      {z.label}
                    </p>
                    <p className="mt-0.5 text-lg tabular-nums text-white">{Math.round((z.sec / zoneTotal) * 100)}%</p>
                    <p className="text-[11px] font-mono text-white/40">{Math.round(z.sec / 60)} min</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11px] text-white/40">
                Target: ~80% easy. Below 75% means easy days are drifting too hard. Cap them at HR 150.
              </p>
            </>
          ) : (
            <p className="text-sm text-white/40">No heart-rate data in this range.</p>
          )}
        </Panel>

        {/* Efficiency */}
        <Panel title={`Aerobic efficiency · pace at ${EFFICIENCY_HR} bpm`} hint="Dots = easy runs · line = 5-run average · up = fitter">
          {data.efficiency.length >= 2 ? (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.efficiency} margin={{ top: 4, right: 8, bottom: 0, left: -12 }}>
                  <CartesianGrid vertical={false} stroke={C.grid} />
                  <XAxis dataKey="date" tickFormatter={formatShortDate} tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={24} />
                  <YAxis
                    reversed
                    domain={["dataMin - 10", "dataMax + 10"]}
                    tickFormatter={(v: number) => formatPace(v)}
                    tick={{ fill: C.axis, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    {...tooltipStyle}
                    cursor={{ stroke: "rgba(255,255,255,0.2)" }}
                    labelFormatter={(d: string) => formatShortDate(d)}
                    formatter={(v: number, n: string, item) =>
                      n === "avg"
                        ? [`${formatPace(v)}/km`, "5-run average"]
                        : [`${formatPace(v)}/km (${item.payload.km.toFixed(1)} km, avg HR ${item.payload.avgHr})`, "This run"]
                    }
                  />
                  <Line dataKey="paceAt145" stroke="none" isAnimationActive={false} dot={{ r: 3, fill: "rgba(56,189,248,0.45)", stroke: "#050505", strokeWidth: 1 }} activeDot={{ r: 5, fill: C.line }} />
                  <Line type="monotone" dataKey="avg" stroke={C.line} strokeWidth={2} dot={false} activeDot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-white/40">Need at least two steady easy runs (5+ km, HR 125–155).</p>
          )}
        </Panel>

        {/* Recovery (only when the source carries HRV / sleep — Strava doesn't) */}
        {data.showWellness ? (
        <Panel title="Recovery trends" hint={`Last ${Math.max(range, 14)} days`}>
          <div className="space-y-4">
            {(
              [
                { key: "hrv", label: "HRV", unit: "ms", color: "#a78bfa" },
                { key: "restingHr", label: "Resting HR", unit: "bpm", color: "#f87171" },
                { key: "sleepSec", label: "Sleep", unit: "h", color: "#60a5fa" },
              ] as const
            ).map((m) => {
              const pts = data.wellness
                .map((d) => ({ date: d.date, v: typeof d[m.key] === "number" ? (m.key === "sleepSec" ? (d[m.key] as number) / 3600 : (d[m.key] as number)) : null }))
                .filter((p) => p.v !== null);
              const last = pts[pts.length - 1]?.v ?? null;
              return (
                <div key={m.key} className="grid grid-cols-[88px_1fr_64px] items-center gap-3">
                  <p className="text-[11px] text-white/55">{m.label}</p>
                  <div className="h-10">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={pts} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
                        <YAxis hide domain={["dataMin - 2", "dataMax + 2"]} />
                        <Tooltip
                          {...tooltipStyle}
                          cursor={{ stroke: "rgba(255,255,255,0.2)" }}
                          labelFormatter={(_l, p) => (p?.[0] ? formatShortDate(p[0].payload.date) : "")}
                          formatter={(v: number) => [`${m.key === "sleepSec" ? v.toFixed(1) : Math.round(v)} ${m.unit}`, m.label]}
                        />
                        <Line type="monotone" dataKey="v" stroke={m.color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-right font-mono text-xs text-white/80 tabular-nums">
                    {last === null ? "—" : `${m.key === "sleepSec" ? last.toFixed(1) : Math.round(last)} ${m.unit}`}
                  </p>
                </div>
              );
            })}
          </div>
        </Panel>
        ) : null}
      </div>

      {/* Goal tracker */}
      <Panel title="Goal tracker" hint="VDOT = Daniels running fitness score">
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-white/40">Plan fitness (this week)</p>
            <p className="mt-1 text-2xl tabular-nums">VDOT {week.vdot}</p>
            <p className="text-[11px] font-mono text-white/45">
              half {formatDuration(predictRaceSeconds(week.vdot, 21097.5))} · mar {formatDuration(predictRaceSeconds(week.vdot, 42195))}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-white/40">Best hard effort (60 d)</p>
            <p className="mt-1 text-2xl tabular-nums">{effortVdot ? `VDOT ${effortVdot.toFixed(1)}` : "—"}</p>
            <p className="text-[11px] font-mono text-white/45">
              {data.effort
                ? `${data.effort.effort} split · ${formatShortDate(data.effort.date)} · a floor, not race fitness`
                : "No hard 5 km+ effort yet. The Mar 6 half sim sets it."}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-white/40">Needed</p>
            <p className="mt-1 text-sm">{formatDuration(GOAL_TIMES.half)} half sim · VDOT {halfNeed.toFixed(1)}</p>
            <p className="text-sm">{formatDuration(GOAL_TIMES.marathon)} marathon · VDOT {marNeed.toFixed(1)}</p>
            <p className="text-[11px] font-mono text-white/45">gap from plan: {(marNeed - week.vdot).toFixed(1)} pts</p>
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-white/40">Next race</p>
            {race ? (
              <>
                <p className="mt-1 text-sm">{race.name}</p>
                <p className="text-2xl tabular-nums text-red-300">{daysBetween(today, race.date)} days</p>
                <p className="text-[11px] font-mono text-white/45">{race.goal}</p>
              </>
            ) : (
              <p className="mt-1 text-sm text-white/40">Season complete</p>
            )}
          </div>
        </div>
      </Panel>

      {/* Recent activities */}
      <Panel title="Recent activities" hint="Matched against the plan">
        <div className="-mx-2 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead className="text-[10px] font-mono uppercase tracking-wider text-white/40">
              <tr>
                <th className="px-2 py-2 font-normal">Date</th>
                <th className="px-2 py-2 font-normal">Type</th>
                <th className="px-2 py-2 text-right font-normal">km</th>
                <th className="px-2 py-2 text-right font-normal">Time</th>
                <th className="px-2 py-2 text-right font-normal">Pace</th>
                <th className="px-2 py-2 text-right font-normal">Avg HR</th>
                <th className="px-2 py-2 font-normal">Plan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data.recent.map((a) => {
                const focus = data.planned.get(a.date);
                return (
                  <tr key={a.start} className="text-white/80">
                    <td className="px-2 py-2 font-mono text-white/55">{formatShortDate(a.date)}</td>
                    <td className="px-2 py-2">{sportLabel[a.sport] ?? a.sport}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">{a.km ? a.km.toFixed(1) : "—"}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">{formatDuration(a.durationSec)}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">{isFoot(a) && a.paceSecPerKm ? `${formatPace(a.paceSecPerKm)}/km` : "—"}</td>
                    <td className="px-2 py-2 text-right font-mono tabular-nums">{a.avgHr ?? "—"}</td>
                    <td className="max-w-[220px] truncate px-2 py-2 text-white/45">{focus ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

/** Compact strip shown above the plan: this week's km vs plan + recovery flag (when there's wellness data). */
export function TodayStrip({ summary, today }: { summary: TrainingSummary | null | undefined; today: string }) {
  if (!summary) return null;
  const week = season[weekIndexForDate(today)];
  const done = summary.activities
    .filter((a) => isFoot(a) && a.date >= week.startDate && a.date <= today)
    .reduce((s, a) => s + (a.km ?? 0), 0);
  const toDate = week.days.filter((d) => d.date <= today).reduce((s, d) => s + dayKm(d, true), 0);
  const total = week.plannedKm + week.raceKm;
  const pctDone = total ? Math.min(100, (done / total) * 100) : 0;
  return (
    <div className="mb-8 grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-[10px] font-mono uppercase tracking-wider text-white/40">This week · run km</p>
          <p className="font-mono text-xs text-white/60 tabular-nums">
            {done.toFixed(1)} / {total.toFixed(0)} km
          </p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded bg-white/5">
          <div className="h-full rounded" style={{ width: `${pctDone}%`, background: C.actual }} />
        </div>
        <p className="mt-1.5 text-[11px] text-white/40">Planned to date: {toDate.toFixed(0)} km</p>
      </div>
      {hasWellness(summary) ? <RecoveryBadge flag={recoveryFlag(summary)} /> : null}
    </div>
  );
}
