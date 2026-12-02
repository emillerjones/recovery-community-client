// Runs after `vite build` (see the build script in package.json). Renders each
// public page with React on the server and writes the result into the HTML
// files the seo-pages plugin made, so crawlers, link previews and first-time
// visitors get real content without waiting for JavaScript and the API.
//
// Safe by design: this script never fails the build. If the server render, the
// API or a single page goes wrong, that page keeps the plain app shell (with
// its own title and description) and works exactly as it did before.
import { readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { build } from "vite";
import { PUBLIC_PAGES } from "../src/seo/publicPages.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const ssrOut = path.join(root, "dist-ssr");
const FETCH_TIMEOUT_MS = 60_000; // an idle Render server can take ~50s to wake
const FETCH_ATTEMPTS = 2;

// Text a page shows when its content did not load. Prerendering that would put
// a loading screen in search results, so such a page is skipped instead.
const NOT_LOADED = /Loading [^<]{0,40}(\.\.\.|…)|temporarily unavailable|could not be loaded/i;

function warn(message) {
  console.warn(`[prerender] WARNING: ${message}`);
}

async function fetchContent(url) {
  let lastError;
  for (let attempt = 1; attempt <= FETCH_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data || typeof data.content !== "object" || data.content === null) throw new Error("response has no content");
      return data.content;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

// JSON inside <script>: escape "<" so content can never close the tag.
function scriptJson(value) {
  // <, U+2028 and U+2029 become their \uXXXX escapes, which JSON parses back.
  const unsafe = new RegExp("[<" + String.fromCharCode(0x2028, 0x2029) + "]", "g");
  const escape = (char) => "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0");
  return JSON.stringify(value).replace(unsafe, escape);
}

// Members who are logged in see a different nav than the prerendered
// logged-out one, so for them the prerendered markup stays hidden until React
// draws the real page. Visitors and crawlers see it at once.
const SESSION_GUARD =
  '<style>.has-session [data-prerendered]{visibility:hidden}</style>\n' +
  '    <script>try{if(localStorage.getItem("token"))document.documentElement.classList.add("has-session")}catch(e){}</script>';

function injectPage(shell, markup, data) {
  const rootTag = '<div id="root"></div>';
  if (shell.split(rootTag).length !== 2) throw new Error("app shell has no single empty #root");
  if (shell.split("</head>").length !== 2) throw new Error("app shell has no single </head>");
  const head = [SESSION_GUARD];
  if (data) head.push(`<script>window.__PRERENDERED__=${scriptJson(data)}</script>`);
  return shell
    .replace("</head>", `  ${head.join("\n    ")}\n  </head>`)
    .replace(rootTag, `<div id="root"><div data-prerendered style="display:contents">${markup}</div></div>`);
}

async function main() {
  // Server build of the same app. Its own failure only skips prerendering.
  await build({
    root,
    logLevel: "warn",
    build: { ssr: "src/entry-prerender.jsx", outDir: ssrOut, emptyOutDir: true },
  });

  // Components read localStorage while rendering; on the server nobody is
  // logged in.
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const { render, API } = await import(pathToFileURL(path.join(ssrOut, "entry-prerender.js")).href);
  if (!API) throw new Error("VITE_API is not set, so page content cannot be fetched");

  let done = 0;
  const skipped = [];
  for (const [route, page] of Object.entries(PUBLIC_PAGES)) {
    try {
      let data = null;
      if (page.endpoint) data = { [page.endpoint]: await fetchContent(API + page.endpoint) };
      globalThis.__PRERENDERED__ = data ?? undefined;
      const markup = render(route);
      if (!/<h1[\s>]/.test(markup)) throw new Error("rendered page has no <h1>");
      if (NOT_LOADED.test(markup)) throw new Error("rendered page shows a loading or error message");

      const file = path.join(dist, page.file);
      const shell = await readFile(file, "utf8");
      await writeFile(file, injectPage(shell, markup, data));
      done += 1;
      console.log(`[prerender] ${route} -> dist/${page.file} (${(markup.length / 1024).toFixed(1)} kB)`);
    } catch (error) {
      skipped.push(route);
      warn(`${route} not prerendered, it keeps the plain app shell: ${error.message}`);
    }
  }
  console.log(`[prerender] ${done} of ${Object.keys(PUBLIC_PAGES).length} public pages prerendered.`);
  if (skipped.length) warn(`skipped: ${skipped.join(", ")}`);
}

try {
  await main();
} catch (error) {
  warn(`prerendering skipped entirely; the site builds as a plain app: ${error.stack || error.message}`);
} finally {
  delete globalThis.__PRERENDERED__;
  await rm(ssrOut, { recursive: true, force: true }).catch(() => {});
}
