import { errorResponse, json } from "../../../_lib/http.js";
import {
  newsletterDryRun,
  newsletterSchedulerEnabled,
  newsletterSendEnabled,
  prepareRealSend,
  processCampaignBatch,
  resolveSendBudget,
  settleCampaignStatus
} from "../../../_lib/newsletter.js";

const MAX_BATCHES_PER_CAMPAIGN = 6;
const MAX_CAMPAIGNS_PER_TICK = 5;

function authorized(request, env) {
  const secret = env.NEWSLETTER_SCHEDULER_SECRET;
  if (typeof secret !== "string" || secret.length < 16) return false;
  const header = request.headers.get("Authorization") || "";
  if (!header.startsWith("Bearer ")) return false;
  const provided = header.slice(7);
  if (provided.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < secret.length; i++) diff |= secret.charCodeAt(i) ^ provided.charCodeAt(i);
  return diff === 0;
}

// The scheduler is inert by default: without NEWSLETTER_SCHEDULER_ENABLED=true
// and a >=16 character bearer secret this route refuses every request. It is
// meant to be called from an operator-run cron, never from the browser.
export async function onRequestPost({ request, env }) {
  if (!newsletterSchedulerEnabled(env)) return errorResponse("Scheduler tidak aktif.", 404);
  if (!env.DB) return errorResponse("Layanan belum dikonfigurasi.", 503);
  if (!env.NEWSLETTER_SCHEDULER_SECRET) return errorResponse("Secret scheduler belum dikonfigurasi.", 503);
  if (!authorized(request, env)) return errorResponse("Akses ditolak.", 401);

  const rehearsal = newsletterDryRun(env) || !newsletterSendEnabled(env);
  const now = new Date();

  // Fail closed before any campaign is claimed or any provider is called.
  const budget = await resolveSendBudget(env, { now });
  if (!budget.ok) return errorResponse("Konfigurasi kuota newsletter tidak valid: " + budget.error, 503);

  const due = await env.DB.prepare(
    "SELECT id, name, template, subject, preheader, content_json, segment, status FROM newsletter_campaigns " +
    "WHERE (status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= ?) " +
    "OR (status = 'sending' AND EXISTS (SELECT 1 FROM newsletter_deliveries d WHERE d.campaign_id = newsletter_campaigns.id AND d.status IN ('queued', 'processing', 'failed'))) " +
    "ORDER BY COALESCE(scheduled_at, updated_at) LIMIT ?"
  ).bind(now.toISOString(), MAX_CAMPAIGNS_PER_TICK).all();

  const results = [];
  for (const campaign of due.results || []) {
    const startedScheduled = campaign.status === "scheduled";
    if (startedScheduled && !rehearsal) {
      const claimed = await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'sending', updated_at = ? WHERE id = ? AND status = 'scheduled'").bind(now.toISOString(), campaign.id).run();
      if (Number(claimed?.meta?.changes || 0) !== 1) {
        // Cancelled, paused or already picked up between the query and the claim.
        results.push({ id: campaign.id, enqueued: 0, batches: 0, sent: 0, failed: 0, skipped: 0, stopped: "status_changed", status: "unchanged" });
        continue;
      }
    }
    const enqueued = await prepareRealSend(env, campaign, now);

    let sent = 0;
    let failed = 0;
    let skipped = 0;
    let batches = 0;
    let stopped = "";
    let blocked = false;
    for (let round = 0; round < MAX_BATCHES_PER_CAMPAIGN; round += 1) {
      const batch = await processCampaignBatch(env, campaign, { limit: 25, now });
      batches += 1;
      if (batch.blocked) { stopped = "invalid_quota"; blocked = true; break; }
      if (batch.dryRun) { stopped = "dry_run"; break; }
      sent += batch.sent;
      failed += batch.failed;
      skipped += batch.skipped;
      if (batch.paused) { stopped = "paused"; break; }
      if (batch.quotaReached) { stopped = "quota"; break; }
      if (batch.processed === 0) { stopped = "idle"; break; }
    }

    if (blocked) {
      if (startedScheduled && !rehearsal) {
        await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'scheduled', updated_at = ? WHERE id = ? AND status = 'sending'").bind(now.toISOString(), campaign.id).run();
      }
      results.push({ id: campaign.id, enqueued, batches, sent, failed, skipped, stopped, status: "unchanged" });
      continue;
    }

    let status = "unchanged";
    if (!rehearsal) status = await settleCampaignStatus(env, campaign.id, now);
    results.push({ id: campaign.id, enqueued, batches, sent, failed, skipped, stopped, status });
  }

  return json({ ok: true, due: results.length, results });
}
