import { SITE_URL } from "../hooks/usePageMeta";
// A 400px copy of the team photo in assets/kieran.png, which is 1.9 MB.
import avatar from "../../assets/kieran-avatar.webp";

/**
 * The person behind the resource guides. The bio shows on the author page
 * (/authors/kieran-ouseb). Add profile links to `sameAs` (LinkedIn,
 * Instagram, YouTube): they go into the page's schema and help search
 * engines tie the guides to a real person.
 */
export const AUTHOR = {
  name: "Kieran Ouseb",
  role: "Founder of EstateKit",
  path: "/authors/kieran-ouseb",
  photo: avatar,
  bio: [
    "Kieran Ouseb is the founder of EstateKit. Since 2022, EstateKit has run done-for-you Meta ads, seller lead funnels and CRM follow-up for South African residential estate agents.",
  ],
  sameAs: [],
};

export const AUTHOR_ID = `${SITE_URL}${AUTHOR.path}#person`;

/** How articles and the organisation point at the author. */
export const AUTHOR_REF = {
  "@type": "Person",
  "@id": AUTHOR_ID,
  name: AUTHOR.name,
  url: `${SITE_URL}${AUTHOR.path}`,
};

/**
 * Public profiles that prove EstateKit is one real, consistent entity.
 * Every URL here feeds `sameAs` below; search and AI use them to merge the
 * brand's mentions across the web into a single, trusted entity rather than
 * a name that collides with the dozens of unrelated "estate" products.
 *
 * TODO(kieran): paste the real, live URLs — LinkedIn company page, Instagram,
 * YouTube, Facebook page, Google Business Profile. An empty list here is a
 * direct E-E-A-T / entity-disambiguation leak, so this is worth doing by hand.
 */
export const BRAND_SAME_AS = [];

/**
 * The business itself, as schema.org sees it. Shares its @id with the
 * Organization node on /results, so search engines merge the two rather
 * than reading them as different companies.
 *
 * logo is a raster PNG (public/logo.png), not the SVG favicon: Google only
 * uses a raster image for the Organization logo rich result, so an SVG there
 * yields no logo at all.
 */
export const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "EstateKit",
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/logo.png`,
    width: 626,
    height: 168,
  },
  description:
    "Done-for-you Meta ads, seller lead funnels and CRM nurture for South African residential estate agents.",
  foundingDate: "2022",
  areaServed: { "@type": "Country", name: "South Africa" },
  knowsAbout: [
    "Facebook advertising for estate agents",
    "Seller lead generation",
    "Real estate CRM follow-up",
    "Meta Housing Special Ad Category",
  ],
  founder: AUTHOR_REF,
  ...(BRAND_SAME_AS.length ? { sameAs: BRAND_SAME_AS } : {}),
};

/**
 * The site as an entity, pointing back at the organisation as its publisher.
 * Injected on every page (see App.jsx) so a crawler landing anywhere can tie
 * the page -> the site -> the business. No SearchAction: the site has no
 * site-wide search endpoint, and claiming one that 404s would be worse than
 * omitting it.
 */
export const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: "EstateKit",
  inLanguage: "en-ZA",
  publisher: { "@id": `${SITE_URL}/#organization` },
};
