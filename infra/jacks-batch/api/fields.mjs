// What a survey may contain. Anything not listed here is dropped on save.
const oneOf = (...values) => (v) => (values.includes(v) ? v : undefined);
const text = (max) => (v) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);
const number = (min, max) => (v) => {
  if (v === "" || v === null || v === undefined) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : undefined;
};
const id = (v) => (typeof v === "string" && /^[a-zA-Z0-9]{1,24}$/.test(v) ? v : undefined);

const LOGISTICS = {
  attending: oneOf("in", "part", "out"),
  partNote: text(200),
  arrival: oneOf("friAfternoon", "friEvening", "saturday", "unsure"),
  departure: oneOf("sunday", "saturdayNight", "unsure"),
  transport: oneOf("driveSeats", "driveFull", "needRide", "flying"),
  seats: number(0, 8),
  travelFrom: text(80),
  flight: text(200),
  dietary: text(300),
  sleeping: oneOf("mattressOk", "bedPlease", "noPreference"),
};

const QUIZ = {
  quizLate: id, quizCup: id, quizChirp: id, quizRide: id, quizSunday: id, quizBag: id, quizSong: id, quizText: id,
};

const IDEAS = { ideaFood: text(500), ideaGames: text(500), ideaOther: text(500) };

const PROFILE = {
  nickname: text(24),
  sport: oneOf("hockey", "basketball", "football", "baseball"),
  position: text(24),
  hometown: text(40),
  yearsKnown: number(0, 40),
  signatureMove: text(60),
  story: text(600),
  title: id,
  selfChirp: text(90),
};

// Up to three one-liners, each about a different person.
const MAX_CHIRPS = 3;
const chirpLine = text(90);
function cleanChirps(input, targetIds) {
  if (!Array.isArray(input)) return undefined;
  const out = [];
  for (const c of input) {
    const line = chirpLine(c?.line);
    if (!line || !targetIds.includes(c.to) || out.some((o) => o.to === c.to)) continue;
    out.push({ to: c.to, line });
    if (out.length === MAX_CHIRPS) break;
  }
  return out.length ? out : undefined;
}

const GUEST_FIELDS = { ...LOGISTICS, ...QUIZ, ...IDEAS };
const CREW_FIELDS = { ...GUEST_FIELDS, ...PROFILE };

export function cleanSurvey(input, { isGuest, stayIds, targetIds = [] }) {
  const out = {};
  if (!input || typeof input !== "object") return out;
  for (const [key, clean] of Object.entries(isGuest ? GUEST_FIELDS : CREW_FIELDS)) {
    const value = clean(input[key]);
    if (value !== undefined) out[key] = value;
  }
  const own = {};
  for (const key of Object.keys(QUIZ)) {
    const line = out[key] === "own" ? text(90)(input.quizOwn?.[key]) : undefined;
    if (line) own[key] = line;
  }
  if (Object.keys(own).length) out.quizOwn = own;
  const chirps = isGuest ? undefined : cleanChirps(input.chirps, targetIds);
  if (chirps) out.chirps = chirps;
  // A ranking only counts if it orders every option exactly once.
  const rank = input.stayRank;
  if (
    Array.isArray(rank) &&
    rank.length === stayIds.length &&
    new Set(rank).size === rank.length &&
    rank.every((r) => stayIds.includes(r))
  ) {
    out.stayRank = rank;
  }
  return out;
}
