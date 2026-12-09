// Optional public-page request counts via Cloudflare's built-in invocation metrics.
// No analytics endpoint, data collection, external fetch, logs, or storage.
// Never route Studio or catalog processing here. Keep static fallback protected.
// Explicit response headers are required for Pages Functions responses.
const securityHeaders = Object.freeze({
  "X-Content-Type-Options": "nosniff",
  "X-DNS-Prefetch-Control": "off",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'"
});

export async function onRequest({env, request, passThroughOnException}) {
  // Analytics must never make an otherwise available static page unavailable.
  passThroughOnException();
  const asset = await env.ASSETS.fetch(request);
  const headers = new Headers(asset.headers);
  for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
  return new Response(asset.body, {status: asset.status, statusText: asset.statusText, headers});
}
