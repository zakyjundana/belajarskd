import { getCurrentUser } from "./auth.js";
import { errorResponse } from "./http.js";
import { CAMPAIGN_TEMPLATES, SEGMENTS, getSegment, isNewsletterAdmin } from "./newsletter.js";
import { TEMPLATE_CONTENT_KEYS } from "./newsletter-templates.js";

export async function requireNewsletterAdmin(request, env, { write = false } = {}) {
  if (!env?.DB || !env?.SESSION_SECRET) {
    return { response: errorResponse("Layanan newsletter belum dikonfigurasi.", 503) };
  }
  if (write) {
    const origin = request.headers.get("Origin");
    if (!origin) return { response: errorResponse("Origin tidak valid.", 403) };
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return { response: errorResponse("Origin tidak valid.", 403) };
      }
    } catch {
      return { response: errorResponse("Origin tidak valid.", 403) };
    }
  }
  const user = await getCurrentUser(request, env);
  if (!user) return { response: errorResponse("Silakan login terlebih dahulu.", 401) };
  if (!isNewsletterAdmin(user.id, env)) return { response: errorResponse("Akses admin diperlukan.", 403) };
  return { user };
}

export function validateCampaignFields(body, { partial = false } = {}) {
  const data = {};
  const errors = [];

  if (!partial || body?.name !== undefined) {
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (name.length < 1 || name.length > 120) errors.push("Nama campaign wajib 1-120 karakter.");
    else data.name = name;
  }

  if (!partial || body?.template !== undefined) {
    const template = typeof body?.template === "string" ? body.template : "";
    if (!CAMPAIGN_TEMPLATES.some((item) => item.id === template)) errors.push("Template tidak dikenal.");
    else data.template = template;
  }

  if (!partial || body?.subject !== undefined) {
    const subject = typeof body?.subject === "string" ? body.subject.trim() : "";
    if (subject.length < 1 || subject.length > 150) errors.push("Subject wajib 1-150 karakter.");
    else data.subject = subject;
  }

  if (!partial || body?.preheader !== undefined) {
    const preheader = typeof body?.preheader === "string" ? body.preheader.trim() : "";
    if (preheader.length > 200) errors.push("Preheader maksimal 200 karakter.");
    else data.preheader = preheader;
  }

  if (!partial || body?.segment !== undefined) {
    const segment = typeof body?.segment === "string" ? body.segment : "";
    if (!getSegment(segment)) errors.push("Segmen tidak dikenal.");
    else data.segment = segment;
  }

  if (body?.content !== undefined) {
    const content = body.content;
    if (!content || typeof content !== "object" || Array.isArray(content)) {
      errors.push("Konten campaign harus berupa objek.");
    } else {
      const template = data.template || body?.template || "";
      const allowed = TEMPLATE_CONTENT_KEYS[template] || [];
      const clean = {};
      for (const [key, value] of Object.entries(content)) {
        if (!allowed.includes(key)) continue;
        if (typeof value === "string") clean[key] = value.slice(0, 2000);
        else if (Array.isArray(value)) {
          clean[key] = value.filter((item) => typeof item === "string").slice(0, 12).map((item) => item.slice(0, 300));
        }
      }
      const serialized = JSON.stringify(clean);
      if (serialized.length > 8000) errors.push("Konten campaign terlalu panjang.");
      else data.content_json = serialized;
    }
  }

  return { data, errors };
}

export function campaignTemplates() {
  return CAMPAIGN_TEMPLATES;
}

export function campaignSegments() {
  return SEGMENTS;
}
