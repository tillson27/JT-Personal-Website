import { useState, type CSSProperties } from "react";
import { overall, STATS, surveyStats } from "@/lib/jacks-batch/stats";
import { OWN, QUIZ, SPORTS } from "@/lib/jacks-batch/survey";
import { titleFor } from "@/lib/jacks-batch/titles";
import type { Chirp, Survey } from "@/lib/jacks-batch/types";

interface CardProps {
  name: string;
  survey: Survey;
  photo: string | null;
}

const colours = (survey: Survey) => {
  const title = titleFor(survey.title);
  return { "--ink-c": title.ink, "--pop-c": title.pop } as CSSProperties;
};

/** The loose shapes every early-90s card had behind the photo. */
function Confetti() {
  return (
    <svg viewBox="0 0 250 350" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
      <rect width="250" height="350" fill="var(--ink-c)" />
      <path d="M0 0H120L0 170Z" fill="var(--pop-c)" />
      <path d="M250 350H110L250 150Z" fill="var(--pop-c)" />
      <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M178 14l10 12 10-12 10 12 10-12 10 12" />
        <path d="M8 268l9 11 9-11 9 11" />
      </g>
      <g fill="#fff">
        <circle cx="236" cy="62" r="5" /><circle cx="236" cy="80" r="5" /><circle cx="236" cy="98" r="5" />
        <path d="M7 196l12 7-12 7z" /><path d="M7 218l12 7-12 7z" />
      </g>
    </svg>
  );
}

export function CardFront({ name, survey, photo }: CardProps) {
  const title = titleFor(survey.title);
  const sport = SPORTS[survey.sport ?? "hockey"];
  return (
    <span className="jb-face-in" style={colours(survey)}>
      <Confetti />
      <span className="jb-window">
        {photo ? <img src={photo} alt="" /> : (
          <span className="jb-display grid h-full place-items-center text-[38cqw] text-[color:var(--ink-c)]">
            {name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
          </span>
        )}
      </span>
      <span className="jb-burst">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          <path fill="#fff" stroke="var(--ink-c)" strokeWidth="4" strokeLinejoin="round"
            d="M50 3l9 14 15-8 2 17 17 0-6 16 11 10-13 10 6 16-17 0-2 17-15-8-9 12-9-12-15 8-2-17-17 0 6-16L-1 52l12-10-6-16 17 0 2-17 15 8z" />
        </svg>
        <span className="jb-display relative text-[12.5cqw] text-[color:var(--ink-c)]">{overall(surveyStats(survey))}</span>
      </span>
      {title.name ? <span className="jb-ribbon jb-display">{title.name}<span className="ml-[2cqw] opacity-80">1/1</span></span> : null}
      <span className="jb-nameplate">
        <span className="jb-display block truncate text-[12cqw]">{survey.nickname || name}</span>
      </span>
      <span className="absolute inset-x-[5cqw] bottom-[3cqw] flex justify-between gap-2 text-[4.4cqw] font-semibold text-white">
        <span className="jb-chip truncate">{survey.nickname ? name : sport.label}</span>
        {survey.position ? <span className="jb-chip shrink-0">{survey.position}</span> : null}
      </span>
    </span>
  );
}

function CardBack({ name, survey, chirps }: { name: string; survey: Survey; chirps: Chirp[] }) {
  const stats = surveyStats(survey);
  const facts = [
    survey.hometown,
    survey.sport ? `${SPORTS[survey.sport].label}${survey.position ? `, ${survey.position.toLowerCase()}` : ""}` : null,
    survey.yearsKnown ? `Knows Jack ${survey.yearsKnown} ${Number(survey.yearsKnown) === 1 ? "year" : "years"}` : null,
  ].filter(Boolean);
  const chirp = chirps.find((c) => !c.hidden);
  const own = QUIZ.find((q) => survey[q.id] === OWN.value && survey.quizOwn?.[q.id]);
  const notes = [
    own ? { label: own.short, body: survey.quizOwn![own.id] } : null,
    survey.signatureMove ? { label: "Signature move", body: survey.signatureMove } : null,
    survey.selfChirp ? { label: "In his own words", body: survey.selfChirp } : null,
    chirp ? { label: `${chirp.name} says`, body: chirp.line } : null,
  ].filter(Boolean).slice(-3) as { label: string; body: string }[];

  return (
    <span className="jb-face-in jb-back" style={colours(survey)}>
      <span className="block bg-[color:var(--ink-c)] px-[4.5cqw] pb-[2.5cqw] pt-[3cqw] text-white">
        <span className="jb-display block truncate text-[9.5cqw]">{name}</span>
        <span className="block truncate text-[4cqw] font-medium text-[color:var(--pop-c)]">{titleFor(survey.title).name || "Title not claimed yet"}</span>
      </span>
      <span className="block px-[4.5cqw] pt-[2.5cqw]">
        <span className="block text-[3.7cqw] leading-snug">{facts.join(". ")}{facts.length ? "." : ""}</span>
        <span className="mt-[2.5cqw] block border-y-[0.6cqw] border-[color:var(--ink-c)]">
          {STATS.map((s, i) => (
            <span key={s.key} className={`grid grid-cols-[25cqw_1fr_9cqw] items-center gap-[2cqw] px-[1.5cqw] py-[1cqw] text-[4.1cqw] font-medium ${i % 2 ? "" : "bg-black/[0.07]"}`}>
              <span>{s.label}</span>
              <span className="block h-[2.4cqw] bg-black/10">
                <span className="block h-full bg-[color:var(--ink-c)]" style={{ width: `${stats[s.key]}%` }} />
              </span>
              <span className="text-right font-semibold tabular-nums">{stats[s.key]}</span>
            </span>
          ))}
        </span>
      </span>
      <span className="flex min-h-0 flex-1 flex-col justify-center gap-[1.8cqw] px-[4.5cqw] py-[2cqw]">
        {notes.map((n) => (
          <span key={n.label} className="block text-[3.8cqw] leading-tight">
            <strong className="font-semibold text-[color:var(--ink-c)]">{n.label}: </strong>
            <span className="break-words">{n.body}</span>
          </span>
        ))}
      </span>
      <span className="flex justify-between bg-[color:var(--pop-c)] px-[4.5cqw] py-[1.2cqw] text-[3.4cqw] font-semibold">
        <span>Jack's Batch 1990-ish series</span><span>1 of 1</span>
      </span>
    </span>
  );
}

export default function PlayerCard({ name, survey, photo, chirps = [] }: CardProps & { chirps?: Chirp[] }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="jb-card" data-flipped={flipped}>
      <button type="button" className="jb-card-inner" onClick={() => setFlipped((f) => !f)}
        aria-label={`${name}'s player card, showing the ${flipped ? "back" : "front"}. Flip it.`}>
        <span className="jb-face" aria-hidden={flipped}><CardFront name={name} survey={survey} photo={photo} /></span>
        <span className="jb-face jb-face-back" aria-hidden={!flipped}><CardBack name={name} survey={survey} chirps={chirps} /></span>
      </button>
    </div>
  );
}
