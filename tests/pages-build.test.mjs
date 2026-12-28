import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { onRequest } from "../functions/_middleware.js";

test("Pages ships runtime files and scheduled articles only", () => {
  execFileSync(process.execPath, ["scripts/build-public.mjs"]);
  const files = readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter(entry => !entry.isDirectory())
    .map(entry => (entry.parentPath + "/" + entry.name).replaceAll("\\", "/").replace(/^dist\//, ""));
  for (const file of files) {
    assert.match(file, /^(?:assets\/pdfjs\/(?:pdf(?:\.worker)?\.min\.mjs|LICENSE\.txt)|(?:assets|question-bank)\/[\w.-]+\.js|data\/(?:bank|formasi|cpns-2026|skd-history|skd-archive)\.json|assets\/daon\.png|assets\/daon-cendol\.webp|assets\/(?:competition|revamp)\.css|admin\/analytics\.html|(?:admin\/)?redeem\.html|(?:admin\/)?newsletter\.html|blog\/(?:[a-z0-9-]+\/)?index\.html|blog\/feed\.xml|(?:account|index|donate|404)\.html|favicon\.svg|robots\.txt|sitemap\.xml|_headers|_routes\.json)$/);
    assert.deepEqual(readFileSync("dist/" + file), readFileSync(file));
  }
  for (const file of ["admin/analytics.html","assets/site-analytics.js","assets/admin-analytics.js","data/formasi.json","data/cpns-2026.json","data/skd-history.json","data/skd-archive.json","assets/daon.png","assets/daon-cendol.webp","assets/competition.css","assets/revamp.css","assets/competition.js","data/bank.json","assets/app.js","assets/pilot-capture.js","assets/account.js","assets/donate.js","question-bank/batch-02.js","robots.txt","_headers","_routes.json"]) {
    assert.ok(files.includes(file), file);
  }
  const redeem = existsSync("redeem.html") && existsSync("functions/api/redeem.js");
  for (const file of ["redeem.html","admin/redeem.html","assets/redeem.js","assets/admin-redeem.js"]) {
    assert.equal(files.includes(file), redeem, file);
  }
  assert.ok(!files.includes("data/competition.cjs"));
  const routes = JSON.parse(readFileSync("dist/_routes.json"));
  assert.deepEqual(routes.include, ["/*"]);
  assert.deepEqual(routes.exclude.sort(), ["/assets/account.js","/blog","/blog/*","/favicon.svg","/robots.txt","/sitemap.xml"]);
});

for (const [path, status] of [["/data/bank.json",302],["/question-bank/batch-01.js",302],
  ["/api/progress",401],["/api/health",200],["/SECURITY_OPERATIONS.md",404],
  ["/migrations/",404],["/package.json",404],["/scripts/build-public.mjs",404]]) {
  test("Pages middleware " + path, async () => {
    const response = await onRequest({ request: new Request("https://example.org" + path),
      env: {}, next: async () => new Response("ok") });
    assert.equal(response.status, status);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    for (const line of readFileSync("_headers","utf8").trim().split("\n").slice(1)) {
      const [name, value] = line.trim().split(/: (.*)/);
      assert.equal(response.headers.get(name), value);
    }
  });
}
