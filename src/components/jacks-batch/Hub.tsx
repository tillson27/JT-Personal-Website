import { lazy, Suspense, type ReactNode } from "react";
import { voteClosed } from "@/lib/jacks-batch/survey";
import type { BatchState, Person } from "@/lib/jacks-batch/types";

const PlayerCard = lazy(() => import("./PlayerCard"));
// BC is on permanent daylight time (UTC-7) from late 2026.
const START = Date.parse("2027-02-05T16:00:00-07:00");

const ARRIVAL: Record<string, string> = {
  friAfternoon: "Friday afternoon", friEvening: "Friday evening", saturday: "Saturday", unsure: "time not set",
};

function Section({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <section className="border-t border-[color:var(--line)] py-9">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-4xl">{title}</h2>
        {aside ? <p className="text-[color:var(--stock-dim)]">{aside}</p> : null}
      </div>
      {children}
    </section>
  );
}

const list = (people: Person[]) => people.map((p) => p.name).join(", ");

export default function Hub({ state, onEdit, onSignOut }: { state: BatchState; onEdit: () => void; onSignOut: () => void }) {
  const { me, people, stays, votes, booking } = state;
  const days = Math.max(0, Math.ceil((START - Date.now()) / 86_400_000));
  const group = (a: Person["attending"]) => people.filter((p) => p.attending === a);
  const inn = group("in");
  const part = group("part");
  const out = group("out");
  const waiting = people.filter((p) => !p.done);
  const coming = people.filter((p) => p.attending === "in" || p.attending === "part");
  const drivers = coming.filter((p) => p.transport === "driveSeats");
  const riders = coming.filter((p) => p.transport === "needRide" || p.transport === "flying");
  const booked = booking ? stays.find((s) => s.id === booking.stayId) : null;
  const top = Math.max(1, ...votes.standings.map((s) => s.points));
  const planDays = [...new Set(state.plan.map((p) => p.day))];

  return (
    <main className="mx-auto max-w-2xl px-6 pb-16 pt-10">
      <header className="pb-10">
        <h1 className="text-7xl sm:text-8xl">Jack's Batch</h1>
        <p className="mt-4 text-xl">
          {days > 0 ? <><strong className="font-semibold text-[color:var(--gold)]">{days} {days === 1 ? "day" : "days"}</strong> to go. Friday, Feb 5 to Sunday, Feb 7.</> : "It's on. Friday, Feb 5 to Sunday, Feb 7."}
        </p>
      </header>

      {!me.isGuest && me.survey ? (
        <Section title="Your card">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <Suspense fallback={<div className="jb-card" />}>
              <PlayerCard name={me.name} survey={me.survey} photo={me.photo} />
            </Suspense>
            <div className="sm:pt-4">
              <p>Tap to flip it. Your answers set the stats, and the boys get their say later.</p>
              <p className="mt-3">Jack doesn't know about the cards. Keep it that way.</p>
              <button type="button" className="jb-btn jb-btn-quiet mt-5" onClick={onEdit}>Change my answers</button>
            </div>
          </div>
        </Section>
      ) : null}

      {booking && booked ? (
        <Section title="The house" aside="Booked">
          <p className="text-xl font-semibold">{booked.name}, {booked.area}</p>
          <p className="mt-1">{booking.address}</p>
          <p className="mt-3">Check in {booking.checkIn}. Check out {booking.checkOut}.</p>
          {booking.notes ? <p className="mt-3">{booking.notes}</p> : null}
          <a href={booked.url} target="_blank" rel="noreferrer" className="mt-1 inline-block py-2.5">See it on Airbnb</a>
        </Section>
      ) : stays.length ? (
        <Section title="The house" aside={voteClosed(state) ? "Voting has closed" : state.voteClosesLabel ? `Vote by ${state.voteClosesLabel}` : undefined}>
          {votes.ballots === 0 ? <p className="mb-5">No votes yet.</p> : (
            <p className="mb-5">{votes.ballots} {votes.ballots === 1 ? "vote" : "votes"} in. A first choice is worth {stays.length} points, a last choice 1.</p>
          )}
          <ol className="space-y-5">
            {votes.standings.map((v) => {
              const s = stays.find((x) => x.id === v.id)!;
              return (
                <li key={v.id}>
                  <div className="flex justify-between gap-4">
                    <a href={s.url} target="_blank" rel="noreferrer" className="-my-2.5 inline-block py-2.5 font-semibold">{s.name}, {s.area}</a>
                    <span className="shrink-0 tabular-nums">{v.points} {v.points === 1 ? "pt" : "pts"}</span>
                  </div>
                  <div className="mt-2 h-2.5 rounded-full bg-[color:var(--felt-raised)]">
                    <div className="h-full rounded-full bg-[color:var(--gold)]" style={{ width: `${(v.points / top) * 100}%` }} />
                  </div>
                  <p className="mt-1.5 text-sm text-[color:var(--stock-dim)]">
                    ${s.total.toLocaleString("en-CA")} total. Sleeps {s.sleeps}. {s.drive}.
                  </p>
                </li>
              );
            })}
          </ol>
        </Section>
      ) : null}

      <Section title="Who's in" aside={`${inn.length} in, ${part.length} for part of it`}>
        <dl className="space-y-3">
          {([["In", inn], ["Part of it", part], ["Can't make it", out], ["Haven't answered", waiting]] as const).map(([label, who]) =>
            who.length ? (
              <div key={label} className="grid grid-cols-[8.5rem_1fr] gap-3">
                <dt className="text-[color:var(--stock-dim)]">{label}</dt>
                <dd>{list(who)}</dd>
              </div>
            ) : null,
          )}
        </dl>
      </Section>

      <Section title="The plan" aside="Still taking shape">
        <div className="space-y-6">
          {planDays.map((day) => (
            <div key={day}>
              <h3 className="mb-2 text-2xl">{day}</h3>
              <ul className="space-y-2.5">
                {state.plan.filter((p) => p.day === day).map((p) => (
                  <li key={p.time + p.title} className="grid grid-cols-[6.5rem_1fr] gap-3">
                    <span className="text-[color:var(--stock-dim)]">{p.time}</span>
                    <span>
                      <span className="font-medium">{p.title}</span>
                      {p.crewOnly ? <span className="text-[color:var(--gold)]"> (Jack can't see this)</span> : null}
                      {p.note ? <span className="block text-[color:var(--stock-dim)]">{p.note}</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Rides">
        {drivers.length || riders.length ? (
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-2xl">Has room</h3>
              {drivers.length ? <ul className="space-y-2">{drivers.map((p) => (
                <li key={p.id}><span className="font-medium">{p.name}</span>
                  <span className="block text-[color:var(--stock-dim)]">
                    {[p.seats ? `${p.seats} ${p.seats === 1 ? "seat" : "seats"}` : null, p.travelFrom ? `from ${p.travelFrom}` : null, ARRIVAL[p.arrival ?? ""]].filter(Boolean).join(", ")}
                  </span></li>
              ))}</ul> : <p>Nobody yet.</p>}
            </div>
            <div>
              <h3 className="mb-2 text-2xl">Needs a ride</h3>
              {riders.length ? <ul className="space-y-2">{riders.map((p) => (
                <li key={p.id}><span className="font-medium">{p.name}</span>
                  <span className="block text-[color:var(--stock-dim)]">
                    {[p.transport === "flying" ? "flying in" : null, p.travelFrom ? `from ${p.travelFrom}` : null, ARRIVAL[p.arrival ?? ""]].filter(Boolean).join(", ")}
                  </span></li>
              ))}</ul> : <p>Everyone's sorted so far.</p>}
            </div>
          </div>
        ) : <p>Drivers and guys who need a lift will show up here as answers come in.</p>}
      </Section>

      {state.bring.length ? (
        <Section title="What to bring">
          <ul className="list-disc space-y-1.5 pl-5 marker:text-[color:var(--gold)]">
            {state.bring.map((b) => <li key={b.title}>{b.title}</li>)}
          </ul>
        </Section>
      ) : null}

      {state.ideas ? (
        <Section title="Ideas so far" aside="Jack can't see these">
          {state.ideas.length ? (
            <ul className="space-y-4">
              {state.ideas.map((i, n) => (
                <li key={n}><p className="whitespace-pre-line">{i.body}</p>
                  <p className="text-sm text-[color:var(--stock-dim)]">{i.kind}, from {i.from}</p></li>
              ))}
            </ul>
          ) : <p>Nothing yet. Add yours by changing your answers.</p>}
        </Section>
      ) : null}

      <footer className="flex flex-wrap gap-3 border-t border-[color:var(--line)] pt-8">
        <button type="button" className="jb-btn jb-btn-quiet" onClick={onEdit}>Change my answers</button>
        <button type="button" className="jb-btn jb-btn-quiet" onClick={onSignOut}>Not {me.name}? Sign out</button>
      </footer>
    </main>
  );
}
