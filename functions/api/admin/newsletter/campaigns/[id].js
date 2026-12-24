import { errorResponse, json, readJson } from "../../../../_lib/http.js";
import { requireNewsletterAdmin, validateCampaignFields } from "../../../../_lib/newsletter-admin.js";
import { campaignPublicRow, campaignStats } from "../../../../_lib/newsletter.js";

const SELECT = "SELECT id, name, template, subject, preheader, content_json, segment, status, scheduled_at, sent_at, created_at, updated_at FROM newsletter_campaigns WHERE id = ? LIMIT 1";
const EDITABLE = new Set(["draft", "scheduled"]);

function timestampOrNull(value) {
  if (typeof value !== "string" || !value) return null;
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return null;
  return new Date(parsed).toISOString();
}

export async function onRequestGet({ request, env, params }) {
  const guard = await requireNewsletterAdmin(request, env);
  if (guard.response) return guard.response;
  const campaign = await env.DB.prepare(SELECT).bind(params.id).first();
  if (!campaign) return errorResponse("Campaign tidak ditemukan.", 404);
  return json({ ok: true, campaign: campaignPublicRow(campaign, { content: JSON.parse(campaign.content_json || "{}"), stats: await campaignStats(env, campaign.id) }) });
}

export async function onRequestPatch({ request, env, params }) {
  const guard = await requireNewsletterAdmin(request, env, { write: true });
  if (guard.response) return guard.response;

  const campaign = await env.DB.prepare(SELECT).bind(params.id).first();
  if (!campaign) return errorResponse("Campaign tidak ditemukan.", 404);

  const body = await readJson(request);
  const action = typeof body?.action === "string" ? body.action : "";
  const now = new Date().toISOString();

  if (action === "duplicate") {
    const id = crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO newsletter_campaigns (id, name, template, subject, preheader, content_json, segment, status, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?)"
    ).bind(id, (campaign.name + " (salinan)").slice(0, 120), campaign.template, campaign.subject, campaign.preheader, campaign.content_json, campaign.segment, guard.user.id, now, now).run();
    return json({ ok: true, id }, 201);
  }

  if (action === "schedule") {
    const scheduledAt = timestampOrNull(body?.scheduled_at);
    if (!scheduledAt) return errorResponse("Waktu jadwal tidak valid.");
    if (Date.parse(scheduledAt) <= Date.now()) return errorResponse("Waktu jadwal harus di masa depan.");
    if (!EDITABLE.has(campaign.status)) return errorResponse("Hanya draft atau campaign terjadwal yang dapat dijadwalkan ulang.", 409);
    await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'scheduled', scheduled_at = ?, updated_at = ? WHERE id = ?").bind(scheduledAt, now, campaign.id).run();
    return json({ ok: true, status: "scheduled", scheduled_at: scheduledAt });
  }

  if (action === "unschedule") {
    if (campaign.status !== "scheduled") return errorResponse("Campaign tidak sedang terjadwal.", 409);
    await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'draft', scheduled_at = NULL, updated_at = ? WHERE id = ?").bind(now, campaign.id).run();
    return json({ ok: true, status: "draft" });
  }

  if (action === "pause") {
    if (campaign.status !== "sending") return errorResponse("Hanya campaign yang sedang dikirim yang dapat dijeda.", 409);
    await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'paused', updated_at = ? WHERE id = ?").bind(now, campaign.id).run();
    return json({ ok: true, status: "paused" });
  }

  if (action === "resume") {
    if (campaign.status !== "paused") return errorResponse("Campaign tidak sedang dijeda.", 409);
    await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'sending', updated_at = ? WHERE id = ?").bind(now, campaign.id).run();
    return json({ ok: true, status: "sending" });
  }

  if (action === "cancel") {
    if (!["draft", "scheduled", "paused", "sending"].includes(campaign.status)) {
      return errorResponse("Campaign ini tidak dapat dibatalkan.", 409);
    }
    await env.DB.prepare(
      "UPDATE newsletter_campaigns SET status = 'cancelled', updated_at = ? WHERE id = ?"
    ).bind(now, campaign.id).run();
    await env.DB.prepare(
      "UPDATE newsletter_deliveries SET status = 'skipped', last_error = 'cancelled', updated_at = ? WHERE campaign_id = ? AND status IN ('queued', 'failed')"
    ).bind(now, campaign.id).run();
    return json({ ok: true, status: "cancelled" });
  }

  if (action) return errorResponse("Aksi tidak dikenal.");

  if (!EDITABLE.has(campaign.status)) {
    return errorResponse("Campaign yang sudah dikirim atau dibatalkan tidak dapat diedit. Duplikat dulu untuk membuat versi baru.", 409);
  }

  const { data, errors } = validateCampaignFields(body, { partial: true });
  if (errors.length) return json({ ok: false, errors }, 400);
  if (!Object.keys(data).length) return errorResponse("Tidak ada perubahan.");

  const fields = [];
  const values = [];
  for (const [column, value] of Object.entries(data)) {
    fields.push(column + " = ?");
    values.push(value);
  }
  values.push(now, params.id);
  await env.DB.prepare("UPDATE newsletter_campaigns SET " + fields.join(", ") + ", updated_at = ? WHERE id = ?").bind(...values).run();

  const updated = await env.DB.prepare(SELECT).bind(params.id).first();
  return json({ ok: true, campaign: campaignPublicRow(updated, { content: JSON.parse(updated.content_json || "{}") }) });
}

export async function onRequestDelete({ request, env, params }) {
  const guard = await requireNewsletterAdmin(request, env, { write: true });
  if (guard.response) return guard.response;

  const campaign = await env.DB.prepare(SELECT).bind(params.id).first();
  if (!campaign) return errorResponse("Campaign tidak ditemukan.", 404);
  if (!["draft", "cancelled"].includes(campaign.status)) {
    return errorResponse("Hanya draft atau campaign yang dibatalkan yang dapat dihapus.", 409);
  }
  await env.DB.prepare("DELETE FROM newsletter_events WHERE campaign_id = ?").bind(campaign.id).run();
  await env.DB.prepare("DELETE FROM newsletter_deliveries WHERE campaign_id = ?").bind(campaign.id).run();
  await env.DB.prepare("DELETE FROM newsletter_campaigns WHERE id = ?").bind(campaign.id).run();
  return json({ ok: true });
}
