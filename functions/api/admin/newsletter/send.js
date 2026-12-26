import { errorResponse, json, readJson } from "../../../_lib/http.js";
import { requireNewsletterAdmin } from "../../../_lib/newsletter-admin.js";
import {
  campaignStats,
  isTerminalCampaignStatus,
  newsletterDryRun,
  newsletterEnabled,
  newsletterSendEnabled,
  prepareRealSend,
  processCampaignBatch,
  remainingQueued,
  resolveSendBudget,
  settleCampaignStatus
} from "../../../_lib/newsletter.js";

const SELECT = "SELECT id, name, template, subject, preheader, content_json, segment, status, scheduled_at, sent_at FROM newsletter_campaigns WHERE id = ? LIMIT 1";

export async function onRequestPost({ request, env }) {
  const guard = await requireNewsletterAdmin(request, env, { write: true });
  if (guard.response) return guard.response;
  if (!newsletterEnabled(env)) return errorResponse("Newsletter belum diaktifkan.", 404);

  // Fail closed before the campaign is claimed, enqueued or sent.
  const budget = await resolveSendBudget(env);
  if (!budget.ok) return errorResponse("Konfigurasi kuota newsletter tidak valid: " + budget.error, 503);

  const body = await readJson(request);
  const campaignId = typeof body?.campaign_id === "string" ? body.campaign_id : "";
  if (!campaignId) return errorResponse("campaign_id wajib diisi.");

  const limit = Math.max(1, Math.min(Number(body?.limit) || 20, 50));

  const campaign = await env.DB.prepare(SELECT).bind(campaignId).first();
  if (!campaign) return errorResponse("Campaign tidak ditemukan.", 404);
  if (isTerminalCampaignStatus(campaign.status)) {
    return errorResponse("Campaign ini sudah selesai, gagal, kosong, atau dibatalkan dan tidak dapat dikirim ulang.", 409);
  }
  if (campaign.status === "paused") {
    return errorResponse("Campaign sedang dijeda. Lanjutkan dulu sebelum mengirim.", 409);
  }

  const previousStatus = campaign.status;
  const rehearsal = newsletterDryRun(env) || !newsletterSendEnabled(env);
  const now = new Date().toISOString();

  // Conditional claim: if the campaign was paused, cancelled or completed
  // between the read above and this update, nothing happens here and the
  // request stops before anything is queued or sent.
  const claimed = await env.DB.prepare(
    "UPDATE newsletter_campaigns SET status = 'sending', updated_at = ? WHERE id = ? AND status = ?"
  ).bind(now, campaign.id, campaign.status).run();
  if (Number(claimed?.meta?.changes || 0) !== 1) {
    const current = await env.DB.prepare("SELECT status FROM newsletter_campaigns WHERE id = ? LIMIT 1").bind(campaign.id).first();
    const currentStatus = current?.status || "unknown";
    if (currentStatus === "paused") return errorResponse("Campaign sedang dijeda. Lanjutkan dulu sebelum mengirim.", 409);
    return errorResponse("Campaign tidak dapat dikirim karena statusnya sudah berubah menjadi " + currentStatus + ".", 409);
  }

  try {
    const enqueued = await prepareRealSend(env, { ...campaign, status: "sending" }, new Date());
    const result = await processCampaignBatch(env, campaign, { limit });

    if (result.blocked) {
      await env.DB.prepare(
        "UPDATE newsletter_campaigns SET status = ?, updated_at = ? WHERE id = ? AND status = 'sending'"
      ).bind(previousStatus, new Date().toISOString(), campaign.id).run().catch(() => {});
      return errorResponse("Konfigurasi kuota newsletter tidak valid: " + result.error, 503);
    }

    if (result.dryRun) {
      // Rehearsal only: put the campaign back where it was so the operator can
      // enable sending deliberately and run the real pass afterwards. A pause
      // or cancel that raced the rehearsal is preserved.
      const restore = previousStatus === "scheduled" ? "scheduled" : "draft";
      await env.DB.prepare(
        "UPDATE newsletter_campaigns SET status = ?, updated_at = ? WHERE id = ? AND status = 'sending'"
      ).bind(restore, new Date().toISOString(), campaign.id).run();
      const current = await env.DB.prepare("SELECT status FROM newsletter_campaigns WHERE id = ? LIMIT 1").bind(campaign.id).first();
      const status = current?.status || restore;
      return json({
        ok: true,
        dryRun: true,
        locked: !newsletterSendEnabled(env),
        enqueued,
        simulated: result.processed,
        remaining: result.remaining,
        status,
        stats: await campaignStats(env, campaign.id)
      });
    }

    let status;
    if (result.paused) {
      // pause/cancel won the race while the batch was running: keep whatever
      // status the campaign now has instead of rewriting it to paused.
      status = (await env.DB.prepare("SELECT status FROM newsletter_campaigns WHERE id = ? LIMIT 1").bind(campaign.id).first())?.status || "paused";
    } else if (result.quotaReached) {
      status = "sending";
    } else {
      status = await settleCampaignStatus(env, campaign.id, new Date());
    }
    const pending = await remainingQueued(env, campaign.id);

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
    await env.DB.prepare("UPDATE newsletter_campaigns SET status = 'paused', updated_at = ? WHERE id = ? AND status = 'sending'").bind(new Date().toISOString(), campaign.id).run().catch(() => {});
    return errorResponse("Pengiriman terhenti karena kendala teknis. Campaign dijeda dan dapat dilanjutkan.", 503);
  }
}
