import { errorResponse, json, readJson } from "../../../_lib/http.js";
import { requireNewsletterAdmin } from "../../../_lib/newsletter-admin.js";
import { CAMPAIGN_TEMPLATES, newsletterEnabled, siteUrl } from "../../../_lib/newsletter.js";
import { renderTemplate } from "../../../_lib/newsletter-templates.js";

function safeName(value) {
  if (typeof value !== "string") return "Aulia";
  const trimmed = value.trim().replace(/[<>&"']/g, "").slice(0, 40);
  return trimmed || "Aulia";
}

export async function onRequestPost({ request, env }) {
  const guard = await requireNewsletterAdmin(request, env, { write: true });
  if (guard.response) return guard.response;

  if (!newsletterEnabled(env)) return errorResponse("Newsletter belum diaktifkan.", 404);

  const body = await readJson(request);
  const template = typeof body?.template === "string" ? body.template : "";
  if (!CAMPAIGN_TEMPLATES.some((item) => item.id === template)) return errorResponse("Template tidak dikenal.");

  const content = body?.content && typeof body.content === "object" && !Array.isArray(body.content) ? body.content : {};
  const site = siteUrl(env);
  const rendered = renderTemplate(template, {
    name: safeName(body?.recipient_name),
    site,
    unsubscribeUrl: site + "/newsletter.html?token=preview-only-token",
    track: null
  }, {
    ...content,
    subject: typeof body?.subject === "string" && body.subject.trim() ? body.subject.trim().slice(0, 150) : undefined,
    preheader: typeof body?.preheader === "string" ? body.preheader.trim().slice(0, 200) : undefined
  });

  return json({ ok: true, preview: { subject: rendered.subject, preheader: rendered.preheader, html: rendered.html, text: rendered.text } });
}
