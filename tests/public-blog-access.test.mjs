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
  "/qa/figural-preview.html",
  "/qa/figural-preview",
  "/sitemap.xml"
]) {
  test(`public content route is accessible without a session: ${pathname}`, async () => {
    const { response, nextCalled } = await requestPath(pathname);
    assert.equal(nextCalled, true);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("location"), null);
    assert.ok(response.headers.get("content-security-policy"));
  });
}

for (const pathname of ["/", "/assets/app.js", "/latihan"]) {
  test(`application route remains protected without a session: ${pathname}`, async () => {
    const { response, nextCalled } = await requestPath(pathname);
    assert.equal(nextCalled, false);
    assert.equal(response.status, 302);
    const destination = new URL(response.headers.get("location"));
    assert.equal(destination.pathname, "/account.html");
    assert.equal(destination.searchParams.get("next"), pathname);
  });
}

test("figural QA fixture script is accessible without a session", async () => {
  const { response, nextCalled } = await requestPath("/assets/figural-preview.js");
  assert.equal(nextCalled, true);
  assert.equal(response.status, 200);
});
