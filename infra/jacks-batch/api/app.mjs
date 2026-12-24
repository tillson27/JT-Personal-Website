// Request handling, independent of AWS. `store` is DynamoDB + S3 in production
// (store-aws.mjs) and a local file in development (dev-server.mjs).
import { randomBytes } from "node:crypto";
import { normalise, safeEqual, sign, verify } from "./auth.mjs";
import { cleanSurvey } from "./fields.mjs";
import { buildState } from "./views.mjs";

const DAY = 24 * 60 * 60 * 1000;
const SESSION_MS = 90 * DAY;
const PHOTO_LINK_MS = DAY;
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const MAX_FAILS = 10;

class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}

export function createApp({ store, settings }) {
  const { password, secret } = settings;
  for (const [name, value] of Object.entries({ password, secret })) {
    if (!value) throw new Error(`Missing setting: ${name}`);
  }

  async function guard(keys, attempt) {
    for (const key of keys) {
      if ((await store.failCount(key)) >= MAX_FAILS) throw new HttpError(429, "slow-down");
    }
    const problem = attempt();
    if (problem) {
      for (const key of keys) await store.addFail(key);
      throw new HttpError(401, problem);
    }
  }

  const wrongPassword = (body) =>
    safeEqual(normalise(body.password), normalise(password)) ? null : "wrong-password";

  async function session(token) {
    const claims = verify(secret, token);
    if (!claims || claims.kind !== "session") throw new HttpError(401, "signed-out");
    const me = await store.getPerson(claims.id);
    if (!me) throw new HttpError(401, "signed-out");
    return me;
  }

  const routes = {
    async "POST /enter"({ body, ip }) {
      await guard([`ip-${ip}`], () => wrongPassword(body));
      const people = await store.listPeople();
      return {
        people: people
          .map((p) => ({ id: p.id, name: p.name, isGuest: Boolean(p.isGuest), done: Boolean(p.survey) }))
          .sort((a, b) => a.name.localeCompare(b.name)),
      };
    },

    async "POST /claim"({ body, ip }) {
      await guard([`ip-${ip}`], () => wrongPassword(body));
      const person = typeof body.id === "string" ? await store.getPerson(body.id) : null;
      if (!person) throw new HttpError(404, "unknown-person");
      return {
        token: sign(secret, {
          kind: "session",
          id: person.id,
          exp: Date.now() + SESSION_MS,
        }),
      };
    },

    async "GET /state"({ token }) {
      const me = await session(token);
      const [people, config] = await Promise.all([store.listPeople(), store.getConfig()]);
      const photoUrl = (key) =>
        `/photo?t=${encodeURIComponent(sign(secret, { kind: "photo", key, exp: Date.now() + PHOTO_LINK_MS }))}`;
      return buildState({ me, people, config, photoUrl });
    },

    async "PUT /survey"({ token, body }) {
      const me = await session(token);
      const config = await store.getConfig();
      const stayIds = (config.stays ?? []).map((s) => s.id);
      const others = (await store.listPeople()).filter((p) => p.id !== me.id);
      const survey = cleanSurvey(body.survey, {
        isGuest: Boolean(me.isGuest),
        stayIds,
        targetIds: others.map((p) => p.id),
      });
      if (!survey.attending) throw new HttpError(400, "missing-attending");
      if (survey.title && others.some((p) => p.survey?.title === survey.title)) throw new HttpError(409, "title-taken");
      // Once voting ends, answers stay editable but the ballot is frozen.
      const closed = config.booking || (config.voteCloses && Date.now() > Date.parse(config.voteCloses));
      if (closed) {
        if (me.survey?.stayRank) survey.stayRank = me.survey.stayRank;
        else delete survey.stayRank;
      }
      await store.saveSurvey(me.id, survey);
      return { ok: true };
    },

    // Anyone can take a chirp off his own card, or put it back.
    async "PUT /chirp"({ token, body }) {
      const me = await session(token);
      if (me.isGuest) throw new HttpError(403, "not-allowed");
      const from = await store.getPerson(String(body.from ?? ""));
      if (!from) throw new HttpError(404, "unknown-person");
      const hidden = new Set(me.hiddenChirps ?? []);
      if (body.hidden) hidden.add(from.id);
      else hidden.delete(from.id);
      await store.setHiddenChirps(me.id, [...hidden]);
      return { ok: true };
    },

    async "PUT /photo"({ token, body }) {
      const me = await session(token);
      if (me.isGuest) throw new HttpError(403, "not-allowed");
      const bytes = Buffer.from(String(body.jpeg ?? ""), "base64");
      const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
      if (!isJpeg) throw new HttpError(400, "not-a-photo");
      if (bytes.length > MAX_PHOTO_BYTES) throw new HttpError(413, "photo-too-big");
      const key = `${me.id}-${randomBytes(8).toString("hex")}.jpg`;
      await store.putPhoto(key, bytes);
      await store.setPhotoKey(me.id, key);
      if (me.photoKey) await store.deletePhoto(me.photoKey);
      return { ok: true };
    },

    async "GET /photo"({ query }) {
      const claims = verify(secret, query.t);
      if (!claims || claims.kind !== "photo") throw new HttpError(401, "expired");
      const jpeg = await store.getPhoto(claims.key);
      if (!jpeg) throw new HttpError(404, "no-photo");
      return { jpeg };
    },
  };

  /** Returns { status, json } or { status, jpeg }. */
  return async function handle({ method, path, body, token, query = {}, ip = "unknown" }) {
    try {
      const route = Object.hasOwn(routes, `${method} ${path}`) && routes[`${method} ${path}`];
      if (!route) throw new HttpError(404, "not-found");
      const result = await route({ body: body && typeof body === "object" ? body : {}, token, query, ip });
      return result.jpeg ? { status: 200, jpeg: result.jpeg } : { status: 200, json: result };
    } catch (err) {
      if (err instanceof HttpError) return { status: err.status, json: { error: err.message } };
      console.error(err);
      return { status: 500, json: { error: "server" } };
    }
  };
}
