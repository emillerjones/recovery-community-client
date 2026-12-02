// Vite build plugin: writes one HTML file per public page, each with that
// page's own title, description, canonical and link-preview tags, plus
// _app.html, the plain app shell that vercel.json serves for every other route.
//
// This runs inside `vite build` itself, so every file vercel.json points at
// exists even if scripts/prerender.mjs never runs. The prerender script only
// adds page content to these files; without it the site behaves as before.
import { PUBLIC_PAGES, pageTitle, pageUrl } from "../src/seo/publicPages.js";

function escapeAttr(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Replace exactly one match, or fail the build: a silent miss would ship every
// page with the homepage's tags.
function replaceOnce(html, pattern, replacement, what) {
  const matches = html.match(new RegExp(pattern.source, "g")) || [];
  if (matches.length !== 1) throw new Error(`seo-pages: expected one ${what} in index.html, found ${matches.length}`);
  return html.replace(pattern, replacement);
}

export function withPageHead(shell, path) {
  const page = PUBLIC_PAGES[path];
  const title = escapeAttr(pageTitle(page.title));
  const description = escapeAttr(page.description);
  const url = escapeAttr(pageUrl(path));
  let html = shell;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`, "<title>");
  html = replaceOnce(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`, "meta description");
  html = replaceOnce(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`, "og:title");
  html = replaceOnce(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${description}" />`, "og:description");
  html = replaceOnce(html, /<\/head>/, `  <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />\n  </head>`, "</head>");
  return html;
}

export default function seoPages() {
  return {
    name: "seo-pages",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const entry = bundle["index.html"];
      if (!entry) return; // the SSR build has no HTML
      const shell = String(entry.source);
      this.emitFile({ type: "asset", fileName: "_app.html", source: shell });
      for (const [path, page] of Object.entries(PUBLIC_PAGES)) {
        const html = withPageHead(shell, path);
        if (page.file === "index.html") entry.source = html;
        else this.emitFile({ type: "asset", fileName: page.file, source: html });
      }
    },
  };
}
