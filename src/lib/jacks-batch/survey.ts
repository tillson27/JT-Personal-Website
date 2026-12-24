import { TITLES } from "./titles";
import type { BatchState, Sport, Survey } from "./types";

export type StatKey = "clutch" | "stamina" | "chirping" | "beerPong" | "loyalty" | "chaos";
export interface Option {
  value: string;
  label: string;
  hint?: string;
  stats?: Partial<Record<StatKey, number>>;
}
type Key = keyof Survey;

interface Base {
  id: string;
  section: string;
  title: string;
  help?: string;
  when?: (a: Survey, state: BatchState) => boolean;
}
export interface Field {
  key: Key;
  label: string;
  placeholder?: string;
  long?: boolean;
  numeric?: boolean;
  max: number;
  /** Tap-to-use starters for anyone staring at a blank box. */
  examples?: string[];
}

export const CHIRP_EXAMPLES = [
  "Still owes me gas money from 2016",
  "Says he's five minutes away. He's in the shower",
  "Great guy. Terrible at every sport he brings up",
];
export type Step = Base &
  (
    | { type: "choice"; key: Key; options: Option[] | ((a: Survey) => Option[]) }
    | { type: "fields"; fields: Field[]; optional?: boolean }
    | { type: "rank" }
    | { type: "photo" }
    | { type: "title" }
    | { type: "chirps" }
  );

const opt = (value: string, label: string, hint?: string): Option => ({ value, label, hint });

export const SPORTS: Record<Sport, { label: string; positions: string[] }> = {
  hockey: { label: "Hockey", positions: ["Sniper", "Playmaker", "Power forward", "Shutdown D", "Enforcer", "Goalie"] },
  basketball: { label: "Basketball", positions: ["Point guard", "Shooting guard", "Small forward", "Power forward", "Centre", "Sixth man"] },
  football: { label: "Football", positions: ["Quarterback", "Running back", "Wide receiver", "Lineman", "Linebacker", "Kicker"] },
  baseball: { label: "Baseball", positions: ["Ace", "Closer", "Catcher", "Slugger", "Shortstop", "Designated hitter"] },
};

export const QUIZ: { id: Key; title: string; options: Option[] }[] = [
  {
    id: "quizLate",
    title: "It's 2 am Saturday. Where do we find you?",
    options: [
      { value: "asleep", label: "In bed since 11, phone on Do Not Disturb", stats: { stamina: -14, loyalty: 6, chaos: -8 } },
      { value: "cards", label: "Dealing the last hand, for the sixth time", stats: { stamina: 14, clutch: 8 } },
      { value: "tub", label: "In the hot tub, solving everyone's problems", stats: { stamina: 10, loyalty: 10 } },
      { value: "missing", label: "Nobody has seen me for an hour, and a kayak is missing", stats: { chaos: 20, stamina: 8 } },
    ],
  },
  {
    id: "quizCup",
    title: "Last cup. Everyone's watching. You…",
    options: [
      { value: "bury", label: "Bury it and walk away without looking", stats: { clutch: 18, beerPong: 16 } },
      { value: "rim", label: "Bank it off a guy's forehead. Still counts", stats: { beerPong: 10, chaos: 8, clutch: 6 } },
      { value: "talk", label: "Call my shot, then hit the ceiling fan", stats: { chirping: 14, beerPong: -8, clutch: -6 } },
      { value: "snacks", label: "I've been on nachos for an hour", stats: { beerPong: -14, loyalty: 8 } },
    ],
  },
  {
    id: "quizChirp",
    title: "What's your chirping style?",
    options: [
      { value: "constant", label: "Nonstop, starting in the driveway", stats: { chirping: 20, stamina: 4 } },
      { value: "sniper", label: "One line a night, and it ends a man", stats: { chirping: 14, clutch: 8 } },
      { value: "target", label: "I'm the one getting chirped", stats: { chirping: -8, loyalty: 12 } },
      { value: "dad", label: "Dad jokes, and I'm proud of them", stats: { chirping: 4, chaos: 6 } },
    ],
  },
  {
    id: "quizRide",
    title: "3 am. A buddy calls, stranded.",
    options: [
      { value: "coming", label: "Already in the car", stats: { loyalty: 20 } },
      { value: "forever", label: "I'm coming, and it's going in a wedding speech", stats: { loyalty: 12, chirping: 12 } },
      { value: "cab", label: "Sending a cab and a thumbs up", stats: { loyalty: -6, clutch: 6 } },
      { value: "reason", label: "I'm the reason he's stranded", stats: { chaos: 20, loyalty: -4 } },
    ],
  },
  {
    id: "quizSunday",
    title: "Sunday, 9 am. Checkout is coming.",
    options: [
      { value: "clean", label: "Kitchen's spotless. I've been up since 6", stats: { stamina: 14, loyalty: 10 } },
      { value: "breakfast", label: "Making eggs for twelve, no recipe", stats: { stamina: 12, loyalty: 12 } },
      { value: "rematch", label: "Demanding a best of nine", stats: { beerPong: 10, clutch: 6, stamina: 8 } },
      { value: "floor", label: "Asleep in the bathtub with one shoe on", stats: { stamina: -10, chaos: 14 } },
    ],
  },
  {
    id: "quizBag",
    title: "What's the first thing in your bag?",
    options: [
      { value: "cards", label: "Poker chips and a visor", stats: { clutch: 12, beerPong: 4 } },
      { value: "speaker", label: "A speaker the neighbours will remember", stats: { chirping: 6, stamina: 8 } },
      { value: "balls", label: "My own ping pong balls. Competition grade", stats: { beerPong: 18 } },
      { value: "costume", label: "A costume nobody asked for", stats: { chaos: 18 } },
    ],
  },
  {
    id: "quizSong",
    title: "You've got the aux. What happens?",
    options: [
      { value: "bangers", label: "Two straight hours, zero skips", stats: { clutch: 10, stamina: 8 } },
      { value: "same", label: "The same song four times", stats: { chaos: 10, chirping: 6 } },
      { value: "country", label: "Country. No requests, no apologies", stats: { loyalty: 8, chirping: 8 } },
      { value: "banned", label: "I've been banned from the aux", stats: { chaos: 14, clutch: -6 } },
    ],
  },
  {
    id: "quizText",
    title: "Someone says \"let's just have a chill one.\"",
    options: [
      { value: "agree", label: "Finally. I brought tea", stats: { stamina: -10, loyalty: 10 } },
      { value: "laugh", label: "I laugh and start setting up cups", stats: { beerPong: 12, chaos: 6 } },
      { value: "chirp", label: "He hears about it all weekend", stats: { chirping: 14 } },
      { value: "chill", label: "I'm the one who said it, and I'm lying", stats: { chaos: 12, stamina: 8 } },
    ],
  },
];

const coming = (a: Survey) => a.attending === "in" || a.attending === "part";
const crew = (_: Survey, s: BatchState) => !s.me.isGuest;

const STEPS: Step[] = [
  {
    id: "attending", section: "The weekend", type: "choice", key: "attending",
    title: "Are you in for Feb 5–7?",
    help: "Friday to Sunday, within reach of Langley.",
    options: [
      opt("in", "I'm in", "Whole weekend"),
      opt("part", "Part of it", "Popping in when I can"),
      opt("out", "Can't make it", "Still worth filling this out"),
    ],
  },
  {
    id: "partNote", section: "The weekend", type: "fields", title: "Which part can you make?",
    when: (a) => a.attending === "part",
    fields: [{ key: "partNote", label: "When you'll be there", placeholder: "Saturday afternoon and evening", max: 200 }],
    optional: true,
  },
  {
    id: "arrival", section: "Getting there", type: "choice", key: "arrival", title: "When do you get there?", when: coming,
    options: [opt("friAfternoon", "Friday afternoon"), opt("friEvening", "Friday evening"), opt("saturday", "Saturday"), opt("unsure", "Not sure yet")],
  },
  {
    id: "departure", section: "Getting there", type: "choice", key: "departure", title: "When do you head out?", when: coming,
    options: [opt("sunday", "Sunday morning"), opt("saturdayNight", "Saturday night"), opt("unsure", "Not sure yet")],
  },
  {
    id: "transport", section: "Getting there", type: "choice", key: "transport", title: "How are you getting there?", when: coming,
    options: [
      opt("driveSeats", "Driving, with room for others"),
      opt("driveFull", "Driving, no spare seats"),
      opt("needRide", "I need a ride"),
      opt("flying", "Flying in"),
    ],
  },
  {
    id: "driver", section: "Getting there", type: "fields", title: "What can you offer?",
    when: (a) => coming(a) && a.transport === "driveSeats", optional: true,
    fields: [
      { key: "seats", label: "Spare seats", placeholder: "3", numeric: true, max: 1 },
      { key: "travelFrom", label: "Leaving from", placeholder: "Abbotsford", max: 80 },
    ],
  },
  {
    id: "rider", section: "Getting there", type: "fields", title: "Where should someone pick you up?",
    when: (a) => coming(a) && a.transport === "needRide", optional: true,
    fields: [{ key: "travelFrom", label: "Pick-up area", placeholder: "Surrey Central", max: 80 }],
  },
  {
    id: "flight", section: "Getting there", type: "fields", title: "What are your flight details?",
    help: "Haven't booked? Skip this and come back later.",
    when: (a) => coming(a) && a.transport === "flying", optional: true,
    fields: [{ key: "flight", label: "Flight and arrival time", placeholder: "WS 123 into YXX, Friday 2:15 pm", max: 200 }],
  },
  { id: "stay", section: "The house", type: "rank", title: "Rank the houses", help: "Tap them in order, favourite first. Tap again to undo.", when: (a, s) => coming(a) && s.stays.length > 0 && !s.booking && !voteClosed(s) },
  {
    id: "sleeping", section: "The house", type: "choice", key: "sleeping", title: "Could you sleep on a mattress?",
    help: "Most places have more guys than beds.", when: coming,
    options: [opt("mattressOk", "Sure, put me anywhere"), opt("bedPlease", "I need a real bed"), opt("noPreference", "Don't mind either way")],
  },
  {
    id: "dietary", section: "The house", type: "fields", title: "Any allergies or foods you avoid?", when: coming, optional: true,
    fields: [{ key: "dietary", label: "Allergies or foods to avoid", placeholder: "Leave blank if none", max: 300 }],
  },
  {
    id: "sport", section: "Your profile", type: "choice", key: "sport", title: "Pick your sport", help: "This sets the look of your player card.", when: crew,
    options: Object.entries(SPORTS).map(([value, s]) => opt(value, s.label)),
  },
  {
    id: "position", section: "Your profile", type: "choice", key: "position", title: "What position do you play?",
    help: "Career highlights not required.", when: (a, s) => crew(a, s) && Boolean(a.sport),
    options: (a) => (a.sport ? SPORTS[a.sport].positions.map((p) => opt(p, p)) : []),
  },
  {
    id: "title", section: "Your profile", type: "title", title: "You're most likely to…",
    help: "This sets your card's title and colours. Only one guy can have each, so claim yours.", when: crew,
  },
  {
    id: "basics", section: "Your profile", type: "fields", title: "The front of your card", when: crew, optional: true,
    fields: [
      { key: "nickname", label: "Nickname", placeholder: "What the boys call you", max: 24 },
      { key: "hometown", label: "Hometown", placeholder: "Langley, BC", max: 40 },
      { key: "yearsKnown", label: "Years you've known Jack", placeholder: "12", numeric: true, max: 2 },
    ],
  },
  { id: "photo", section: "Your profile", type: "photo", title: "Add your card photo", help: "One person, head and shoulders. Old and embarrassing is fine.", when: crew },
  ...QUIZ.map((q): Step => ({ id: q.id, section: "Quick ones", type: "choice", key: q.id, title: q.title, options: q.options })),
  {
    id: "back", section: "Your profile", type: "fields", title: "The back of your card", when: crew, optional: true,
    fields: [
      { key: "signatureMove", label: "Signature move", placeholder: "The 1 am grilled cheese", max: 60, examples: ["The 1 am grilled cheese", "The Irish goodbye", "Double or nothing"] },
      { key: "selfChirp", label: "Chirp yourself before the boys do", placeholder: "Peaked in Grade 9 gym class", max: 90, examples: ["Peaked in Grade 9 gym class", "Has a bad knee and a story about it", "Two beers from singing"] },
      { key: "story", label: "Best Jack story", placeholder: "Keep it to something we can read out loud", long: true, max: 600 },
    ],
  },
  {
    id: "chirps", section: "Your profile", type: "chirps", title: "Got a chirp for anyone?",
    help: "Only guys you know, and only if you want to. It goes on his card with your name on it, and he can take it off.", when: crew,
  },
  {
    id: "ideas", section: "Ideas", type: "fields", title: "What would make this weekend better?", help: "Leave blank anything you don't care about.", optional: true,
    fields: [
      { key: "ideaFood", label: "Food and drink", placeholder: "Smash burgers Saturday", long: true, max: 500 },
      { key: "ideaGames", label: "Games and activities", placeholder: "Sledding, poker tournament", long: true, max: 500 },
      { key: "ideaOther", label: "Anything else", long: true, max: 500 },
    ],
  },
];

export const voteClosed = (s: BatchState) =>
  Boolean(s.booking) || Boolean(s.voteCloses && Date.now() > Date.parse(s.voteCloses));

export const stepsFor = (answers: Survey, state: BatchState) => STEPS.filter((s) => !s.when || s.when(answers, state));

/** Can they move past this step? Optional steps and the photo can always be skipped. */
export function isAnswered(step: Step, a: Survey, state: BatchState): boolean {
  if (step.type === "choice") {
    const options = typeof step.options === "function" ? step.options(a) : step.options;
    return options.some((o) => o.value === a[step.key]);
  }
  if (step.type === "title") {
    const owner = a.title ? state.titles?.[a.title] : undefined;
    return TITLES.some((t) => t.id === a.title) && (!owner || owner.id === state.me.id);
  }
  if (step.type === "rank") return a.stayRank?.length === state.stays.length;
  return true;
}
