import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const targets = { preview: "belajar-skd-payments", production: "belajar-skd-production" };
const migrations = readdirSync("migrations").filter(file => file.endsWith(".sql")).sort();

export function checkHistory(applied, expected = migrations) {
  // A staged production release may install independent competition tables
  // before redeem. Keep migration runs blocked while 0008 is still pending.
  if (expected[7] === "0008_redeem_system.sql" && expected[8] === "0009_competition.sql" &&
      applied[7] === expected[8] && applied[8] === expected[7]) {
    applied = [...applied];
    [applied[7], applied[8]] = [applied[8], applied[7]];
  }
  if (applied.length < 7 || applied.some((name, i) => name !== expected[i])) {
    throw new Error("Unverified D1 history. Reconcile the existing schema before applying migrations.");
  }
}

function run(...args) {
  return execFileSync("wrangler", ["d1", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
}

function provisionConfig() {
  const databases = JSON.parse(run("list", "--json"));
  const bindings = Object.entries(targets).map(([stage, name]) => {
    const matches = databases.filter(db => db.name === name);
    if (matches.length !== 1 || !matches[0].uuid) throw new Error("Check D1 target: " + name);
    return { binding: stage.toUpperCase(), database_name: name, database_id: matches[0].uuid, migrations_dir: "../migrations" };
  });
  mkdirSync(".wrangler", { recursive: true });
  writeFileSync(".wrangler/ops.json", JSON.stringify({ d1_databases: bindings }));
}

function history(name) {
  const result = JSON.parse(run("execute", name, "--remote", "--config", ".wrangler/ops.json",
    "--command", "SELECT name FROM d1_migrations ORDER BY id", "--json"));
  const applied = result[0].results.map(row => row.name);
  checkHistory(applied);
  return applied;
}

function main() {
  const [mode, stage, confirmation] = process.argv.slice(2);
  if (!Object.hasOwn(targets, stage)) throw new Error("Unknown environment");
  const name = targets[stage];
  const config = ["--config", ".wrangler/ops.json"];
  if (mode === "backup") {
    provisionConfig();
    const dir = process.env.RUNNER_TEMP;
    if (!dir) throw new Error("Missing runner temp directory");
    const info = JSON.parse(run("time-travel", "info", name, "--json", ...config));
    if (!info.bookmark) throw new Error("Missing Time Travel bookmark");
    writeFileSync(dir + "/bookmark.json", JSON.stringify({ name, bookmark: info.bookmark }));
    run("export", name, "--remote", "--output", dir + "/backup.sql", ...config);
    return;
  }
  if (mode !== "migrate" || confirmation !== name) throw new Error("Confirm the exact D1 name");
  if (stage === "production" && history(targets.preview).length !== migrations.length) {
    throw new Error("Complete preview migrations first");
  }
  if (history(name).length === migrations.length) return;
  console.log(run("migrations", "apply", name, "--remote", ...config));
  if (history(name).length !== migrations.length) throw new Error("Incomplete migration");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
