import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CAMPAIGN_TEMPLATES } from "../functions/_lib/newsletter.js";
import { renderTemplate, utm } from "../functions/_lib/newsletter-templates.js";

const SITE = "https://belajarskd.pages.dev";
const CTX = { name: "Aulia", site: SITE, unsubscribeUrl: SITE + "/newsletter.html?token=ui-test-token", track: null };

function render(id) {
  return renderTemplate(id, CTX, {});
}

test("dark mode callouts use the dark-soft class that matches the dark stylesheet", () => {
  for (const template of CAMPAIGN_TEMPLATES) {
    const html = render(template.id).html;
    assert.ok(html.includes(".mail-soft{background:#1d2c3b!important}"), template.id + " has dark soft rule");
    assert.ok(!html.includes('class="soft"'), template.id + " has no stale soft class");
  }
  for (const id of ["welcome", "reactivation", "weekly", "referral", "campaign_one"]) {
    assert.ok(render(id).html.includes('class="mail-soft"'), id + " callout uses mail-soft");
  }
});

test("dark mode secondary buttons get a dark background and white text", () => {
  const html = render("campaign_one").html;
  assert.ok(html.includes(".btn-secondary{background:#1d2c3b!important;border-color:#2b3d50!important;color:#ffffff!important}"));
  assert.equal((html.match(/class="btn btn-secondary"/g) || []).length, 2, "both secondary CTAs are marked");
  assert.ok(html.includes('class="btn"'), "primary CTA keeps the original class");
  assert.ok(html.includes("color:#24466b"), "light-mode secondary text keeps the navy color");
});

test("referral link text wraps without changing the destination or UTM", () => {
  const html = render("referral").html;
  const expected = utm(SITE, "/", "referral", "referral_link");
  assert.ok(html.includes("word-break:break-all;overflow-wrap:anywhere"), "long referral URL can wrap");
  const expectedEscaped = expected.replace(/&/g, "&amp;");
  assert.ok(html.includes(">Atau kirim tautan ini:<br>" + expectedEscaped + "</p>"), "link text is unchanged");
  assert.ok(html.includes("utm_campaign=referral"), "UTM campaign kept");
  assert.ok(html.includes("utm_content=referral_link"), "UTM content kept");
});

test("admin dashboard constrains grid children so only the campaign table scrolls", () => {
  const html = readFileSync(new URL("../admin/newsletter.html", import.meta.url), "utf8");
  assert.ok(html.includes(".grid2>*{min-width:0}"), "grid children may shrink on mobile");
  assert.ok(/\.card\{[^}]*min-width:0;max-width:100%/.test(html), "cards stay within the viewport");
  assert.ok(html.includes(".tablewrap{overflow-x:auto;max-width:100%"), "table wrapper is the scroll container");
  assert.ok(!/body\{[^}]*overflow-x:hidden/.test(html), "overflow is fixed structurally, not hidden");
});
