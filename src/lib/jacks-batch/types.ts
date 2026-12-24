export type Attending = "in" | "part" | "out";
export type Sport = "hockey" | "basketball" | "football" | "baseball";

export interface Survey {
  attending?: Attending;
  partNote?: string;
  arrival?: string;
  departure?: string;
  transport?: "driveSeats" | "driveFull" | "needRide" | "flying";
  seats?: number | string;
  travelFrom?: string;
  flight?: string;
  dietary?: string;
  sleeping?: string;
  stayRank?: string[];
  nickname?: string;
  sport?: Sport;
  position?: string;
  hometown?: string;
  yearsKnown?: number | string;
  signatureMove?: string;
  story?: string;
  quizLate?: string;
  quizCup?: string;
  quizChirp?: string;
  quizRide?: string;
  quizSunday?: string;
  quizBag?: string;
  quizSong?: string;
  quizText?: string;
  /** Their own words, for any quick question answered "own". */
  quizOwn?: Record<string, string>;
  title?: string;
  selfChirp?: string;
  chirps?: { to: string; line: string }[];
  ideaFood?: string;
  ideaGames?: string;
  ideaOther?: string;
}

export interface Stay {
  id: string;
  name: string;
  area: string;
  total: number;
  sleeps: string;
  drive: string;
  url: string;
  good: string;
  catch: string;
}

export interface Person {
  id: string;
  name: string;
  isGuest: boolean;
  done: boolean;
  attending: Attending | null;
  transport: Survey["transport"] | null;
  seats: number | null;
  travelFrom: string | null;
  arrival: string | null;
}

export interface RosterEntry {
  id: string;
  name: string;
  isGuest: boolean;
  done: boolean;
}

export interface Chirp {
  from: string;
  name: string;
  line: string;
  hidden: boolean;
}

export interface BatchState {
  me: { id: string; name: string; isGuest: boolean; survey: Survey | null; photo: string | null; chirps?: Chirp[] };
  /** Claimed card titles, and who has them. Never sent to the guest. */
  titles?: Record<string, { id: string; name: string }>;
  people: Person[];
  stays: Stay[];
  votes: { ballots: number; standings: { id: string; points: number; firsts: number }[] };
  voteCloses: string | null;
  /** Written out, because devices disagree on BC's time zone. */
  voteClosesLabel: string | null;
  booking: { stayId: string; address: string; checkIn: string; checkOut: string; notes?: string } | null;
  plan: { day: string; time: string; title: string; note?: string; crewOnly?: boolean }[];
  bring: { title: string; crewOnly?: boolean }[];
  ideas?: { kind: string; body: string; from: string }[];
}
