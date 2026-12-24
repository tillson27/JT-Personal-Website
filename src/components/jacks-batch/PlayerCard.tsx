import { useState, type CSSProperties } from "react";
import { overall, STATS, surveyStats } from "@/lib/jacks-batch/stats";
import { SPORTS } from "@/lib/jacks-batch/survey";
import type { Sport, Survey } from "@/lib/jacks-batch/types";

const SPORT_COLOUR: Record<Sport, string> = {
  hockey: "#1f4e8c",
  basketball: "#b5471b",
  football: "#5b2a86",
  baseball: "#a3202f",
};

export default function PlayerCard({ name, survey, photo }: { name: string; survey: Survey; photo: string | null }) {
  const [flipped, setFlipped] = useState(false);
  const stats = surveyStats(survey);
  const sport = survey.sport ?? "hockey";
  const facts = [
    survey.hometown,
    survey.yearsKnown ? `${survey.yearsKnown} years with Jack` : null,
  ].filter(Boolean);

  return (
    <div className="jb-card" data-flipped={flipped} style={{ "--sport": SPORT_COLOUR[sport] } as CSSProperties}>
      <button type="button" className="jb-card-inner" onClick={() => setFlipped((f) => !f)}
        aria-label={`${name}'s player card, showing the ${flipped ? "back" : "front"}. Flip it.`}>
        <span className="jb-face" aria-hidden={flipped}>
          <span className="jb-face-in">
            <span className="jb-photo block">
              {photo ? <img src={photo} alt="" /> : (
                <span className="jb-display absolute inset-0 grid place-items-center text-[42cqw] text-white/25">
                  {name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                </span>
              )}
              <span className="absolute left-0 top-0 rounded-br-[3cqw] bg-[color:var(--stock)] px-[3.5cqw] pb-[1.5cqw] pt-[1cqw] text-center">
                <span className="jb-display block text-[15cqw]">{overall(stats)}</span>
              </span>
            </span>
            <span className="block border-t-[1.2cqw] border-[color:var(--sport)] px-[4.5cqw] pb-[3.5cqw] pt-[2.5cqw]">
              <span className="jb-display block truncate text-[11cqw]">{survey.nickname || name}</span>
              <span className="mt-[0.5cqw] flex justify-between gap-2 text-[4.4cqw] font-medium">
                <span className="truncate">{survey.nickname ? name : SPORTS[sport].label}</span>
                <span className="shrink-0 text-[color:var(--sport)]">{survey.position}</span>
              </span>
            </span>
          </span>
        </span>

        <span className="jb-face jb-face-back" aria-hidden={!flipped}>
          <span className="jb-face-in p-[5cqw]">
            <span className="jb-display block truncate text-[9cqw]">{name}</span>
            {facts.length ? <span className="block text-[4cqw]">{facts.join(", ")}</span> : null}
            <span className="mt-[4cqw] block space-y-[2.2cqw]">
              {STATS.map((s) => (
                <span key={s.key} className="grid grid-cols-[24cqw_1fr_8cqw] items-center gap-[2.5cqw] text-[4.3cqw] font-medium">
                  <span>{s.label}</span>
                  <span className="block h-[2.2cqw] rounded-full bg-black/10">
                    <span className="block h-full rounded-full bg-[color:var(--sport)]" style={{ width: `${stats[s.key]}%` }} />
                  </span>
                  <span className="text-right tabular-nums">{stats[s.key]}</span>
                </span>
              ))}
            </span>
            {survey.signatureMove ? (
              <span className="mt-auto block border-t border-black/20 pt-[3cqw] text-[4.3cqw] leading-snug">
                <strong className="block font-semibold">Signature move</strong>
                {survey.signatureMove}
              </span>
            ) : null}
          </span>
        </span>
      </button>
    </div>
  );
}
