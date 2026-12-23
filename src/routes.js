/**
 * Routes that are built to static HTML (see scripts/prerender.mjs).
 *
 * These are the public pages: everything in public/sitemap.xml plus
 * /pitch-vsl and /training-vsl, which are live for ad funnels but
 * canonicalise to /pitch and /training. The resources index and every
 * article are added on top by entry-server.jsx, straight from
 * content/resources, so a new guide never needs listing here.
 *
 * Deliberately missing: /thank-you, /training/thank-you, /rebook,
 * /rebook/link, /website/book and /grow/thanks. They are noindex, read the visitor's own query string, and
 * have nothing a crawler should see, so they stay client-rendered from the
 * empty app shell.
 */
export const PRERENDER_ROUTES = [
  "/",
  "/training",
  "/training-vsl",
  "/juani-results",
  "/sakhile-results",
  "/pitch",
  "/pitch-vsl",
  "/pitch/res",
  "/apply",
  "/apply-vsl",
  "/webinar",
  "/results",
  "/website",
  "/grow",
];

/** Client-only routes, served from the empty shell (app.html). */
export const SHELL_ROUTES = ["/thank-you", "/training/thank-you", "/rebook", "/rebook/link", "/website/book", "/grow/thanks"];
