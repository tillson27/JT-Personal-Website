import { Check, ChevronRight, Clock, Flag, Gauge, Route } from "lucide-react";
import { dayKm, daysBetween, formatShortDate, nextRace, phaseById, type Day, type PaceKey, type Session, type Step, type Week } from "@/lib/training";
import { PACE_LABELS, formatBand, formatPace, paceBands, renderPaceTokens, type PaceBand } from "@/lib/training/paces";
import { isFoot, runKmByDate, type Activity, type TrainingSummary } from "@/lib/training/summary";
import { kindMeta } from "./sessionKinds";
import { weekTypeMeta } from "./weekTypes";

/*
 * "Today-first" plan view, in the spirit of Runna / TrainingPeaks: the day's
 * workout as a single ready-to-run card (headline numbers, a to-scale workout
 * bar, step-by-step targets), what Strava already logged, and what's next.
 * WeekStrip below it is the Mon → Sun glance with done / missed state.
 */

/* -------------------------------------------------------------------------- */
/* Intensity colours                                                          */
/* -------------------------------------------------------------------------- */

/** One hue per effort level, easy → fast. Used by the bar and the step dots. */
const INTENSITY: { keys: (PaceKey | "steady" | "recover")[]; bar: string; label: string }[] = [
  { keys: ["recover"], bar: "bg-white/15", label: "Recovery" },
  { keys: ["E", "BY"], bar: "bg-emerald-400/50", label: "Easy" },
  { keys: ["steady"], bar: "bg-teal-300", label: "Steady" },
  { keys: ["M", "MG", "PM"], bar: "bg-sky-400", label: "Marathon" },
  { keys: ["HMP", "HMG", "PH", "T"], bar: "bg-amber-400", label: "Half / threshold" },
  { keys: ["P10"], bar: "bg-orange-400", label: "10K" },
  { keys: ["P5", "I"], bar: "bg-rose-500", label: "5K / VO2" },
  { keys: ["P1", "R"], bar: "bg-fuchsia-500", label: "Mile / strides" },
];

const intensityOf = (key: PaceKey | "steady" | "recover" | undefined) =>
  INTENSITY.find((i) => key && i.keys.includes(key)) ?? INTENSITY[1];

const stepIntensityKey = (s: Step) => (s.kind === "steady" ? "steady" : (s.pace ?? "E"));

/* -------------------------------------------------------------------------- */
/* Step maths                                                                 */
/* -------------------------------------------------------------------------- */

const mid = (b: PaceBand) => (b.fast + b.slow) / 2;
const RECOVER_SEC_PER_KM = 330;

/** Distance of one rep in km (timed reps converted at the step's pace). */
function repKm(s: Step, bands: Record<PaceKey, PaceBand>): number {
  if (s.km !== undefined) return s.km;
  if (s.sec !== undefined) return s.sec / mid(bands[s.pace ?? "E"]);
  return 0;
}

function recoverKm(s: Step): number {
  if (!s.recover) return 0;
  return s.recover.km ?? (s.recover.sec ?? 0) / RECOVER_SEC_PER_KM;
}

interface Segment {
  km: number;
  bar: string;
}

/** Expand steps into to-scale bar segments (rep groups become work/recover pairs). */
function segments(steps: Step[], bands: Record<PaceKey, PaceBand>): Segment[] {
  const out: Segment[] = [];
  for (const s of steps) {
    const n = s.repeat ?? 1;
    const work = intensityOf(stepIntensityKey(s)).bar;
    for (let i = 0; i < n; i++) {
      out.push({ km: repKm(s, bands), bar: work });
      if (s.recover && i < n - 1) out.push({ km: recoverKm(s), bar: INTENSITY[0].bar });
    }
  }
  return out.filter((x) => x.km > 0);
}

const fmtDist = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : `${Math.round(km * 10) / 10} km`);

function stepLine(s: Step, bands: Record<PaceKey, PaceBand>): { label: string; target: string; extra?: string } {
  const band = s.pace ? formatBand(bands[s.pace]) : (s.target ?? "");
  const len = s.sec !== undefined ? `${s.sec} s` : s.km !== undefined ? fmtDist(s.km) : "";
  const paceName = s.pace ? PACE_LABELS[s.pace].replace(/^Plan · /, "") : "";
  switch (s.kind) {
    case "warmup":
      return { label: `Warm-up · ${len}`, target: band, extra: "easy" };
    case "cooldown":
      return { label: `Cool-down · ${len}`, target: band, extra: "easy" };
    case "easy":
      return { label: `${len} easy`, target: band, extra: "HR ≤ 150" };
    case "steady":
      return { label: `${len} steady`, target: band, extra: "HR 151–162" };
    case "strides":
      return { label: `${s.repeat ?? 1} × ${len} strides`, target: "relaxed fast", extra: s.recover?.label };
    case "work":
      return s.repeat
        ? { label: `${s.repeat} × ${len}`, target: band, extra: `${paceName} · ${s.recover?.label ?? ""} between` }
        : { label: `${len} @ ${paceName.toLowerCase()}`, target: band };
  }
}

/* -------------------------------------------------------------------------- */
/* Pieces                                                                     */
/* -------------------------------------------------------------------------- */

function WorkoutBar({ steps, bands }: { steps: Step[]; bands: Record<PaceKey, PaceBand> }) {
  const segs = segments(steps, bands);
  const total = segs.reduce((s, x) => s + x.km, 0);
  if (!total) return null;
  return (
    <div className="flex h-9 w-full items-end gap-[2px] overflow-hidden rounded-lg" aria-hidden>
      {segs.map((seg, i) => {
        const tall = seg.bar.includes("emerald") || seg.bar.includes("white") ? "h-1/2" : seg.bar.includes("teal") || seg.bar.includes("sky") ? "h-3/4" : "h-full";
        return <div key={i} className={`${seg.bar} ${tall} rounded-[3px]`} style={{ flexGrow: seg.km, flexBasis: 0, minWidth: 2 }} />;
      })}
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-white/40">
        <Icon size={10} /> {label}
      </p>
      <p className="mt-0.5 truncate text-lg font-medium tabular-nums text-white sm:text-xl">{value}</p>
    </div>
  );
}

function headlinePace(session: Session, bands: Record<PaceKey, PaceBand>): string {
  const work = session.steps?.find((s) => s.kind === "work" || s.kind === "steady");
  if (work?.pace) return formatBand(bands[work.pace]).replace("/km", "");
  if (work?.target) return work.target.replace("/km", "");
  if (session.pace) return formatBand(bands[session.pace]).replace("/km", "");
  return "—";
}

function SessionPanel({ session, slot, vdot }: { session: Session; slot?: "AM" | "PM"; vdot: number }) {
  const bands = paceBands(vdot);
  const meta = kindMeta[session.kind];
  const Icon = meta.Icon;
  const isRun = session.steps && session.steps.length > 0;
  const p = (t: string) => renderPaceTokens(t, vdot);

  return (
    <div className={`rounded-2xl p-4 ring-1 sm:p-5 ${meta.ring}`}>
      <div className="mb-2 flex items-center gap-2">
        <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg bg-black/40 ${meta.tint}`}>
          <Icon size={15} />
        </span>
        <span className={`text-[10px] font-semibold uppercase tracking-[0.2em] font-mono ${meta.tint}`}>
          {slot ? `${slot} · ` : ""}
          {meta.label}
        </span>
      </div>
      <p className="text-xl font-medium leading-tight text-white sm:text-2xl">{session.title}</p>

      {isRun || session.distance || session.duration ? (
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Stat icon={Route} label="Distance" value={session.km ? fmtDist(session.km) : (session.distance ?? "—")} />
          <Stat icon={Clock} label="Est. time" value={session.duration ?? "—"} />
          <Stat icon={Gauge} label={isRun || session.pace ? "Target /km" : "Zone"} value={isRun || session.pace ? headlinePace(session, bands) : (session.zone ?? "—")} />
        </div>
      ) : null}

      {isRun ? (
        <>
          <div className="mt-4">
            <WorkoutBar steps={session.steps!} bands={bands} />
          </div>
          <ol className="mt-4 space-y-2">
            {session.steps!.map((s, i) => {
              const line = stepLine(s, bands);
              return (
                <li key={i} className="flex items-start gap-3 rounded-lg bg-black/25 px-3 py-2.5">
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${intensityOf(stepIntensityKey(s)).bar}`} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white/90">{line.label}</p>
                    {line.extra ? <p className="text-[11px] text-white/45">{line.extra}</p> : null}
                  </div>
                  <span className="shrink-0 font-mono text-sm tabular-nums text-white">{line.target}</span>
                </li>
              );
            })}
          </ol>
        </>
      ) : session.intervals ? (
        <p className="mt-3 rounded-lg bg-black/25 px-3 py-2.5 font-mono text-xs leading-relaxed text-white/80">{p(session.intervals)}</p>
      ) : null}

      {session.exercises && session.exercises.length > 0 ? (
        <ul className="mt-4 divide-y divide-white/5 rounded-lg bg-black/25">
          {session.exercises.map((ex, i) => (
            <li key={i} className="flex items-baseline justify-between gap-3 px-3 py-2 text-sm">
              <span className="text-white/85">{ex.name}</span>
              <span className="shrink-0 font-mono text-xs text-white/55">{p(ex.sets)}</span>
            </li>
          ))}
          {session.finisher
            ? session.finisher.exercises.map((ex, i) => (
                <li key={`f${i}`} className="flex items-baseline justify-between gap-3 px-3 py-2 text-sm">
                  <span className="text-red-200/90">
                    <span className="mr-1.5 text-[10px] font-mono uppercase tracking-wider text-red-300/70">Finisher</span>
                    {ex.name}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-white/55">{ex.sets}</span>
                </li>
              ))
            : null}
        </ul>
      ) : null}

      {session.notes ? <p className="mt-4 text-[13px] leading-relaxed text-white/60">{p(session.notes)}</p> : null}
    </div>
  );
}

function LoggedActivities({ acts }: { acts: Activity[] }) {
  return (
    <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/[0.05] px-4 py-3">
      <p className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-emerald-300">
        <Check size={11} strokeWidth={3} /> Logged on Strava
      </p>
      <ul className="mt-1.5 space-y-1">
        {acts.map((a) => (
          <li key={a.start} className="flex flex-wrap gap-x-3 text-sm text-white/85">
            <span>{a.type.replace(/([a-z])([A-Z])/g, "$1 $2")}</span>
            {a.km ? <span className="font-mono tabular-nums">{a.km.toFixed(1)} km</span> : null}
            {isFoot(a) && a.paceSecPerKm ? <span className="font-mono tabular-nums text-white/60">{formatPace(a.paceSecPerKm)}/km</span> : null}
            {a.avgHr ? <span className="font-mono tabular-nums text-white/60">HR {a.avgHr}</span> : null}
            {!a.km ? <span className="font-mono tabular-nums text-white/60">{Math.round(a.movingSec / 60)} min</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Today card                                                                 */
/* -------------------------------------------------------------------------- */

interface TodayProps {
  week: Week;
  day: Day;
  next?: Day;
  summary: TrainingSummary | null | undefined;
  done: boolean;
  onToggleDone: () => void;
  onSeeDay: (date: string) => void;
}

export function TodayCard({ week, day, next, summary, done, onToggleDone, onSeeDay }: TodayProps) {
  const sessions = [day.am && { s: day.am, slot: "AM" as const }, day.pm && { s: day.pm, slot: "PM" as const }].filter(Boolean) as {
    s: Session;
    slot: "AM" | "PM";
  }[];
  const logged = (summary?.activities ?? []).filter((a) => a.date === day.date && a.sport !== "other" && a.durationSec >= 300);
  const race = nextRace(day.date);
  const weekday = new Date(`${day.date}T12:00:00Z`).toLocaleDateString("en-CA", { weekday: "long", timeZone: "UTC" });
  const meta = weekTypeMeta[week.type];

  return (
    <section aria-labelledby="today-heading" className="mb-6 overflow-hidden rounded-3xl border border-red-400/30 bg-gradient-to-b from-red-400/[0.07] via-white/[0.02] to-transparent">
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-red-300 font-mono">Today</p>
          <h2 id="today-heading" className="mt-1 text-2xl font-medium tracking-tight sm:text-3xl">
            {weekday} <span className="text-white/40">{formatShortDate(day.date)}</span>
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider ${meta.chip}`}>{meta.label}</span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-white/45">
              Week {week.number} · {phaseById[week.phaseId]?.name}
            </span>
          </div>
        </div>
        {race ? (
          <div className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-right">
            <p className="flex items-center justify-end gap-1 text-[10px] font-mono uppercase tracking-wider text-white/40">
              <Flag size={10} /> {race.name}
            </p>
            <p className="text-lg tabular-nums text-red-200">
              {race.date === day.date ? "Race day" : `${daysBetween(day.date, race.date)} days`}
            </p>
          </div>
        ) : null}
      </div>

      <div className="space-y-3 px-5 pt-4 sm:px-6">
        {sessions.map(({ s, slot }) => (
          <SessionPanel key={slot} session={s} slot={sessions.length > 1 ? slot : undefined} vdot={week.vdot} />
        ))}
        {logged.length ? <LoggedActivities acts={logged} /> : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={onToggleDone}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
            done || logged.length ? "bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/25" : "bg-white text-black hover:bg-white/90"
          }`}
        >
          <Check size={15} strokeWidth={3} />
          {done || logged.length ? "Done" : "Mark done"}
        </button>
        {next ? (
          <button
            type="button"
            onClick={() => onSeeDay(next.date)}
            className="group inline-flex min-w-0 items-center gap-2 text-left text-sm text-white/55 hover:text-white/85"
          >
            <span className="shrink-0 text-[10px] font-mono uppercase tracking-wider text-white/35">Tomorrow</span>
            <span className="truncate">{next.focus}</span>
            <ChevronRight size={14} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
          </button>
        ) : null}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Week strip                                                                 */
/* -------------------------------------------------------------------------- */

interface StripProps {
  week: Week;
  today: string;
  summary: TrainingSummary | null | undefined;
  isDone: (date: string) => boolean;
  onSeeDay: (date: string) => void;
}

const dayLabel = (d: Day) => {
  const km = dayKm(d, true);
  if (km) return `${Math.round(km * 10) / 10}`;
  const kinds = [d.am?.kind, d.pm?.kind];
  if (kinds.includes("lift")) return "Lift";
  if (kinds.includes("hyrox")) return "Hyrox";
  return "Rest";
};

export function WeekStrip({ week, today, summary, isDone, onSeeDay }: StripProps) {
  const actual = summary ? runKmByDate(summary.activities) : new Map<string, number>();
  const doneKm = week.days.reduce((s, d) => s + (d.date <= today ? (actual.get(d.date) ?? 0) : 0), 0);
  const total = week.plannedKm + week.raceKm;

  return (
    <section aria-label="This week" className="mb-10">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/45 font-mono">This week</p>
        <p className="font-mono text-xs tabular-nums text-white/60">
          {doneKm.toFixed(1)} / {Math.round(total)} km
        </p>
      </div>
      <div className="mb-3 h-1 overflow-hidden rounded bg-white/5">
        <div className="h-full rounded bg-emerald-400/70" style={{ width: `${total ? Math.min(100, (doneKm / total) * 100) : 0}%` }} />
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {week.days.map((d) => {
          const isToday = d.date === today;
          const past = d.date < today;
          const rest = [d.am?.kind, d.pm?.kind].every((k) => !k || k === "rest");
          const done = isDone(d.date);
          const missed = past && !done && !rest;
          const km = actual.get(d.date);
          const race = [d.am?.kind, d.pm?.kind].includes("race");
          return (
            <button
              key={d.date}
              type="button"
              onClick={() => onSeeDay(d.date)}
              title={d.focus}
              className={`flex flex-col items-center rounded-xl border px-1 py-2 text-center transition-colors ${
                isToday
                  ? "border-red-400/60 bg-red-400/[0.08]"
                  : race
                    ? "border-yellow-300/40 bg-yellow-300/[0.05]"
                    : "border-white/10 bg-white/[0.02] hover:border-white/25"
              }`}
            >
              <span className={`text-[10px] font-mono uppercase ${isToday ? "text-red-200" : "text-white/45"}`}>{d.day.slice(0, 2)}</span>
              <span className={`mt-0.5 text-sm tabular-nums ${past && !isToday ? "text-white/55" : "text-white"}`}>{dayLabel(d)}</span>
              <span className="mt-1 h-4 text-[10px] font-mono tabular-nums">
                {done ? (
                  <span className="inline-flex items-center gap-0.5 text-emerald-300">
                    <Check size={9} strokeWidth={3} />
                    {km ? km.toFixed(0) : ""}
                  </span>
                ) : missed ? (
                  <span className="text-white/30">missed</span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
