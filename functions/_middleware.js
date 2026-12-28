import { redeemEnabled } from "./_lib/redeem.js";
import { getCurrentUser } from "./_lib/auth.js";
import { internalErrorResponse, observeRequest, withRequestId } from "./_lib/observability.js";

const SECURITY_HEADERS = {
  "Content-Security-Policy": "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://klikqris.com https://*.klikqris.com; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com https://cloudflareinsights.com; frame-src 'none'; upgrade-insecure-requests",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "X-Permitted-Cross-Domain-Policies": "none"
};

function withSecurityHeaders(response, pathname = "") {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(name, value);
  }
  if (pathname.startsWith("/api/") || !isPublicRequest(pathname)) {
    headers.set("Cache-Control", "no-store");
  }
  if (pathname === "/account" || pathname === "/account/" || pathname === "/account.html") {
    // Account URLs may receive legacy one-time tokens in the query string.
    headers.set("Referrer-Policy", "no-referrer");
    headers.set("Cache-Control", "no-store");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

const PUBLIC_PAGE_PATHS = new Set(["/account", "/account/", "/account.html", "/newsletter", "/newsletter/", "/newsletter.html"]);
// The public account page needs this one same-origin bootstrap script before login.
const PUBLIC_ASSET_PATHS = new Set(["/assets/account.js", "/assets/newsletter.js", "/assets/attribution.js", "/assets/site-analytics.js", "/assets/daon.png", "/favicon.svg"]);
const PUBLIC_API_PATHS = new Set([
  "/api/health",
  "/api/analytics/visit",
  "/api/webhooks/klikqris",
  // Exact allowlist: do not make future /api/auth/* routes public by default.
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/forgot-password",
  "/api/auth/resend-verification",
  "/api/auth/reset-password",
  "/api/auth/verify-email",
  "/api/auth/logout",
  "/api/auth/me",
  // Newsletter consent links are authorised by a signed token, not a session.
  "/api/newsletter/preferences",
  "/api/newsletter/unsubscribe",
  "/api/newsletter/click",
  // Scheduler uses its own strict bearer secret; it stays disabled by default.
  "/api/newsletter/scheduler/tick",
  "/api/webhooks/resend"
]);

const PUBLIC_CONTENT_PATHS = new Set(["/blog", "/sitemap.xml", "/robots.txt"]);

function isPublicRequest(pathname) {
  return PUBLIC_PAGE_PATHS.has(pathname) ||
    PUBLIC_ASSET_PATHS.has(pathname) ||
    PUBLIC_API_PATHS.has(pathname) ||
    PUBLIC_CONTENT_PATHS.has(pathname) ||
    pathname.startsWith("/blog/");
}

function unauthorizedApiResponse() {
  return new Response(JSON.stringify({
    ok: false,
    code: "AUTH_REQUIRED",
    error: "Silakan daftar atau login terlebih dahulu."
  }), {
    status: 401,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}

async function handleRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // Keep the Google verification file at its exact URL, without Pages' HTML redirect.
  if (url.hostname === "belajarskd.pages.dev" && url.pathname === "/google316ce4f417f92f32.html"
      && (request.method === "GET" || request.method === "HEAD")) {
    return new Response(request.method === "HEAD" ? null : "google-site-verification: google316ce4f417f92f32.html", {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }

  if (!redeemEnabled(env) && /^\/(?:admin\/)?redeem(?:\.html)?\/?$/i.test(url.pathname)) {
    return new Response("Not Found", { status: 404 });
  }

  // Return a consistent 404 even during the switch to the isolated output.
  if (/^\/(?:migrations|scripts|tests|tools|audits|docs|content|functions|dist|\.github|\.git)(?:\/|$)|^\/(?:package(?:-lock)?\.json|wrangler\.(?:toml|jsonc?))$|\.(?:md|sql)$/i.test(url.pathname)) {
    return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  // Registration, verification, login, password recovery, logout,
  // health checks, and the payment-provider webhook must remain reachable
  // without an existing visitor session.
  if (isPublicRequest(url.pathname)) return context.next();

  const user = await getCurrentUser(request, env);
  if (user) return context.next();

  // API callers need a machine-readable 401 rather than an HTML redirect.
  if (url.pathname.startsWith("/api/")) return unauthorizedApiResponse();

  // Only navigational requests are redirected. Do not turn anonymous
  // writes to non-API paths into redirects.
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Login required.", {
      status: 401,
      headers: { "cache-control": "no-store" }
    });
  }

  const requestedPath = url.pathname + url.search;
  const loginUrl = new URL("/account.html", url.origin);
  loginUrl.searchParams.set("next", requestedPath);

  return new Response(null, {
    status: 302,
    headers: {
      location: loginUrl.toString(),
      "cache-control": "no-store",
      "vary": "Cookie",
      "referrer-policy": "no-referrer"
    }
  });
}

export async function onRequest(context) {
  // Do not trust a client-supplied request ID: generate one at the edge and
  // return it for support/debugging without logging the request URL or query.
  const requestId = crypto.randomUUID();
  const startedAt = Date.now();
  const pathname = new URL(context.request.url).pathname;
  const isApiRequest = pathname.startsWith("/api/");
  let response;
  let thrownError = null;

  try {
    response = await handleRequest(context);
  } catch (error) {
    thrownError = error;
    response = internalErrorResponse(requestId, isApiRequest);
  }

  response = withRequestId(response, requestId);
  response = withSecurityHeaders(response, pathname);
  return observeRequest(context, response, requestId, startedAt, thrownError);
}
