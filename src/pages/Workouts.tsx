import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronDown, LogOut, Target } from "lucide-react";
import WorkoutsGate from "@/components/workouts/WorkoutsGate";
import DayCard from "@/components/workouts/DayCard";
import SeasonTimeline from "@/components/workouts/SeasonTimeline";
import Dashboard from "@/components/workouts/Dashboard";
import { TodayCard, WeekStrip } from "@/components/workouts/TodayCard";
import { fetchSummary, trainedDates } from "@/lib/training/summary";
import { useQuery } from "@tanstack/react-query";
import { weekTypeMeta } from "@/components/workouts/weekTypes";
import {
  isAuthenticated as checkAuth,
  persistAuth,
  SESSION_KEY,
} from "@/components/workouts/auth";
import {
  season as weeks,
  season,
  phases,
  phaseById,
  goals,
  principles,
  mileageLabel,
  todayIso,
  formatShortDate,
  weekIndexForDate,
  legacyLabelToIso,
} from "@/lib/training";
import { HR_ZONES, PACE_LABELS, formatBand, paceBands, predictRaceSeconds, formatDuration } from "@/lib/training/paces";
import type { PaceKey } from "@/lib/training";
import posthog from "@/lib/posthog";

const LAST_WEEK_KEY = "workouts:lastWeek:v2";
const COMPLETED_KEY = "workouts:completed:v2";
const LEGACY_COMPLETED_KEY = "workouts:completed:v1";
const GOALS_OPEN_KEY = "workouts:goalsOpen:v1";
const TAB_KEY = "workouts:tab:v1";

/** Load completed ISO dates, migrating v1 "Sep 14"-style labels once. */
function loadCompleted(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(COMPLETED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed) ? parsed : []);
    }
    const legacy = JSON.parse(window.localStorage.getItem(LEGACY_COMPLETED_KEY) ?? "[]");
    const migrated = (Array.isArray(legacy) ? legacy : [])
      .map((label: string) => legacyLabelToIso(label))
      .filter((iso): iso is string => Boolean(iso));
    window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(migrated));
    return new Set(migrated);
  } catch {
    return new Set();
  }
}

const PACE_ROWS: PaceKey[] = ["E", "M", "T", "I", "P1", "P5", "P10", "PH", "PM"];

export default function Workouts() {
  const [authed, setAuthed] = useState<boolean>(() => checkAuth());
  // ?date=YYYY-MM-DD previews the page as if it were that day.
  const today = useMemo(() => {
    const q = new URLSearchParams(window.location.search).get("date");
    return q && /^\d{4}-\d{2}-\d{2}$/.test(q) ? q : todayIso();
  }, []);
  const currentWeekIdx = useMemo(() => weekIndexForDate(today), [today]);
  // Always open on the current week; the stored week is only a same-day convenience.
  const [selected, setSelected] = useState<number>(() => {
    try {
      const [day, idx] = (window.localStorage.getItem(LAST_WEEK_KEY) ?? "").split("|");
      const n = parseInt(idx, 10);
      if (day === todayIso() && n >= 0 && n < weeks.length) return n;
    } catch {
      /* storage unavailable */
    }
    return weekIndexForDate(todayIso());
  });

  const [completed, setCompleted] = useState<Set<string>>(loadCompleted);
  const [showPast, setShowPast] = useState(false);
  const [tab, setTabState] = useState<"plan" | "dashboard">(() => {
    try {
      return window.localStorage.getItem(TAB_KEY) === "dashboard" ? "dashboard" : "plan";
    } catch {
      return "plan";
    }
  });
  const setTab = useCallback((t: "plan" | "dashboard") => {
    setTabState(t);
    try {
      window.localStorage.setItem(TAB_KEY, t);
    } catch {
      /* storage unavailable */
    }
  }, []);
  const summaryQuery = useQuery({
    queryKey: ["training-summary"],
    queryFn: fetchSummary,
    enabled: authed,
    staleTime: 5 * 60 * 1000,
  });
  const logged = useMemo(() => trainedDates(summaryQuery.data), [summaryQuery.data]);

  const [goalsOpen, setGoalsOpen] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(GOALS_OPEN_KEY) === "1";
  });

  useEffect(() => {
    document.title = "Josh Tillson – Training";
    const prevBg = document.body.style.background;
    document.body.style.background = "#050505";
    return () => {
      document.body.style.background = prevBg;
    };
  }, []);

  useEffect(() => {
    if (authed) {
      window.localStorage.setItem(LAST_WEEK_KEY, `${today}|${selected}`);
    }
  }, [selected, authed, today]);

  useEffect(() => {
    window.localStorage.setItem(GOALS_OPEN_KEY, goalsOpen ? "1" : "0");
  }, [goalsOpen]);

  const handleAuthenticated = useCallback(() => {
    persistAuth();
    setAuthed(true);
    posthog.capture("workouts access granted");
  }, []);

  const handleLogout = useCallback(() => {
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    setAuthed(false);
  }, []);

  const toggleCompleted = useCallback((date: string) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      window.localStorage.setItem(COMPLETED_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const week = weeks[selected];
  const bands = useMemo(() => paceBands(week.vdot), [week.vdot]);

  const currentWeek = weeks[currentWeekIdx];
  const todayDay = currentWeek.days.find((d) => d.date === today);
  const nextDay = useMemo(() => {
    const all = weeks.flatMap((w) => w.days);
    const i = all.findIndex((d) => d.date === today);
    return i >= 0 ? all[i + 1] : undefined;
  }, [today]);
  const isDone = useCallback((date: string) => completed.has(date) || logged.has(date), [completed, logged]);

  // Jump the week view to a date's week, then scroll its day card into view.
  const pendingScroll = useRef<string | null>(null);
  const seeDay = useCallback((date: string) => {
    pendingScroll.current = date;
    setSelected(weekIndexForDate(date));
  }, []);
  useEffect(() => {
    const date = pendingScroll.current;
    if (!date) return;
    pendingScroll.current = null;
    document.getElementById(`day-${date}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [selected]);

  if (!authed) {
    return <WorkoutsGate onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-dvh bg-[#050505] text-white">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        {/* Header */}
        <div className="mb-10 flex items-start justify-between gap-4">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[11px] text-white/40 hover:text-white/70 transition-colors font-mono uppercase tracking-widest"
            >
              <ArrowLeft size={12} /> Back
            </Link>
            <h1 className="mt-3 text-2xl sm:text-3xl font-medium tracking-tight">
              Training Log
            </h1>
            <p className="mt-1 text-sm text-white/50">
              2026–27 season · Hyrox → Vancouver → 70.3 → La Cloche
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-[11px] text-white/30 hover:text-white/60 transition-colors font-mono uppercase tracking-widest"
            aria-label="Lock"
          >
            <LogOut size={12} /> Lock
          </button>
        </div>

        {/* Goals strip (collapsible) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-transparent"
        >
          <button
            type="button"
            onClick={() => setGoalsOpen((v) => !v)}
            aria-expanded={goalsOpen}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20 sm:px-6"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Target size={13} className="shrink-0 text-red-400" />
              <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/50 font-mono">
                Season Goals
              </p>
              {!goalsOpen ? (
                <p className="hidden truncate text-xs text-white/60 sm:block">
                  Sub-60 Hyrox · Sub-2:50 Vancouver
                </p>
              ) : null}
            </div>
            <ChevronDown
              size={14}
              className={`shrink-0 text-white/40 transition-transform duration-200 ${goalsOpen ? "rotate-180" : ""}`}
            />
          </button>
          {goalsOpen ? (
            <div className="px-5 pb-5 sm:px-6 sm:pb-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-mono mb-1">
                    Hyrox
                  </p>
                  <p className="text-base font-medium">{goals.hyrox}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-mono mb-1">
                    Half-marathon sim
                  </p>
                  <p className="text-base font-medium">{goals.halfSim}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-mono mb-1">
                    Marathon
                  </p>
                  <p className="text-base font-medium">{goals.marathon}</p>
                </div>
              </div>
            </div>
          ) : null}
        </motion.div>

        {/* Plan / Dashboard tabs */}
        <div className="mb-8 inline-flex rounded-xl border border-white/10 p-1" role="tablist" aria-label="View">
          {(["plan", "dashboard"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-2 text-[11px] font-mono uppercase tracking-widest transition-colors ${
                tab === t ? "bg-white/10 text-white" : "text-white/45 hover:text-white/75"
              }`}
            >
              {t === "plan" ? "Plan" : "Dashboard"}
            </button>
          ))}
        </div>

        {tab === "dashboard" ? (
          <Dashboard summary={summaryQuery.data} today={today} isLoading={summaryQuery.isLoading} />
        ) : (
        <>
        {todayDay ? (
          <>
            <TodayCard
              week={currentWeek}
              day={todayDay}
              next={nextDay}
              summary={summaryQuery.data}
              done={isDone(today)}
              onToggleDone={() => toggleCompleted(today)}
              onSeeDay={seeDay}
            />
            <WeekStrip week={currentWeek} today={today} summary={summaryQuery.data} isDone={isDone} onSeeDay={seeDay} />
          </>
        ) : null}

        <SeasonTimeline today={today} selectedWeek={selected} onSelectWeek={setSelected} />

        {/* Week picker, grouped by phase */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/40 font-mono">
              Select Week
            </p>
            <button
              type="button"
              onClick={() => setSelected(currentWeekIdx)}
              className="rounded-md border border-red-400/30 px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-red-300 hover:bg-red-400/[0.06]"
            >
              Jump to this week
            </button>
          </div>
          {phases
            .filter((p) => showPast || !p.done || season[selected].phaseId === p.id)
            .map((p) => (
              <div key={p.id}>
                <p className="mb-1.5 text-[10px] font-mono uppercase tracking-wider text-white/45">
                  {p.name}
                  <span className="ml-2 normal-case tracking-normal text-white/30">{p.summary}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {weeks.map((w, i) => {
                    if (w.phaseId !== p.id) return null;
                    const isActive = i === selected;
                    const isCurrent = i === currentWeekIdx;
                    const meta = weekTypeMeta[w.type];
                    return (
                      <button
                        key={w.startDate}
                        onClick={() => setSelected(i)}
                        title={`${meta.label} · ${formatShortDate(w.startDate)} – ${formatShortDate(w.endDate)}`}
                        className={`relative rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                          isActive
                            ? "border-white/40 bg-white/10"
                            : isCurrent
                              ? "border-red-400/40 bg-red-400/[0.05]"
                              : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden />
                          <span className={`text-xs font-mono ${isActive ? "text-white" : "text-white/60"}`}>
                            W{w.number}
                          </span>
                        </div>
                        <div className={`mt-0.5 text-[10px] font-mono ${isActive ? "text-white/70" : "text-white/40"}`}>
                          {mileageLabel(w)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          {phases.some((p) => p.done) ? (
            <button
              type="button"
              onClick={() => setShowPast((v) => !v)}
              className="text-[10px] font-mono uppercase tracking-wider text-white/35 hover:text-white/60"
            >
              {showPast ? "Hide completed phases" : "Show completed phases"}
            </button>
          ) : null}
        </div>

        {/* Week header */}
        <motion.div
          key={selected}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-6"
        >
          <div className="flex items-baseline justify-between gap-4 mb-2">
            <h2 className="text-xl sm:text-2xl font-medium">
              Week {week.number}
              <span className="ml-3 text-white/40 font-mono text-sm">
                {formatShortDate(week.startDate)} – {formatShortDate(week.endDate)}
              </span>
            </h2>
            <span className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-white/70 font-mono">
              {mileageLabel(week)}
            </span>
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider ${weekTypeMeta[week.type].chip}`}>
              {weekTypeMeta[week.type].label}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">
              {phaseById[week.phaseId]?.name}
            </span>
            {week.provisional ? (
              <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-white/45">
                Provisional · re-tuned from Strava data
              </span>
            ) : null}
            <p className="w-full text-sm text-white/60">{week.focus}</p>
          </div>
          <p className="rounded-lg border border-white/10 bg-white/[0.02] p-4 text-[13px] text-white/70 leading-relaxed">
            {week.notes}
          </p>
        </motion.div>

        {/* Days */}
        <div className="space-y-4">
          {week.days.map((day) => {
            const isToday = day.date === today && selected === currentWeekIdx;
            return (
              <div key={day.day} id={`day-${day.date}`} className="scroll-mt-6">
                <DayCard
                  day={day}
                  vdot={week.vdot}
                  isToday={isToday}
                  completed={completed.has(day.date) || logged.has(day.date)}
                  logged={logged.has(day.date)}
                  onToggleComplete={() => toggleCompleted(day.date)}
                />
              </div>
            );
          })}
        </div>

        {/* Pace reference */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mt-12 rounded-2xl border border-white/10 bg-white/[0.02] p-6"
        >
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/50 font-mono">
            Pace Reference · VDOT {week.vdot} · predicts {formatDuration(predictRaceSeconds(week.vdot, 21097.5))} half ·{" "}
            {formatDuration(predictRaceSeconds(week.vdot, 42195))} marathon
          </p>
          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            {PACE_ROWS.map((key) => (
              <div
                key={key}
                className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-2"
              >
                <span className="text-white/70">{PACE_LABELS[key]}</span>
                <span className="text-white/90 font-mono text-xs">{formatBand(bands[key])}</span>
              </div>
            ))}
          </div>
          <p className="mt-5 mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/50 font-mono">
            HR zones · LTHR 173 · max 196
          </p>
          <div className="grid gap-2 sm:grid-cols-5 text-xs">
            {HR_ZONES.map((z) => (
              <div key={z.key} className="rounded-lg border border-white/10 px-3 py-2">
                <p className="font-mono text-white/40">{z.key}</p>
                <p className="text-white/80">{z.label}</p>
                <p className="font-mono text-white/60">{z.range}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Principles */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-6"
        >
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/50 font-mono">
            Guardrails
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {principles.map((p) => (
              <div key={p.title}>
                <p className="text-sm font-medium text-white">{p.title}</p>
                <p className="mt-1 text-[13px] text-white/60 leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </motion.section>

        </>
        )}

        <p className="mt-10 text-center text-[10px] text-white/25 font-mono">
          Adjust as needed. Listen to the body. Trust the process.
        </p>
      </div>
    </div>
  );
}
