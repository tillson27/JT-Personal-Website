// Local stand-in for the Lambda. Run: npm run batch:api
// Data goes to infra/jacks-batch/.dev/ (untracked). Delete that folder to start over.
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createApp } from "./api/app.mjs";

const here = new URL("./", import.meta.url);
const dir = new URL(".dev/", here);
const file = new URL("db.json", dir);
const seedFile = [new URL("seed.local", here), new URL("seed.example.json", here)].find((f) => existsSync(f));

mkdirSync(dir, { recursive: true });
const seed = JSON.parse(readFileSync(seedFile, "utf8"));
const db = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { people: seed.people };
db.config = seed.config;
const save = () => writeFileSync(file, JSON.stringify(db, null, 2));
const person = (id) => db.people.find((p) => p.id === id);
const fails = new Map();

const store = {
  getPerson: async (id) => structuredClone(person(id)),
  listPeople: async () => structuredClone(db.people),
  getConfig: async () => db.config,
  saveSurvey: async (id, survey) => { person(id).survey = survey; save(); },
  setHiddenChirps: async (id, ids) => { person(id).hiddenChirps = ids; save(); },
  setPhotoKey: async (id, key) => { person(id).photoKey = key; save(); },
  failCount: async (key) => fails.get(key) ?? 0,
  addFail: async (key) => fails.set(key, (fails.get(key) ?? 0) + 1),
  putPhoto: async (key, bytes) => writeFileSync(new URL(key, dir), bytes),
  getPhoto: async (key) => (existsSync(new URL(key, dir)) ? readFileSync(new URL(key, dir)) : null),
  deletePhoto: async (key) => rmSync(new URL(key, dir), { force: true }),
};

const app = createApp({
  store,
  settings: { password: "jack", secret: "local-development-only" },
});

createServer(async (req, res) => {
  res.setHeader("access-control-allow-origin", "http://localhost:8080");
  res.setHeader("access-control-allow-headers", "authorization, content-type");
  res.setHeader("access-control-allow-methods", "GET, POST, PUT");
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  const chunks = [];
  for await (const c of req) chunks.push(c);
  let body = {};
  try { body = JSON.parse(Buffer.concat(chunks).toString() || "{}"); } catch { /* treated as empty */ }
  const url = new URL(req.url, "http://localhost");
  const out = await app({
    method: req.method,
    path: url.pathname,
    query: Object.fromEntries(url.searchParams),
    token: (req.headers.authorization ?? "").replace(/^Bearer /, ""),
    ip: "local",
    body,
  });
  res.writeHead(out.status, { "content-type": out.jpeg ? "image/jpeg" : "application/json" });
  res.end(out.jpeg ?? JSON.stringify(out.json));
}).listen(8787, "127.0.0.1", () => console.log(`Batch API on http://localhost:8787, seeded from ${seedFile.pathname}`));
