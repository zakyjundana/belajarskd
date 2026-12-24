import { errorResponse, json } from "../../_lib/http.js";
import { addSuppression, recordEvent } from "../../_lib/newsletter.js";

const TOLERANCE_SECONDS = 5 * 60;

function decodeBase64(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  return decodeBase64(normalized + "=".repeat((4 - normalized.length % 4) % 4));
}

async function verifySvix(request, rawBody, secret) {
  if (!secret || !secret.startsWith("whsec_")) return false;
  const id = request.headers.get("svix-id");
  const timestamp = request.headers.get("svix-timestamp");
  const signatureHeader = request.headers.get("svix-signature");
  if (!id || !timestamp || !signatureHeader) return false;
  if (!/^\d+$/.test(timestamp)) return false;

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (age > TOLERANCE_SECONDS) return false;

  let keyBytes;
  try {
    keyBytes = decodeBase64(secret.slice("whsec_".length));
  } catch {
    return false;
  }
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signedContent = id + "." + timestamp + "." + rawBody;
  const expected = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signedContent)));
  const expectedBytes = Array.from(expected, (byte) => String.fromCharCode(byte)).join("");

  for (const part of signatureHeader.split(" ")) {
    const [version, signature] = part.split(",");
    if (version !== "v1" || !signature) continue;
    try {
      const actualBytes = Array.from(decodeBase64Url(signature), (byte) => String.fromCharCode(byte)).join("");
      if (actualBytes.length !== expectedBytes.length) continue;
      let diff = 0;
      for (let i = 0; i < expectedBytes.length; i++) diff |= expectedBytes.charCodeAt(i) ^ actualBytes.charCodeAt(i);
      if (diff === 0) return true;
    } catch {
      continue;
    }
  }
  return false;
}

function recipientEmail(payload) {
  const to = payload?.data?.to;
  if (Array.isArray(to)) return String(to[0] || "").toLowerCase();
  if (typeof to === "string") return to.toLowerCase();
  return "";
}

async function deliveryFor(env, messageId) {
  if (!messageId) return null;
  return env.DB.prepare(
    "SELECT id, campaign_id, subscriber_id, email, status FROM newsletter_deliveries WHERE provider_message_id = ? LIMIT 1"
  ).bind(messageId).first();
}

async function setDeliveryStatus(env, deliveryId, status, note) {
  await env.DB.prepare(
    "UPDATE newsletter_deliveries SET status = ?, last_error = COALESCE(?, last_error), updated_at = ? WHERE id = ?"
  ).bind(status, note || null, new Date().toISOString(), deliveryId).run();
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return errorResponse("Layanan belum dikonfigurasi.", 503);
  if (!env.RESEND_WEBHOOK_SECRET) return errorResponse("Webhook belum dikonfigurasi.", 503);

  const rawBody = await request.text();
  if (rawBody.length > 64 * 1024) return errorResponse("Payload terlalu besar.", 413);
  if (!(await verifySvix(request, rawBody, env.RESEND_WEBHOOK_SECRET))) {
    return errorResponse("Signature tidak valid.", 401);
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return errorResponse("Payload tidak valid.", 400);
  }

  const type = String(payload?.type || "");
  const eventId = request.headers.get("svix-id");
  const messageId = payload?.data?.email_id || payload?.data?.id || null;
  const email = recipientEmail(payload);
  const delivery = await deliveryFor(env, messageId);

  // Unknown messages are acknowledged so Resend does not retry forever, but
  // nothing is written for them.
  if (!delivery) {
    if (type === "email.bounced" || type === "email.complained") {
      if (email && email.includes("@")) {
        await addSuppression(env, email, type === "email.complained" ? "complaint" : "bounce", "provider webhook").catch(() => {});
      }
    }
    return json({ ok: true, ignored: true });
  }

  if (type === "email.delivered") {
    if (delivery.status === "sent") {
      await recordEvent(env, { campaignId: delivery.campaign_id, deliveryId: delivery.id, subscriberId: delivery.subscriber_id, type: "delivered", providerEventId: eventId });
    }
  } else if (type === "email.bounced") {
    await setDeliveryStatus(env, delivery.id, "bounced", "bounced");
    await recordEvent(env, { campaignId: delivery.campaign_id, deliveryId: delivery.id, subscriberId: delivery.subscriber_id, type: "bounce", providerEventId: eventId, detail: { subtype: payload?.data?.bounce?.type || null } });
    await addSuppression(env, delivery.email, "bounce", "provider webhook");
  } else if (type === "email.complained") {
    await setDeliveryStatus(env, delivery.id, "complained", "complained");
    await recordEvent(env, { campaignId: delivery.campaign_id, deliveryId: delivery.id, subscriberId: delivery.subscriber_id, type: "complaint", providerEventId: eventId });
    await addSuppression(env, delivery.email, "complaint", "provider webhook");
  } else if (type === "email.failed" || type === "email.delivery_delayed") {
    await env.DB.prepare(
      "UPDATE newsletter_deliveries SET last_error = ?, updated_at = ? WHERE id = ?"
    ).bind(type.slice(0, 60), new Date().toISOString(), delivery.id).run();
  }

  return json({ ok: true });
}
