/**
 * The areas EstateKit builds seller-lead campaigns for, one landing page each
 * at /areas/<slug>. These are real, local pages, not doorway pages: where we
 * have run a campaign in the area the page carries that area's own cost and
 * lead numbers, and every area gets its own province framing and FAQ.
 *
 * `cpl` / `leads` come straight from scripts/resource-charts.mjs (Meta Ads
 * Manager, seller campaigns, June to November 2026) for the areas we have run.
 * Leave them off an area we haven't run yet and the page falls back to the
 * national average, AVERAGE_CPL.
 *
 * To add an area: copy a block, give it a unique `blurb`, and it is live and in
 * the sitemap on the next build. Keep the list to places we can actually serve,
 * since area exclusivity (one agent per area) is the whole promise.
 */

/** Average cost per seller lead across the seven areas we have run. */
export const AVERAGE_CPL = "R11.68";

export const AREAS = [
  {
    slug: "durban",
    name: "Durban",
    province: "KwaZulu-Natal",
    cpl: "R5.12",
    leads: 1273,
    blurb:
      "Durban is where our seller leads cost the least. One campaign here brought in 1,273 seller leads. Lots of homeowners in KwaZulu-Natal use Facebook and Instagram, so your ad money goes far.",
  },
  {
    slug: "pietermaritzburg",
    name: "Pietermaritzburg",
    province: "KwaZulu-Natal",
    cpl: "R6.78",
    leads: 196,
    blurb:
      "Pietermaritzburg is one of the cheapest places we have run seller ads, at R6.78 a lead. One agent here signed three sole mandates in three weeks. The homeowners reached out first.",
  },
  {
    slug: "pretoria",
    name: "Pretoria",
    province: "Gauteng",
    cpl: "R10.67",
    leads: 449,
    blurb:
      "Pretoria and its suburbs, like Moreleta Park and Waterkloof, are a strong place for seller ads. Our Pretoria campaign cost R10.67 a lead. That is a bit under the national average.",
  },
  {
    slug: "boksburg",
    name: "Boksburg",
    province: "Gauteng",
    cpl: "R13.00",
    leads: 687,
    blurb:
      "Boksburg brought in 687 seller leads in one campaign, at R13.00 each. Here we saw ads on the same budget cost anywhere from R8 to R90 a lead. On the East Rand, the ad itself decides the price.",
  },
  {
    slug: "cape-town",
    name: "Cape Town",
    province: "Western Cape",
    cpl: "R17.79",
    leads: 471,
    blurb:
      "Cape Town costs a bit more, at R17.79 a lead. More agents are chasing the same homeowners. But homes cost more here too, so each listing is worth more.",
  },
  {
    slug: "centurion",
    name: "Centurion",
    province: "Gauteng",
    cpl: "R19.59",
    leads: 117,
    blurb:
      "Centurion sits between Pretoria and Johannesburg, and it acts like both. Our campaign there cost R19.59 a seller lead, over 117 leads.",
  },
  {
    slug: "midrand",
    name: "Midrand",
    province: "Gauteng",
    cpl: "R38.88",
    leads: 186,
    blurb:
      "Midrand was our most costly area, at R38.88 a lead. Lots of agents advertise here. To make it pay, you need sharper ads and fast follow-up.",
  },
  {
    slug: "johannesburg",
    name: "Johannesburg",
    province: "Gauteng",
    blurb:
      "Johannesburg is the biggest property market in the country. It is also the busiest on Facebook. Naming the suburb, like Randburg or Roodepoort, is what keeps the cost of a lead down.",
  },
  {
    slug: "sandton",
    name: "Sandton",
    province: "Gauteng",
    blurb:
      "Sandton homes are worth a lot, and many agents want them. Leads cost more than average here. But one mandate in Sandton can be worth several somewhere cheaper. Fast follow-up makes it pay.",
  },
  {
    slug: "umhlanga",
    name: "Umhlanga",
    province: "KwaZulu-Natal",
    blurb:
      "Umhlanga and Ballito are some of the fastest-moving coastal markets in KwaZulu-Natal. Many people are moving here from other provinces. Seller ads reach homeowners who are already thinking about their next move.",
  },
  {
    slug: "bloemfontein",
    name: "Bloemfontein",
    province: "Free State",
    blurb:
      "Fewer agents advertise on Facebook in Bloemfontein. That usually means cheaper leads and less competition. The first agent in tends to own the area.",
  },
  {
    slug: "gqeberha",
    name: "Gqeberha (Port Elizabeth)",
    province: "Eastern Cape",
    blurb:
      "Gqeberha, which many people still search as Port Elizabeth, has steady seller demand. Few agents here run proper Facebook ads, so it is easy to stand out.",
  },
];

export const findArea = (slug) => AREAS.find((a) => a.slug === slug) || null;

/** Up to three other areas, for cross-linking from an area page. */
export function nearbyAreas(slug, count = 3) {
  const current = findArea(slug);
  if (!current) return AREAS.slice(0, count);
  const sameProvince = AREAS.filter(
    (a) => a.slug !== slug && a.province === current.province,
  );
  const rest = AREAS.filter(
    (a) => a.slug !== slug && a.province !== current.province,
  );
  return [...sameProvince, ...rest].slice(0, count);
}
