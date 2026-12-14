import { useContext, useEffect } from "react";
import { HeadContext } from "../lib/head";

export const SITE_URL = "https://www.estatekit.co";

/**
 * Fallback social-share image for any page that doesn't pass its own. Without
 * one, most pages share as a bare text card with no picture — weak in feeds,
 * chat unfurls and some AI previews.
 *
 * NOTE: public/og-cover.png is currently the logo as a stopgap. Replace it
 * with proper 1200x630 branded social art (solid background, headline) and
 * nothing else here needs to change.
 */
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-cover.png`;

function upsertMetaByName(name, content) {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
  return el;
}

function upsertMetaByProperty(property, content) {
  let el = document.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("property", property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
  return el;
}

function upsertCanonical(href) {
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
  return el;
}

/**
 * Sets document.title plus meta description/canonical/Open Graph/Twitter
 * card tags for the current route. Zero-dependency stand-in for
 * react-helmet. At build time the same values go into the prerendered
 * <head> (see src/lib/head.js); in the browser the effect below finds those
 * tags and keeps them in step on every route change.
 *
 * @param {object} config
 * @param {string} config.title
 * @param {string} config.description
 * @param {string} config.path - route path, e.g. "/juani-results"
 * @param {string} [config.image] - absolute OG image URL; omitted entirely if not set (no site-wide
 *   OG image exists yet — pass one explicitly per page once you have branded social-preview art)
 * @param {string} [config.type] - og:type, defaults to "website"
 * @param {boolean} [config.noindex] - set to keep this route out of search results (404s, thank-you pages)
 */
export function usePageMeta({
  title,
  description,
  path,
  image,
  type = "website",
  noindex = false,
}) {
  // Prerendering: hand the tags to the build instead of the DOM. Effects
  // never run on the server, so this is the only way they reach the HTML.
  const reportHead = useContext(HeadContext);
  reportHead?.("meta", { title, description, url: `${SITE_URL}${path}`, image, type, noindex });

  useEffect(() => {
    const url = `${SITE_URL}${path}`;
    // Every page gets a share image: its own if passed, else the site default.
    const ogImage = image || DEFAULT_OG_IMAGE;

    document.title = title;

    const tags = [
      upsertMetaByName("description", description),
      upsertMetaByName("robots", noindex ? "noindex, nofollow" : "index, follow"),
      upsertMetaByProperty("og:title", title),
      upsertMetaByProperty("og:description", description),
      upsertMetaByProperty("og:url", url),
      upsertMetaByProperty("og:type", type),
      upsertMetaByName("twitter:card", "summary_large_image"),
      upsertMetaByName("twitter:title", title),
      upsertMetaByName("twitter:description", description),
      upsertMetaByProperty("og:image", ogImage),
      upsertMetaByName("twitter:image", ogImage),
    ];
    const canonical = upsertCanonical(url);

    return () => {
      tags.forEach((el) => el.remove());
      canonical.remove();
    };
  }, [title, description, path, image, type, noindex]);
}
