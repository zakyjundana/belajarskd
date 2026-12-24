// Regenerates static HTML previews of every newsletter template using dummy
// recipient data. Nothing is sent: this only renders templates to disk so the
// layout can be reviewed in a browser or captured as a screenshot.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CAMPAIGN_TEMPLATES } from "../functions/_lib/newsletter.js";
import { SHARE_MESSAGE, renderTemplate, whatsappShareUrl } from "../functions/_lib/newsletter-templates.js";

const site = "https://belajarskd.pages.dev";
const output = process.argv[2] || "artifacts/newsletter-previews";
mkdirSync(output, { recursive: true });

const dummy = { name: "Aulia", site, unsubscribeUrl: site + "/newsletter.html?token=dummy-preview-token" };
const links = [];

for (const template of CAMPAIGN_TEMPLATES) {
  const rendered = renderTemplate(template.id, dummy, {});
  // Inline the mascot for offline previews; production emails load it from the
  // public /assets/daon.png URL instead.
  const mascotInline = "data:image/png;base64," + readFileSync("assets/daon.png").toString("base64");
  const html = rendered.html.replaceAll(site + "/assets/daon.png", mascotInline);
  const file = join(output, template.id + ".html");
  writeFileSync(file, html);
  links.push('<li><strong>' + template.label + '</strong> — <a href="' + template.id + '.html">' + rendered.subject + "</a></li>");
  console.log(template.id.padEnd(14), rendered.html.length, "bytes");
}

writeFileSync(join(output, "index.html"), '<!doctype html><meta charset="utf-8"><title>Preview template newsletter</title>' +
  '<body style="font:16px/1.6 system-ui;max-width:760px;margin:40px auto;padding:0 20px">' +
  "<h1>Preview template newsletter Belajar SKD</h1>" +
  "<p>Dirender dengan data dummy (Aulia). Tidak ada email yang dikirim.</p>" +
  "<p>Pesan bagikan WhatsApp: <code>" + SHARE_MESSAGE.replace(/\n/g, " ") + "</code></p>" +
  '<p><a href="' + whatsappShareUrl("referral") + '">Contoh tautan WhatsApp</a></p>' +
  "<ul>" + links.join("") + "</ul></body>");

console.log("Previews written to", output);
console.log("Share message:", SHARE_MESSAGE.replace(/\n/g, " "));
