import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), "skd-pages-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const path of ["admin/analytics.html", "index.html", "account.html", "donate.html", "404.html", "favicon.svg",
    "_headers", "_routes.json", "sitemap.xml", "robots.txt", "blog", "assets", "question-bank", "qa",
    "data/formasi.json","data/cpns-2026.json","data/skd-history.json","data/skd-archive.json", "data/bank.json", "data/BelajarSKD_QuestionBank_v3_draft.json",
    "scripts/build-public.mjs", "scripts/build-figural-preview.mjs"]) {
    cpSync(path, join(cwd, path), { recursive: true });
  }
  execFileSync(process.execPath, ["scripts/build-public.mjs"], { cwd });
  return cwd;
}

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
