import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { DEFAULT_DESCRIPTION, PUBLIC_PAGES, SITE_NAME, pageUrl } from "../seo/publicPages";

// Public pages (indexable, each with its own description) live in
// src/seo/publicPages.js, shared with the build-time prerender.

// Private pages keep a tab title but are marked noindex.
const PRIVATE_TITLES = {
  "/login": "Log In",
  "/register": "Join the Community",
  "/verify-email": "Verify Your Email",
  "/reset-password": "Reset Your Password",
  "/welcome": "Welcome",
  "/today": "Today",
  "/forum": "Community Forum",
  "/messages": "Messages",
  "/profile": "Your Profile",
  "/admin/discount-editor": "Edit Discount Links",
  "/admin/guidelines-editor": "Edit Guidelines",
  "/admin/ourstory-editor": "Edit Our Story",
  "/admin/home-editor": "Edit Home",
  "/admin/resources-editor": "Edit Resources",
  "/admin/faq-editor": "Edit FAQ",
  "/admin/stats": "Community Stats",
  "/admin/membership": "Admissions",
  "/admin/email-alerts": "Email alerts",
  "/admin/users": "Manage Users",
  "/admin/forum-flags": "Flagged Content",
};

function setHeadTag(selector, create, attribute, value) {
  let tag = document.head.querySelector(selector);
  if (value == null) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = create();
    document.head.appendChild(tag);
  }
  tag.setAttribute(attribute, value);
}

function setMeta(key, value, keyAttribute = "name") {
  setHeadTag(`meta[${keyAttribute}="${key}"]`, () => {
    const meta = document.createElement("meta");
    meta.setAttribute(keyAttribute, key);
    return meta;
  }, "content", value);
}

function setCanonical(href) {
  setHeadTag('link[rel="canonical"]', () => {
    const link = document.createElement("link");
    link.rel = "canonical";
    return link;
  }, "href", href);
}

export default function PageMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    const publicPage = PUBLIC_PAGES[path];
    // Private titles never include post text, names, or message contents.
    const page = publicPage?.title
      || PRIVATE_TITLES[path]
      || (/^\/forum\/[^/]+$/.test(path) ? "Community Forum" : null)
      || (/^\/messages\/[^/]+$/.test(path) ? "Messages" : null);
    const title = page ? `${page} | ${SITE_NAME}` : SITE_NAME;
    const description = publicPage?.description || DEFAULT_DESCRIPTION;
    const url = publicPage ? pageUrl(path) : null;

    document.title = title;
    setMeta("description", description);
    setMeta("og:title", title, "property");
    setMeta("og:description", description, "property");
    setMeta("og:url", url, "property");
    setCanonical(url);
    // Anything not listed as public (members area, admin, auth, unknown URLs)
    // stays out of search results. vercel.json also sends an X-Robots-Tag
    // header for known private routes; this covers unknown URLs too.
    setMeta("robots", publicPage ? null : "noindex, nofollow");
  }, [pathname]);

  return null;
}
