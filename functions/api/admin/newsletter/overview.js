import { json, errorResponse } from "../../../_lib/http.js";
import { requireNewsletterAdmin } from "../../../_lib/newsletter-admin.js";
import { acquisitionStats } from "../../../_lib/newsletter-attribution.js";
import {
  CAMPAIGN_TEMPLATES,
  SEGMENTS,
  audienceStats,
  newsletterDryRun,
  newsletterEnabled,
  newsletterSchedulerEnabled,
  newsletterSendEnabled,
  segmentCounts
} from "../../../_lib/newsletter.js";

export async function onRequestGet({ request, env }) {
  const guard = await requireNewsletterAdmin(request, env);
  if (guard.response) return guard.response;

  try {
    const [audience, counts, acquisition] = await Promise.all([audienceStats(env), segmentCounts(env), acquisitionStats(env)]);
    return json({
      ok: true,
      config: {
        enabled: newsletterEnabled(env),
        sendEnabled: newsletterSendEnabled(env),
        dryRun: newsletterDryRun(env),
        schedulerEnabled: newsletterSchedulerEnabled(env),
        providerConfigured: Boolean(env.RESEND_API_KEY && env.EMAIL_FROM),
        dailyQuota: Number(env.NEWSLETTER_DAILY_QUOTA || 100)
      },
      audience,
      acquisition,
      segments: SEGMENTS.map((segment) => ({
        key: segment.key,
        label: segment.label,
        description: segment.description,
        count: counts[segment.key] || 0
      })),
      templates: CAMPAIGN_TEMPLATES
    });
  } catch (error) {
    console.error("Newsletter overview failed", error instanceof Error ? error.name : "unknown");
    return errorResponse("Ringkasan newsletter belum dapat dimuat.", 503);
  }
}
