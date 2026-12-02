// Prerendered public pages (see scripts/prerender.mjs) embed the API content
// they were built from as window.__PRERENDERED__, keyed by endpoint. Pages
// start from it so React draws the same content the HTML already shows
// instead of a loading message, then fetch fresh content as before.
// At build time the prerender script sets globalThis.__PRERENDERED__ itself.
export function getPrerenderedContent(endpoint) {
  return globalThis.__PRERENDERED__?.[endpoint] ?? null;
}
