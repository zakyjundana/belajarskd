import { errorResponse, json, readJson } from "../../../../_lib/http.js";
import { requireNewsletterAdmin, validateCampaignFields } from "../../../../_lib/newsletter-admin.js";
import { campaignStats, campaignPublicRow } from "../../../../_lib/newsletter.js";

export async function onRequestGet({ request, env }) {
  const guard = await requireNewsletterAdmin(request, env);
  if (guard.response) return guard.response;

  const url = new URL(request.url);
  const limit = Math.max(1, Math.min(Number(url.searchParams.get("limit")) || 50, 100));
  const rows = await env.DB.prepare(
    "SELECT id, name, template, subject, preheader, segment, status, scheduled_at, sent_at, created_at, updated_at FROM newsletter_campaigns ORDER BY COALESCE(scheduled_at, created_at) DESC LIMIT ?"
  ).bind(limit).all();
  const campaigns = [];
  for (const row of rows.results || []) {
    campaigns.push(campaignPublicRow(row, { stats: await campaignStats(env, row.id) }));
  }
  return json({ ok: true, campaigns });
}

export async function onRequestPost({ request, env }) {
  const guard = await requireNewsletterAdmin(request, env, { write: true });
  if (guard.response) return guard.response;

  const body = await readJson(request);
  const { data, errors } = validateCampaignFields(body);
  if (errors.length) return json({ ok: false, errors }, 400);

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await env.DB.prepare(
    "INSERT INTO newsletter_campaigns (id, name, template, subject, preheader, content_json, segment, status, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?)"
  ).bind(id, data.name, data.template, data.subject, data.preheader || "", data.content_json || "{}", data.segment, guard.user.id, now, now).run();

  const row = await env.DB.prepare(
    "SELECT id, name, template, subject, preheader, segment, status, scheduled_at, sent_at, created_at, updated_at FROM newsletter_campaigns WHERE id = ? LIMIT 1"
  ).bind(id).first();
  return json({ ok: true, campaign: campaignPublicRow(row) }, 201);
}
