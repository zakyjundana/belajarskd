import test from "node:test";
import assert from "node:assert/strict";

import { onRequest } from "../functions/_middleware.js";

const ORIGIN = "https://belajarskd.pages.dev";

async function requestPath(pathname) {
  let nextCalled = false;
  const response = await onRequest({
    request: new Request(ORIGIN + pathname),
    env: {},
    next: async () => {
      nextCalled = true;
      return new Response("public content", {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8" }
      });
    }
  });
  return { response, nextCalled };
}

for (const pathname of [
  "/blog",
  "/blog/",
  "/blog/panduan-belajar-skd-cpns-2026-dari-nol/",
  "/blog/feed.xml",
  "/sitemap.xml", "/robots.txt"
]) {
  test(`public content route is accessible without a session: ${pathname}`, async () => {
    const { response, nextCalled } = await requestPath(pathname);
    assert.equal(nextCalled, true);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("location"), null);
    assert.ok(response.headers.get("content-security-policy"));
  });
}

for (const pathname of ["/", "/assets/app.js", "/latihan", "/qa/figural-preview", "/qa/figural-preview.html", "/assets/figural-preview.js", "/data/BelajarSKD_QuestionBank_v3_draft.json"]) {
  test(`application route remains protected without a session: ${pathname}`, async () => {
    const { response, nextCalled } = await requestPath(pathname);
    assert.equal(nextCalled, false);
    assert.equal(response.status, 302);
    const destination = new URL(response.headers.get("location"));
    assert.equal(destination.pathname, "/account.html");
    assert.equal(destination.searchParams.get("next"), pathname);
  });
}

test("Search Console receives the exact file without login or redirects", async () => {
  const { response, nextCalled } = await requestPath("/google316ce4f417f92f32.html");
  assert.equal(nextCalled, false);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "google-site-verification: google316ce4f417f92f32.html");
  assert.equal((await requestPath("/google-other.html")).response.status, 302);
});
