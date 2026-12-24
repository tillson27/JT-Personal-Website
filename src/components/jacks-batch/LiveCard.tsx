import { useEffect, useRef, useState } from "react";
import { STATS, surveyStats, type StatKeyed } from "@/lib/jacks-batch/stats";
import type { Survey } from "@/lib/jacks-batch/types";
import { CardFront } from "./PlayerCard";

/** The card-in-progress, pinned above the questions. Stats jump as answers change. */
export default function LiveCard({ name, survey, photo }: { name: string; survey: Survey; photo: string | null }) {
  const stats = surveyStats(survey);
  const before = useRef<StatKeyed>(stats);
  const [change, setChange] = useState<{ n: number; by: Partial<StatKeyed> }>({ n: 0, by: {} });
  const signature = STATS.map((s) => stats[s.key]).join();

  useEffect(() => {
    const now = surveyStats(survey);
    const by: Partial<StatKeyed> = {};
    for (const { key } of STATS) if (now[key] !== before.current[key]) by[key] = now[key] - before.current[key];
    before.current = now;
    if (Object.keys(by).length) setChange((c) => ({ n: c.n + 1, by }));
    // Only a change in the numbers matters here, not every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return (
    <div className="mt-4 flex items-center gap-4 rounded-lg border border-[color:var(--line)] bg-[color:var(--felt-deep)] p-3">
      <div className="jb-card !w-[84px] shrink-0" aria-hidden>
        <span className="jb-face"><CardFront name={name} survey={survey} photo={photo} /></span>
      </div>
      <dl className="grid flex-1 grid-cols-2 gap-x-4 gap-y-1 text-sm">
        {STATS.map((s) => {
          const by = change.by[s.key];
          return (
            <div key={s.key} className="flex items-baseline justify-between">
              <dt className="text-[color:var(--stock-dim)]">{s.label}</dt>
              <dd className="relative font-semibold tabular-nums">
                {stats[s.key]}
                {by ? (
                  <span key={change.n} aria-hidden className={`jb-bump ${by > 0 ? "text-[color:var(--gold)]" : "text-[color:var(--alert)]"}`}>
                    {by > 0 ? `+${by}` : by}
                  </span>
                ) : null}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
