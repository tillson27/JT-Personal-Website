// Manage the live data. Needs `aws login`.
//   node infra/jacks-batch/manage.mjs sync        add new people, update plan/houses/booking from seed.local
//   node infra/jacks-batch/manage.mjs status      who has answered
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const REGION = "ca-central-1";
const aws = (...args) => {
  const out = execFileSync("aws", [...args, "--region", REGION, "--output", "json"], { encoding: "utf8" });
  return out.trim() ? JSON.parse(out) : null;
};
const table = () =>
  aws("cloudformation", "describe-stacks", "--stack-name", "jacks-batch")
    .Stacks[0].Outputs.find((o) => o.OutputKey === "TableName").OutputValue;

const toAttr = (v) => {
  if (v === null || v === undefined) return { NULL: true };
  if (Array.isArray(v)) return { L: v.map(toAttr) };
  if (typeof v === "object") return { M: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, toAttr(x)])) };
  if (typeof v === "boolean") return { BOOL: v };
  if (typeof v === "number") return { N: String(v) };
  return { S: v };
};
const update = (TableName, pk, expression, names, values) =>
  aws("dynamodb", "update-item", "--table-name", TableName, "--key", JSON.stringify({ pk: { S: pk } }),
    "--update-expression", expression,
    ...(names ? ["--expression-attribute-names", JSON.stringify(names)] : []),
    ...(values ? ["--expression-attribute-values", JSON.stringify(values)] : []));

const [command] = process.argv.slice(2);
if (command === "sync") {
  const seed = JSON.parse(readFileSync(new URL("seed.local", import.meta.url), "utf8"));
  const t = table();
  for (const p of seed.people) {
    // Only touches identity fields, so answers survive a re-sync.
    update(t, `PERSON#${p.id}`, "SET #i = :i, #n = :n, isGuest = :g", { "#i": "id", "#n": "name" },
      { ":i": { S: p.id }, ":n": { S: p.name }, ":g": { BOOL: Boolean(p.isGuest) } });
  }
  update(t, "CONFIG", "SET #v = :v", { "#v": "value" }, { ":v": toAttr(seed.config) });
  console.log(`Synced ${seed.people.length} people and the plan.`);
} else if (command === "status") {
  const { Items } = aws("dynamodb", "scan", "--table-name", table());
  for (const p of Items.filter((i) => i.pk.S.startsWith("PERSON#"))) {
    console.log(p.name.S.padEnd(20), p.survey?.M.attending?.S ?? "-");
  }
} else {
  console.log("Usage: manage.mjs sync | status");
  process.exitCode = 1;
}
