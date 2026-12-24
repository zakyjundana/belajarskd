// First-touch signup attribution. Only campaign identifiers are accepted and
// stored: no email address, no IP, no full URL. Unknown or malformed fields are
// dropped rather than rejected so attribution never blocks a registration.
const VALUE_PATTERN = /^[A-Za-z0-9._~-]{1,64}$/;
const HOST_PATTERN = /^[A-Za-z0-9.-]{1,120}$/;

function clean(value, pattern) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return pattern.test(trimmed) ? trimmed : null;
}

export function normalizeAcquisition(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const data = {
    utm_source: clean(input.utm_source, VALUE_PATTERN),
    utm_medium: clean(input.utm_medium, VALUE_PATTERN),
    utm_campaign: clean(input.utm_campaign, VALUE_PATTERN),
    utm_content: clean(input.utm_content, VALUE_PATTERN),
    referrer_host: clean(input.referrer_host, HOST_PATTERN)
  };
  if (!Object.values(data).some(Boolean)) return null;
  return data;
}

export async function recordAcquisition(env, userId, input) {
  if (!env?.DB || !userId) return false;
  const data = normalizeAcquisition(input);
  if (!data) return false;
  const result = await env.DB.prepare(
    "INSERT OR IGNORE INTO newsletter_acquisition (user_id, utm_source, utm_medium, utm_campaign, utm_content, referrer_host) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(userId, data.utm_source, data.utm_medium, data.utm_campaign, data.utm_content, data.referrer_host).run();
  return Number(result?.meta?.changes || 0) > 0;
}

export async function acquisitionStats(env) {
  const rows = await env.DB.prepare(
    "SELECT COALESCE(utm_campaign, utm_source, 'lainnya') AS bucket, COUNT(*) AS total FROM newsletter_acquisition GROUP BY bucket ORDER BY total DESC LIMIT 20"
  ).all();
  const total = await env.DB.prepare("SELECT COUNT(*) AS total FROM newsletter_acquisition").first();
  return {
    total: Number(total?.total || 0),
    byCampaign: (rows.results || []).map((row) => ({ campaign: row.bucket, signups: Number(row.total || 0) }))
  };
}
