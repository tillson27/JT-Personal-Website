// Turns stored records into what a given person is allowed to see.
// The guest of honour must never receive profiles, stories, ideas or crew notes.

/** Ranked vote: with 4 options, 1st = 4 points ... 4th = 1. Only people coming count. */
export function tallyVotes(people, stays) {
  const ballots = people
    .map((p) => p.survey)
    .filter((s) => s?.stayRank && (s.attending === "in" || s.attending === "part"));
  const standings = stays.map((stay) => {
    let points = 0;
    let firsts = 0;
    for (const { stayRank } of ballots) {
      const at = stayRank.indexOf(stay.id);
      if (at < 0) continue;
      points += stays.length - at;
      if (at === 0) firsts += 1;
    }
    return { id: stay.id, points, firsts };
  });
  standings.sort((a, b) => b.points - a.points || b.firsts - a.firsts);
  return { ballots: ballots.length, standings };
}

export function buildState({ me, people, config, photoUrl }) {
  const isGuest = Boolean(me.isGuest);
  const visible = (items = []) =>
    items
      .filter((i) => !isGuest || !i.crewOnly)
      .map((i) => (isGuest ? { ...i, crewOnly: undefined } : i));
  const stays = config.stays ?? [];

  const state = {
    me: {
      id: me.id,
      name: me.name,
      isGuest,
      survey: me.survey ?? null,
      photo: !isGuest && me.photoKey ? photoUrl(me.photoKey) : null,
    },
    people: people
      .map((p) => ({
        id: p.id,
        name: p.name,
        isGuest: Boolean(p.isGuest),
        done: Boolean(p.survey),
        attending: p.survey?.attending ?? null,
        transport: p.survey?.transport ?? null,
        seats: p.survey?.seats ?? null,
        travelFrom: p.survey?.travelFrom ?? null,
        arrival: p.survey?.arrival ?? null,
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    stays,
    votes: tallyVotes(people, stays),
    voteCloses: config.voteCloses ?? null,
    voteClosesLabel: config.voteClosesLabel ?? null,
    booking: config.booking ?? null,
    plan: visible(config.plan),
    bring: visible(config.bring),
  };

  if (!isGuest) {
    // Titles are one of a kind, so everyone needs to see which are gone.
    state.titles = Object.fromEntries(
      people.filter((p) => p.survey?.title).map((p) => [p.survey.title, { id: p.id, name: p.name }]),
    );
    state.me.chirps = people.flatMap((p) =>
      (p.survey?.chirps ?? [])
        .filter((c) => c.to === me.id)
        .map((c) => ({ from: p.id, name: p.name, line: c.line, hidden: (me.hiddenChirps ?? []).includes(p.id) })),
    );
    state.ideas = people.flatMap((p) =>
      [
        ["Food", p.survey?.ideaFood],
        ["Games", p.survey?.ideaGames],
        ["Other", p.survey?.ideaOther],
      ]
        .filter(([, body]) => body)
        .map(([kind, body]) => ({ kind, body, from: p.name })),
    );
  }
  return state;
}
