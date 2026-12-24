import { describe, expect, it } from "vitest";
// Plain JS module, the same code the Lambda runs.
import { createApp } from "../../infra/jacks-batch/api/app.mjs";
import { overall, STATS, surveyStats } from "@/lib/jacks-batch/stats";
import { isAnswered, QUIZ, stepsFor } from "@/lib/jacks-batch/survey";
import { TITLES } from "@/lib/jacks-batch/titles";
import type { BatchState } from "@/lib/jacks-batch/types";

const stays = ["a", "b", "c", "d"].map((id) => ({ id, name: id }));

interface Rec {
  id: string;
  name: string;
  isGuest?: boolean;
  photoKey?: string;
  hiddenChirps?: string[];
  survey?: Record<string, unknown>;
}

function setup(config: Record<string, unknown> = {}) {
  const people: Rec[] = [
    { id: "guest", name: "Guest", isGuest: true },
    { id: "al", name: "Al" },
    { id: "bo", name: "Bo" },
  ];
  const photos = new Map<string, Buffer>();
  const fails = new Map<string, number>();
  const find = (id: string) => people.find((p) => p.id === id)!;
  const store = {
    getPerson: async (id: string) => structuredClone(find(id)),
    listPeople: async () => structuredClone(people),
    getConfig: async () => ({
      stays,
      plan: [{ day: "Fri", time: "4", title: "Arrive" }, { day: "Fri", time: "9", title: "SECRET-DRAFT", crewOnly: true }],
      ...config,
    }),
    saveSurvey: async (id: string, s: Record<string, unknown>) => { find(id).survey = s; },
    setHiddenChirps: async (id: string, ids: string[]) => { find(id).hiddenChirps = ids; },
    setPhotoKey: async (id: string, k: string) => { find(id).photoKey = k; },
    failCount: async (k: string) => fails.get(k) ?? 0,
    addFail: async (k: string) => { fails.set(k, (fails.get(k) ?? 0) + 1); },
    putPhoto: async (k: string, b: Buffer) => { photos.set(k, b); },
    getPhoto: async (k: string) => photos.get(k) ?? null,
    deletePhoto: async (k: string) => { photos.delete(k); },
  };
  const app = createApp({ store, settings: { password: "jack", secret: "s".repeat(32) } });
  const call = (method: string, path: string, body?: unknown, token?: string, query = {}) =>
    app({ method, path, body, token, query, ip: "1.1.1.1" });
  const login = async (id: string, extra = {}) =>
    (await call("POST", "/claim", { password: "Jack ", id, ...extra })).json.token;
  return { call, login, people, photos };
}

const rank = (...ids: string[]) => ({ attending: "in", stayRank: ids });

describe("Jack's Batch sign-in", () => {
  it("needs only the password and a name", async () => {
    const { call, login } = setup();
    expect((await call("POST", "/enter", { password: "nope" })).status).toBe(401);
    expect((await call("POST", "/enter", { password: " JACK" })).json.people).toHaveLength(3);
    expect(await login("al", { password: "nope" })).toBeUndefined();
    expect(await login("nobody")).toBeUndefined();
    expect(await login("al")).toBeTruthy();
  });

  it("locks out repeated guesses", async () => {
    const { call } = setup();
    for (let i = 0; i < 10; i++) await call("POST", "/enter", { password: "x" });
    expect((await call("POST", "/enter", { password: "jack" })).status).toBe(429);
  });

  it("rejects tampered tokens", async () => {
    const { call, login } = setup();
    const t = await login("al");
    expect((await call("GET", "/state", undefined, t + "x")).status).toBe(401);
    expect((await call("GET", "/state", undefined, t)).status).toBe(200);
  });
});

describe("Jack's Batch data", () => {
  it("never sends the guest anything secret", async () => {
    const { call, login, photos } = setup();
    const al = await login("al");
    await call("PUT", "/survey", {
      survey: { attending: "in", nickname: "SECRET-NICK", sport: "hockey", story: "SECRET-STORY", signatureMove: "SECRET-MOVE", ideaOther: "SECRET-IDEA", dietary: "SECRET-DIET", quizLate: "own", quizOwn: { quizLate: "SECRET-OWN" }, title: "SECRETTITLE", selfChirp: "SECRET-SELF", chirps: [{ to: "guest", line: "SECRET-CHIRP" }] },
    }, al);
    await call("PUT", "/photo", { jpeg: Buffer.from([0xff, 0xd8, 0xff, 1]).toString("base64") }, al);
    expect(photos.size).toBe(1);

    const guest = await login("guest");
    await call("PUT", "/survey", { survey: { attending: "in", nickname: "x", ideaFood: "tacos" } }, guest);
    const seen = JSON.stringify((await call("GET", "/state", undefined, guest)).json);
    expect(seen).not.toMatch(/SECRET|crewOnly|photo\?|nickname|"ideas"|"titles"|chirps/);
    expect((await call("PUT", "/photo", { jpeg: "/9j/" }, guest)).status).toBe(403);

    const crew = JSON.stringify((await call("GET", "/state", undefined, await login("bo"))).json);
    expect(crew).toMatch(/SECRET-DRAFT/);
    expect(crew).toMatch(/SECRET-IDEA/);
    expect(crew).not.toMatch(/SECRET-STORY|SECRET-DIET/);
  });

  it("only saves to your own entry and drops unknown fields", async () => {
    const { call, login, people } = setup();
    await call("PUT", "/survey", { id: "bo", survey: { attending: "in", admin: true, seats: "99" } }, await login("al"));
    expect(people[1].survey).toEqual({ attending: "in", seats: 8 });
    expect(people[2].survey).toBeUndefined();
  });

  it("gives each title to one person only", async () => {
    const { call, login } = setup();
    const al = await login("al");
    const bo = await login("bo");
    const claim = (t: string, title: string) => call("PUT", "/survey", { survey: { attending: "in", title } }, t);
    expect((await claim(al, "closer")).status).toBe(200);
    expect((await claim(al, "closer")).status).toBe(200);
    expect((await claim(bo, "closer")).json.error).toBe("title-taken");
    expect((await claim(al, "rerun")).status).toBe(200);
    expect((await claim(bo, "closer")).status).toBe(200);
  });

  it("delivers chirps only to their target, who can take them off", async () => {
    const { call, login, people } = setup();
    const al = await login("al");
    const chirps = [{ to: "bo", line: "Hi Bo" }, { to: "bo", line: "Again" }, { to: "al", line: "Me" }, { to: "nobody", line: "?" }];
    await call("PUT", "/survey", { survey: { attending: "in", chirps } }, al);
    expect(people[1].survey!.chirps).toEqual([{ to: "bo", line: "Hi Bo" }]);
    const bo = await login("bo");
    const mine = async () => (await call("GET", "/state", undefined, bo)).json.me.chirps;
    expect(await mine()).toEqual([{ from: "al", name: "Al", line: "Hi Bo", hidden: false }]);
    await call("PUT", "/chirp", { from: "al", hidden: true }, bo);
    expect((await mine())[0].hidden).toBe(true);
    expect((await call("GET", "/state", undefined, al)).json.me.chirps).toEqual([]);
    expect((await call("PUT", "/chirp", { from: "al", hidden: true }, await login("guest"))).status).toBe(403);
  });

  it("keeps written answers only for questions answered that way", async () => {
    const { call, login, people } = setup();
    const survey = { attending: "in", quizLate: "own", quizCup: "bury", quizOwn: { quizLate: " Napping ", quizCup: "x", evil: "y" } };
    await call("PUT", "/survey", { survey }, await login("al"));
    expect(people[1].survey!.quizOwn).toEqual({ quizLate: "Napping" });
  });

  it("tallies ranked votes from people who are coming", async () => {
    const { call, login } = setup();
    const al = await login("al");
    await call("PUT", "/survey", { survey: rank("b", "a", "c", "d") }, al);
    await call("PUT", "/survey", { survey: rank("b", "c", "a", "d") }, await login("bo"));
    await call("PUT", "/survey", { survey: { ...rank("d", "c", "a", "b"), attending: "out" } }, await login("guest"));
    const { votes } = (await call("GET", "/state", undefined, al)).json;
    expect(votes.ballots).toBe(2);
    expect(votes.standings.map((s: { id: string; points: number }) => [s.id, s.points])).toEqual([["b", 8], ["a", 5], ["c", 5], ["d", 2]]);
  });

  it("ignores incomplete ballots, and any ballot after voting closes", async () => {
    const open = setup();
    await open.call("PUT", "/survey", { survey: rank("a", "a", "b", "c") }, await open.login("al"));
    expect(open.people[1].survey.stayRank).toBeUndefined();
    const closed = setup({ voteCloses: "2020-01-01T00:00:00Z" });
    await closed.call("PUT", "/survey", { survey: rank("a", "b", "c", "d") }, await closed.login("al"));
    expect(closed.people[1].survey.stayRank).toBeUndefined();
  });
});

describe("Jack's Batch survey and stats", () => {
  const state = (isGuest: boolean) => ({ me: { isGuest }, stays, booking: null, voteCloses: null }) as unknown as BatchState;

  it("shows only the relevant steps", () => {
    const ids = (a: object, guest = false) => stepsFor(a, state(guest)).map((s) => s.id);
    expect(ids({ attending: "out" })).not.toContain("stay");
    expect(ids({ attending: "out" })).toContain("photo");
    expect(ids({ attending: "in", transport: "flying" })).toContain("flight");
    const guest = stepsFor({ attending: "in" }, state(true));
    expect(JSON.stringify(guest)).not.toMatch(/player card|profile|scouting/i);
  });

  it("accepts a written answer only once something is written", () => {
    const step = stepsFor({ attending: "in" }, state(true)).find((s) => s.id === "quizLate")!;
    expect(isAnswered(step, { quizLate: "own" }, state(true))).toBe(false);
    expect(isAnswered(step, { quizLate: "own", quizOwn: { quizLate: "Napping" } }, state(true))).toBe(true);
  });

  it("requires a position that fits the chosen sport", () => {
    const step = stepsFor({ sport: "hockey" }, state(false)).find((s) => s.id === "position")!;
    expect(isAnswered(step, { sport: "hockey", position: "Goalie" }, state(false))).toBe(true);
    expect(isAnswered(step, { sport: "hockey", position: "Kicker" }, state(false))).toBe(false);
  });

  it("has enough distinct titles for the whole list", () => {
    expect(new Set(TITLES.map((t) => t.name)).size).toBeGreaterThanOrEqual(17);
    expect(new Set(TITLES.map((t) => t.ink + t.pop)).size).toBe(TITLES.length);
    expect(TITLES.every((t) => /^[a-zA-Z0-9]{1,24}$/.test(t.id))).toBe(true);
  });

  it("keeps every stat between 35 and 99", () => {
    for (let i = 0; i < 4; i++) {
      const s = surveyStats(Object.fromEntries(QUIZ.map((q) => [q.id, q.options[i].value])));
      for (const { key } of STATS) {
        expect(s[key]).toBeGreaterThanOrEqual(35);
        expect(s[key]).toBeLessThanOrEqual(99);
      }
      expect(overall(s)).toBeGreaterThan(50);
    }
  });
});
