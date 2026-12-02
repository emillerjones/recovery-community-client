// The one list of public, indexable pages. Used by:
// - src/components/PageMeta.jsx (titles and descriptions in the browser)
// - vite.config.js (writes a static HTML file per page at build time)
// - scripts/prerender.mjs (fills those files with the rendered page)
// Keep public/sitemap.xml and the rewrites in vercel.json in step with it.
// Plain JS with no imports, so Node can load it from vite.config.js.

export const SITE_NAME = "Recovery With The Exit Drug";
export const SITE_URL = "https://www.recoverywiththeexitdrug.org";
export const DEFAULT_DESCRIPTION = "A cannabis-inclusive recovery community for people who are California sober or using cannabis as an exit drug from alcohol, opioids, and other substances. Peer support, resources, and real recovery stories.";

// file: the build output for the page, served through a rewrite in vercel.json.
// "/" is dist/index.html itself, which Vercel serves at / before any rewrite.
// endpoint: the API the page loads its content from, if any.
export const PUBLIC_PAGES = {
  "/": {
    title: "Cannabis-Inclusive Recovery Support",
    description: DEFAULT_DESCRIPTION,
    file: "index.html",
    endpoint: "/api/home",
  },
  "/ourstory": {
    title: "Our Story",
    description: "How Recovery With The Exit Drug began, and more than a decade of pioneering cannabis-inclusive recovery support since 2013.",
    file: "_pages/ourstory.html",
    endpoint: "/api/ourstory",
  },
  "/community": {
    title: "Inside the Community",
    description: "See what membership includes: a private, moderated forum for cannabis-friendly recovery, direct messages, and peer support from people who understand California sober living.",
    file: "_pages/community.html",
  },
  "/stories": {
    title: "Recovery Stories",
    description: "Real recovery stories from people who used cannabis as an exit drug, shared in their own words. Experiences of Cali sober living, harm reduction, and survival.",
    file: "_pages/stories.html",
  },
  "/guidelines": {
    title: "Community Guidelines",
    description: "The shared values and guidelines that keep our cannabis-inclusive recovery community safe, respectful, and supportive for every member.",
    file: "_pages/guidelines.html",
    endpoint: "/api/guidelines",
  },
  "/resources": {
    title: "Recovery Resources",
    description: "Cannabis-friendly recovery resources: cannabis substitution and harm reduction, alcohol- and opioid-specific information, personal accounts, and research on safety.",
    file: "_pages/resources.html",
    endpoint: "/api/resources",
  },
  "/faq": {
    title: "Frequently Asked Questions",
    description: "Who our cannabis-inclusive recovery community is for, how it fits alongside AA and NA, whether cannabis substitution is legal, privacy, and how to join.",
    file: "_pages/faq.html",
    endpoint: "/api/faq2",
  },
  "/discountlinks": {
    title: "Discount Links",
    description: "Discount codes from community partners that support Recovery With The Exit Drug and cannabis-friendly recovery.",
    file: "_pages/discountlinks.html",
    endpoint: "/api/discount2",
  },
  "/donate": {
    title: "Support the Community",
    description: "Help keep Recovery With The Exit Drug free for members. Support our cannabis-inclusive recovery community with a monetary gift.",
    file: "_pages/donate.html",
  },
  "/contact": {
    title: "Contact Us",
    description: "Get in touch with the Recovery With The Exit Drug team with questions about the community, partnerships, or cannabis-inclusive recovery support.",
    file: "_pages/contact.html",
  },
  "/privacy": {
    title: "Privacy Policy",
    description: "How Recovery With The Exit Drug collects, uses, and protects member information.",
    file: "_pages/privacy.html",
  },
};

export function pageTitle(page) {
  return `${page} | ${SITE_NAME}`;
}

export function pageUrl(path) {
  return SITE_URL + (path === "/" ? "/" : path);
}
