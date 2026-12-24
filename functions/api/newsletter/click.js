import { newsletterEnabled, recordEvent, siteUrl, verifyClickToken } from "../../_lib/newsletter.js";

const ALLOWED_ORIGINS = new Set(["https://belajarskd.pages.dev", "https://wa.me"]);

function decodeTarget(encoded) {
  if (typeof encoded !== "string" || !encoded || encoded.length > 2048) return null;
  try {
    const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
    const target = new URL(new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))));
    return target;
  } catch {
    return null;
  }
}

// Click redirects are first-party and store only ids: no email address or name
// ever appears in a URL. Roughly equivalent to a per-link UTM, not a pixel.
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const deliveryId = url.searchParams.get("d") || "";
  const token = url.searchParams.get("t") || "";
  const target = decodeTarget(url.searchParams.get("u"));

  const fallback = new URL("/", siteUrl(env));
  if (!target || !ALLOWED_ORIGINS.has(target.origin)) {
    return Response.redirect(fallback.toString(), 302);
  }

  if (env.DB && newsletterEnabled(env) && await verifyClickToken(token, deliveryId, env)) {
    try {
      const delivery = await env.DB.prepare(
        "SELECT id, campaign_id, subscriber_id FROM newsletter_deliveries WHERE id = ? LIMIT 1"
      ).bind(deliveryId).first();
      if (delivery) {
        await recordEvent(env, {
          campaignId: delivery.campaign_id,
          deliveryId: delivery.id,
          subscriberId: delivery.subscriber_id,
          type: "click",
          detail: { host: target.host, content: target.searchParams.get("utm_content") || null }
        });
      }
    } catch {
      // A tracking failure must never block the click.
    }
  }

  return new Response(null, {
    status: 302,
    headers: {
      location: target.toString(),
      "cache-control": "no-store",
      "referrer-policy": "no-referrer"
    }
  });
}
