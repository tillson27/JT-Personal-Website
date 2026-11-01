import { useMemo } from "react";
import { Flag } from "lucide-react";
import {
  daysBetween,
  formatShortDate,
  nextRace,
  phases,
  races,
  season,
  type Race,
} from "@/lib/training";

interface Props {
  today: string;
  selectedWeek: number;
  onSelectWeek: (idx: number) => void;
}

const seasonStart = season[0].startDate;
const seasonDays = daysBetween(seasonStart, season[season.length - 1].endDate) + 1;
const pct = (iso: string) => `${(Math.min(Math.max(daysBetween(seasonStart, iso), 0), seasonDays) / seasonDays) * 100}%`;

const priorityTone: Record<Race["priority"], string> = {
  "A+": "bg-yellow-300",
  A: "bg-red-400",
  "A-": "bg-red-300",
  "B+": "bg-cyan-300",
  B: "bg-cyan-200",
  C: "bg-white/60",
};

export default function SeasonTimeline({ today, selectedWeek, onSelectWeek }: Props) {
  const upcoming = useMemo(() => nextRace(today), [today]);
  const daysOut = upcoming ? daysBetween(today, upcoming.date) : null;
  const selected = season[selectedWeek];

  return (
    <section className="mb-8 rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/40 font-mono">Season</p>
          <p className="mt-1 text-sm text-white/60">
            {formatShortDate(seasonStart)} 2026 → {formatShortDate(season[season.length - 1].endDate)} 2027 · {season.length} weeks
          </p>
        </div>
        {upcoming && daysOut !== null ? (
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/40 font-mono">Next race</p>
            <p className="mt-1 text-sm text-white">
              {upcoming.name}
              {upcoming.provisional ? <span className="text-white/40"> (tbc)</span> : null}
            </p>
            <p className="font-mono text-xs text-red-300">
              {daysOut === 0 ? "Today" : `${daysOut} days`} · {upcoming.goal}
            </p>
          </div>
        ) : null}
      </div>

      {/* Phase bar */}
      <div className="relative pt-6">
        <div className="flex h-8 overflow-hidden rounded-lg border border-white/10">
          {phases.map((p) => {
            const firstIdx = season.findIndex((w) => w.phaseId === p.id);
            const isSelected = selected.phaseId === p.id;
            const width = ((daysBetween(p.start, p.end) + 1) / seasonDays) * 100;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectWeek(firstIdx)}
                title={`${p.name} · ${formatShortDate(p.start)} – ${formatShortDate(p.end)}\n${p.summary}`}
                style={{ width: `${width}%` }}
                className={`min-w-0 border-r border-white/10 px-1 text-[9px] font-mono uppercase tracking-wider transition-colors last:border-r-0 ${
                  isSelected
                    ? "bg-white/15 text-white"
                    : p.done
                      ? "bg-white/[0.02] text-white/25 hover:bg-white/[0.06]"
                      : "bg-white/[0.04] text-white/55 hover:bg-white/[0.08]"
                }`}
              >
                <span className="block truncate">{p.short}</span>
              </button>
            );
          })}
        </div>

        {/* Race markers */}
        {races.map((r) => (
          <div
            key={r.id}
            className="pointer-events-none absolute top-0 -translate-x-1/2"
            style={{ left: pct(r.date) }}
            title={`${r.name} · ${formatShortDate(r.date)}`}
          >
            <Flag size={12} className={`${r.provisional ? "text-white/40" : "text-white/80"}`} />
            <span className={`mx-auto mt-0.5 block h-1.5 w-1.5 rounded-full ${priorityTone[r.priority]}`} />
          </div>
        ))}

        {/* Today marker */}
        <div className="pointer-events-none absolute bottom-0 top-5 w-px bg-red-400" style={{ left: pct(today) }}>
          <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 font-mono text-[9px] uppercase text-red-300">now</span>
        </div>
      </div>

      {/* Race list */}
      <div className="mt-8 grid gap-2 sm:grid-cols-3">
        {races.map((r) => {
          const past = r.date < today;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectWeek(season.findIndex((w) => r.date >= w.startDate && r.date <= w.endDate))}
              className={`rounded-lg border px-3 py-2 text-left transition-colors hover:border-white/25 ${
                past ? "border-white/5 opacity-50" : "border-white/10"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${priorityTone[r.priority]}`} />
                <span className="truncate text-xs text-white/85">{r.name}</span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-white/45">
                {formatShortDate(r.date)} {r.date.slice(0, 4)}
                {r.provisional ? " · tbc" : ""} · {r.goal}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
