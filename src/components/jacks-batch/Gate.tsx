import { useState, type FormEvent } from "react";
import { claim, enter, messageFor } from "@/lib/jacks-batch/api";
import type { RosterEntry } from "@/lib/jacks-batch/types";

export default function Gate({ onSignedIn, notice }: { onSignedIn: (token: string) => void; notice?: string }) {
  const [password, setPassword] = useState("");
  const [people, setPeople] = useState<RosterEntry[] | null>(null);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);

  const attempt = async (work: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (err) {
      setError(messageFor(err));
      setShake((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    attempt(async () => {
      setPeople((await enter(password)).people);
      window.scrollTo(0, 0);
    });
  };

  const problem = error || notice;
  const alert = problem ? <p role="alert" className="mt-3 text-[color:var(--alert)]">{problem}</p> : null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 py-10">
      <h1 className="text-7xl">Jack's Batch</h1>
      <p className="mt-3 text-lg text-[color:var(--stock-dim)]">Feb 5–7, 2027. Langley-ish.</p>

      {!people ? (
        <form key={shake} onSubmit={submit} className={`mt-10 ${shake ? "jb-shake" : ""}`}>
          <label htmlFor="jb-password" className="mb-2 block font-medium">Password</label>
          <input id="jb-password" className="jb-input" value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="go" autoFocus />
          {alert}
          <button className="jb-btn mt-5 w-full" disabled={busy || !password.trim()}>Go in</button>
        </form>
      ) : (
        <div className="mt-10">
          <h2 className="mb-4 text-3xl">Who are you?</h2>
          {alert}
          <div className="grid grid-cols-2 gap-2">
            {people.map((p) => (
              <button key={p.id} type="button" className="jb-option" disabled={busy}
                onClick={() => attempt(async () => onSignedIn((await claim({ password, id: p.id })).token))}>
                <span className="block font-medium">{p.name}</span>
                {p.done ? <span className="block text-sm text-[color:var(--stock-dim)]">Answered</span> : null}
              </button>
            ))}
          </div>
          <p className="mt-4 text-[color:var(--stock-dim)]">Not on the list? Say so in the group chat.</p>
        </div>
      )}
    </main>
  );
}
