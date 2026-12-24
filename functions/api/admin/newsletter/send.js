import { errorResponse, json, readJson } from "../../../_lib/http.js";
import { requireNewsletterAdmin } from "../../../_lib/newsletter-admin.js";
import {
  campaignStats,
  enqueueDeliveries,
  newsletterDryRun,
  newsletterEnabled,
  newsletterSendEnabled,
  processCampaignBatch,
  remainingQueued
} from "../../../_lib/newsletter.js";

const SELECT = "SELECT id, name, template, subject, preheader, content_json, segment, status, scheduled_at, sent_at FROM newsletter_campaigns WHERE id = ? LIMIT 1";

export async function onRequestPost({ request, env }) {
  const guard = await requireNewsletterAdmin(request, env, { write: true });
  if (guard.response) return guard.response;
  if (!newsletterEnabled(env)) return errorResponse("Newsletter belum diaktifkan.", 404);

  const body = await readJson(request);
  const campaignId = typeof body?.campaign_id === "string" ? body.campaign_id : "";
  if (!campaignId) return errorResponse("campaign_id wajib diisi.");

  const limit = Math.max(1, Math.min(Number(body?.limit) || 20, 50));

  const campaign = await env.DB.prepare(SELECT).bind(campaignId).first();
  if (!campaign) return errorResponse("Campaign tidak ditemukan.", 404);
  if (campaign.status === "sent" || campaign.status === "cancelled") {
    return errorResponse("Campaign ini sudah selesai atau dibatalkan.", 409);
  }
  if (campaign.status === "paused") {
    return errorResponse("Campaign sedang dijeda. Lanjutkan dulu sebelum mengirim.", 409);
  }

  const previousStatus = campaign.status;
  const rehearsal = newsletterDryRun(env) || !newsletterSendEnabled(env);
  const now = new Date().toISOString();
  await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'sending', updated_at = ? WHERE id = ?").bind(now, campaign.id).run();

  try {
    // A real send starts from the current segment definition: rehearsal rows
    // from an earlier dry-run are discarded and re-queued against today's
    // audience, so a segment edit can never leak to stale recipients.
    if (!rehearsal) {
      await env.DB.prepare("DELETE FROM newsletter_deliveries WHERE campaign_id = ? AND status = 'dry_run'").bind(campaign.id).run();
    }
    const enqueued = await enqueueDeliveries(env, { ...campaign, status: "sending" }, new Date());
    const result = await processCampaignBatch(env, campaign, { limit });

    if (result.dryRun) {
      // Rehearsal only: put the campaign back where it was so the operator can
      // enable sending deliberately and run the real pass afterwards.
      const restore = previousStatus === "scheduled" ? "scheduled" : "draft";
      await env.DB.prepare("UPDATE newsletter_campaigns SET status = ?, updated_at = ? WHERE id = ?").bind(restore, new Date().toISOString(), campaign.id).run();
      return json({
        ok: true,
        dryRun: true,
        locked: !newsletterSendEnabled(env),
        enqueued,
        simulated: result.processed,
        remaining: result.remaining,
        status: restore,
        stats: await campaignStats(env, campaign.id)
      });
    }

    const pending = await remainingQueued(env, campaign.id);
    let status = "sending";
    if (result.paused) {
      status = "paused";
    } else if (pending === 0 && !result.quotaReached) {
      status = "sent";
    }
    const stamp = new Date().toISOString();
    await env.DB.prepare(
      "UPDATE newsletter_campaigns SET status = ?, sent_at = CASE WHEN ? = 'sent' THEN COALESCE(sent_at, ?) ELSE sent_at END, updated_at = ? WHERE id = ?"
    ).bind(status, status, stamp, stamp, campaign.id).run();

    return json({
      ok: true,
      dryRun: false,
      enqueued,
      processed: result.processed,
      sent: result.sent,
      failed: result.failed,
      skipped: result.skipped,
      pending,
      quotaReached: Boolean(result.quotaReached),
      status,
      stats: await campaignStats(env, campaign.id)
    });
  } catch (error) {
    console.error("Newsletter send failed", error instanceof Error ? error.name : "unknown");
    await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'paused', updated_at = ? WHERE id = ?").bind(new Date().toISOString(), campaign.id).run().catch(() => {});
    return errorResponse("Pengiriman terhenti karena kendala teknis. Campaign dijeda dan dapat dilanjutkan.", 503);
  }
}
