import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), "skd-pages-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const path of ["index.html", "account.html", "donate.html", "404.html", "favicon.svg",
    "_headers", "_routes.json", "sitemap.xml", "blog", "assets", "question-bank", "qa",
    "data/bank.json", "data/BelajarSKD_QuestionBank_v3_draft.json",
    "scripts/build-public.mjs", "scripts/build-figural-preview.mjs"]) {
    cpSync(path, join(cwd, path), { recursive: true });
  }
  execFileSync(process.execPath, ["scripts/build-public.mjs"], { cwd });
  return cwd;
}

test("Pages ships runtime files and scheduled articles only", t => {
  const cwd = fixture(t);
  const files = readdirSync(join(cwd, "dist"), { recursive: true, withFileTypes: true })
    .filter(entry => !entry.isDirectory())
    .map(entry => (entry.parentPath.slice(cwd.length + 1) + "/" + entry.name).replaceAll("\\", "/").replace(/^dist\//, ""));
  for (const file of files) {
    assert.match(file, /^(?:(?:assets|question-bank)\/[\w.-]+\.js|data\/bank\.json|blog\/(?:[a-z0-9-]+\/)?index\.html|blog\/feed\.xml|(?:account|index|donate|404)\.html|favicon\.svg|sitemap\.xml|_headers|_routes\.json)$/);
    assert.deepEqual(readFileSync(cwd + "/dist/" + file), readFileSync(file));
  }
  for (const file of ["data/bank.json","assets/app.js","assets/pilot-capture.js","assets/account.js","assets/donate.js","question-bank/batch-02.js","_headers","_routes.json"]) {
    assert.ok(files.includes(file), file);
  }
  const routes = JSON.parse(readFileSync(cwd + "/dist/_routes.json"));
  assert.deepEqual(routes.include, ["/*"]);
  assert.deepEqual(routes.exclude.sort(), ["/assets/account.js","/blog","/blog/*","/favicon.svg","/sitemap.xml"]);
});

test("only the integration preview includes the 40-item QA viewer", t => {
  const cwd = fixture(t);
  const run = branch => execFileSync(process.execPath, ["scripts/build-figural-preview.mjs"], {
    cwd, env: { ...process.env, CF_PAGES_BRANCH: branch }
  });
  run("main");
  assert.throws(() => readFileSync(cwd + "/dist/qa/figural.json"), { code: "ENOENT" });
  run("codex/skd-pr-integration");
  assert.match(readFileSync(cwd + "/dist/assets/figural-preview.js", "utf8"), /fetch\('\/qa\/figural\.json'/);
  const items = JSON.parse(readFileSync(cwd + "/dist/qa/figural.json")).sets[0].questions;
  assert.equal(new Set(items.map(q => q.id)).size, 40);
  assert.ok(items.every(q => q.section === "TIU" && q.topic.startsWith("Figural")));
  assert.throws(() => readFileSync(cwd + "/dist/data/BelajarSKD_QuestionBank_v3_draft.json"), { code: "ENOENT" });
});
