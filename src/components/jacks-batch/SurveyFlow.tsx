import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { messageFor, savePhoto, saveSurvey } from "@/lib/jacks-batch/api";
import { toCardPhoto } from "@/lib/jacks-batch/photo";
import { isAnswered, stepsFor, type Option, type Step } from "@/lib/jacks-batch/survey";
import type { BatchState, Stay, Survey } from "@/lib/jacks-batch/types";

interface Props {
  auth: string;
  state: BatchState;
  onDone: () => void;
  onCancel?: () => void;
}

const draftKey = (id: string) => `jacks-batch:draft:${id}`;

function loadDraft(state: BatchState): Survey {
  try {
    const raw = window.localStorage.getItem(draftKey(state.me.id));
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through to saved answers */
  }
  return state.me.survey ?? {};
}

export default function SurveyFlow({ auth, state, onDone, onCancel }: Props) {
  const [answers, setAnswers] = useState<Survey>(() => loadDraft(state));
  const [stepId, setStepId] = useState("attending");
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const steps = useMemo(() => stepsFor(answers, state), [answers, state]);
  const index = Math.max(0, steps.findIndex((s) => s.id === stepId));
  const step = steps[index];
  const last = index === steps.length - 1;
  const ready = isAnswered(step, answers, state);

  useEffect(() => {
    try {
      window.localStorage.setItem(draftKey(state.me.id), JSON.stringify(answers));
    } catch {
      /* answers still live in memory */
    }
  }, [answers, state.me.id]);

  // Move focus to the new question so keyboard and screen reader users follow along.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
    window.scrollTo(0, 0);
  }, [stepId]);

  const patch = (change: Partial<Survey>) => setAnswers((a) => ({ ...a, ...change }));

  const goBack = () => {
    setError("");
    if (index > 0) setStepId(steps[index - 1].id);
    else onCancel?.();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready || busy) return;
    if (!last) {
      setStepId(steps[index + 1].id);
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (photo) {
        await savePhoto(auth, photo);
        setPhoto(null);
      }
      await saveSurvey(auth, answers);
      try {
        window.localStorage.removeItem(draftKey(state.me.id));
      } catch {
        /* nothing to clean up */
      }
      onDone();
    } catch (err) {
      setError(messageFor(err));
      setBusy(false);
    }
  };

  const pickPhoto = async (file?: File) => {
    if (!file) return;
    setError("");
    try {
      setPhoto(await toCardPhoto(file));
    } catch (err) {
      setError(messageFor(err));
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-6 pt-5">
      <div className="flex items-center gap-4">
        <button type="button" onClick={goBack} aria-label="Back" disabled={index === 0 && !onCancel}
          className="-ml-3 grid h-12 w-12 place-items-center disabled:opacity-30">
          <ArrowLeft size={22} />
        </button>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[color:var(--felt-raised)]" role="progressbar"
          aria-label="Survey progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index + 1}>
          <div className="h-full bg-[image:var(--foil)] transition-[width] duration-300" style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
        </div>
        <span className="text-sm tabular-nums text-[color:var(--stock-dim)]">{index + 1} of {steps.length}</span>
      </div>

      <div className="flex-1 py-10">
        <p className="mb-2 text-[color:var(--stock-dim)]">{step.section}</p>
        <h1 ref={heading} tabIndex={-1} className="text-[2.75rem] !outline-none">{step.title}</h1>
        {step.help ? <p className="mt-3 text-[color:var(--stock-dim)]">{step.help}</p> : null}
        <div className="mt-8">
          <StepBody step={step} answers={answers} patch={patch} stays={state.stays}
            photo={photo ?? state.me.photo} onPhoto={pickPhoto} />
        </div>
        {error ? <p role="alert" className="mt-5 text-[color:var(--alert)]">{error}</p> : null}
      </div>

      <div className="sticky bottom-0 -mx-6 border-t border-[color:var(--line)] bg-[color:var(--felt-deep)] px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button className="jb-btn w-full" disabled={!ready || busy}>
          {busy ? "Saving…" : last ? "Save my answers" : "Next"}
        </button>
      </div>
    </form>
  );
}

function StepBody({ step, answers, patch, stays, photo, onPhoto }: {
  step: Step;
  answers: Survey;
  patch: (change: Partial<Survey>) => void;
  stays: Stay[];
  photo: string | null;
  onPhoto: (file?: File) => void;
}) {
  if (step.type === "choice") {
    const options: Option[] = typeof step.options === "function" ? step.options(answers) : step.options;
    return (
      <div className="space-y-2.5" role="group" aria-label={step.title}>
        {options.map((o) => (
          <button key={o.value} type="button" className="jb-option" aria-pressed={answers[step.key] === o.value}
            onClick={() => patch({ [step.key]: o.value })}>
            <span className="font-medium">{o.label}</span>
            {o.hint ? <span className="block text-sm opacity-75">{o.hint}</span> : null}
          </button>
        ))}
      </div>
    );
  }

  if (step.type === "fields") {
    return (
      <div className="space-y-5">
        {step.fields.map((f) => {
          const shared = {
            id: `jb-${f.key}`,
            className: "jb-input",
            placeholder: f.placeholder,
            maxLength: f.max,
            value: String(answers[f.key] ?? ""),
          };
          return (
            <div key={f.key}>
              <label htmlFor={shared.id} className="mb-2 block font-medium">{f.label}</label>
              {f.long ? (
                <textarea {...shared} rows={3} onChange={(e) => patch({ [f.key]: e.target.value })} />
              ) : (
                <input {...shared} inputMode={f.numeric ? "numeric" : undefined}
                  onChange={(e) => patch({ [f.key]: f.numeric ? e.target.value.replace(/\D/g, "") : e.target.value })} />
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (step.type === "rank") {
    const rank = (answers.stayRank ?? []).filter((id) => stays.some((s) => s.id === id));
    const toggle = (id: string) => patch({ stayRank: rank.includes(id) ? rank.filter((r) => r !== id) : [...rank, id] });
    return (
      <ul className="space-y-3">
        {stays.map((s) => {
          const at = rank.indexOf(s.id);
          return (
            <li key={s.id}>
              <button type="button" className="jb-option !flex gap-4" aria-pressed={at >= 0} onClick={() => toggle(s.id)}
                aria-label={`${s.name}, ${at >= 0 ? `ranked ${at + 1}` : "not ranked"}`}>
                <span className="jb-display w-7 shrink-0 text-4xl tabular-nums" aria-hidden>{at >= 0 ? at + 1 : "–"}</span>
                <span className="min-w-0">
                  <span className="block font-semibold">{s.name}, {s.area}</span>
                  <span className="block text-sm opacity-80">
                    ${s.total.toLocaleString("en-CA")} total, about ${Math.round(s.total / 12)} each with 12. {s.drive}.
                  </span>
                  <span className="mt-2 block text-[0.9375rem]">{s.good}</span>
                  <span className="mt-1 block text-[0.9375rem]"><strong className="font-semibold">The catch:</strong> {s.catch}</span>
                </span>
              </button>
              <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center px-1 text-sm">See {s.name} on Airbnb</a>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div>
      {photo ? (
        <img src={photo} alt="Your card photo" className="mb-4 aspect-[4/5] w-48 rounded-lg object-cover" />
      ) : null}
      <label className="jb-btn jb-btn-quiet cursor-pointer focus-within:outline focus-within:outline-[3px] focus-within:outline-[color:var(--gold)]">
        {photo ? "Choose a different photo" : "Choose a photo"}
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => onPhoto(e.target.files?.[0])} />
      </label>
      {!photo ? <p className="mt-4 text-[color:var(--stock-dim)]">No photo handy? Skip it and add one later.</p> : null}
    </div>
  );
}
