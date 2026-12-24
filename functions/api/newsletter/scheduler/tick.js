import { errorResponse, json } from "../../../_lib/http.js";
import {
  enqueueDeliveries,
  newsletterSchedulerEnabled,
  processCampaignBatch
} from "../../../_lib/newsletter.js";

function authorized(request, env) {
  const secret = env.NEWSLETTER_SCHEDULER_SECRET;
  if (!secret) return false;
  const header = request.headers.get("Authorization") || "";
  if (!header.startsWith("Bearer ")) return false;
  const provided = header.slice(7);
  if (provided.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < secret.length; i++) diff |= secret.charCodeAt(i) ^ provided.charCodeAt(i);
  return diff === 0;
}

// The scheduler is inert by default: without NEWSLETTER_SCHEDULER_ENABLED=true
// and a bearer secret this route does not exist. It is designed to be called
// from an operator-run cron later, never exposed to the browser.
export async function onRequestPost({ request, env }) {
  if (!newsletterSchedulerEnabled(env)) return errorResponse("Scheduler tidak aktif.", 404);
  if (!env.DB) return errorResponse("Layanan belum dikonfigurasi.", 503);
  if (!env.NEWSLETTER_SCHEDULER_SECRET) return errorResponse("Secret scheduler belum dikonfigurasi.", 503);
  if (!authorized(request, env)) return errorResponse("Akses ditolak.", 401);

  const now = new Date();
  const due = await env.DB.prepare(
    "SELECT id, name, template, subject, preheader, content_json, segment, status, scheduled_at FROM newsletter_campaigns WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= ? ORDER BY scheduled_at LIMIT 5"
  ).bind(now.toISOString()).all();

  const results = [];
  for (const campaign of due.results || []) {
    await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'sending', updated_at = ? WHERE id = ? AND status = 'scheduled'").bind(now.toISOString(), campaign.id).run();
    const enqueued = await enqueueDeliveries(env, campaign, now);
    const batch = await processCampaignBatch(env, campaign, { limit: 25, now });

    if (!batch.dryRun) {
      const pending = await env.DB.prepare(
        "SELECT COUNT(*) AS total FROM newsletter_deliveries WHERE campaign_id = ? AND status IN ('queued', 'failed') AND (next_attempt_at IS NULL OR next_attempt_at <= ?)"
      ).bind(campaign.id, now.toISOString()).first();
      const status = Number(pending?.total || 0) === 0 && !batch.quotaReached ? "sent" : "sending";
      await env.DB.prepare(
        "UPDATE newsletter_campaigns SET status = ?, sent_at = CASE WHEN ? = 'sent' THEN ? ELSE sent_at END, updated_at = ? WHERE id = ?"
      ).bind(status, status, now.toISOString(), now.toISOString(), campaign.id).run();
    } else {
      await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'scheduled', updated_at = ? WHERE id = ?").bind(now.toISOString(), campaign.id).run();
    }

    results.push({ id: campaign.id, enqueued, processed: batch.processed, dryRun: batch.dryRun });
  }

  return json({ ok: true, due: results.length, results });
}
