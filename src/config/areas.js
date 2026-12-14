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
      "Our lowest cost per seller lead anywhere ran in Durban, where a single campaign brought in 1,273 seller leads. Demand from KwaZulu-Natal homeowners on Facebook and Instagram is deep, and the ad spend goes a long way.",
  },
  {
    slug: "pietermaritzburg",
    name: "Pietermaritzburg",
    province: "KwaZulu-Natal",
    cpl: "R6.78",
    leads: 196,
    blurb:
      "Pietermaritzburg is one of the cheapest places we have run seller ads, at R6.78 a lead. It is also where one agent signed three sole mandates in three weeks from homeowners who reached out first.",
  },
  {
    slug: "pretoria",
    name: "Pretoria",
    province: "Gauteng",
    cpl: "R10.67",
    leads: 449,
    blurb:
      "Pretoria and its suburbs, from Moreleta Park to Waterkloof, are a strong seller market on Meta. Our Pretoria campaign ran at R10.67 a lead, just under the national average.",
  },
  {
    slug: "boksburg",
    name: "Boksburg",
    province: "Gauteng",
    cpl: "R13.00",
    leads: 687,
    blurb:
      "Boksburg brought in 687 seller leads in one campaign at R13.00 each, and it is where we saw ads on the same budget range from R8 to R90 a lead, proof that in the East Rand the creative decides the cost.",
  },
  {
    slug: "cape-town",
    name: "Cape Town",
    province: "Western Cape",
    cpl: "R17.79",
    leads: 471,
    blurb:
      "Cape Town is a more competitive and pricier market, with more agents bidding for the same homeowners, so leads cost a little more at R17.79. The upside is property values that make each listing worth more.",
  },
  {
    slug: "centurion",
    name: "Centurion",
    province: "Gauteng",
    cpl: "R19.59",
    leads: 117,
    blurb:
      "Centurion sits between Pretoria and Johannesburg and behaves like both. Our campaign there ran at R19.59 a seller lead across 117 leads.",
  },
  {
    slug: "midrand",
    name: "Midrand",
    province: "Gauteng",
    cpl: "R38.88",
    leads: 186,
    blurb:
      "Midrand was our most expensive area at R38.88 a lead, a reminder that a dense, heavily advertised corridor needs sharper creative and tighter follow-up to stay worth it.",
  },
  {
    slug: "johannesburg",
    name: "Johannesburg",
    province: "Gauteng",
    blurb:
      "Johannesburg is the biggest property market in the country and the most competitive on Meta. Naming the suburb, from Randburg to Roodepoort to the South, is what separates a cheap lead from an expensive one here.",
  },
  {
    slug: "sandton",
    name: "Sandton",
    province: "Gauteng",
    blurb:
      "Sandton is a high-value, high-competition market. Leads cost more than the national average, but a single mandate in this area can be worth many in a cheaper one, so the maths still works with tight follow-up.",
  },
  {
    slug: "umhlanga",
    name: "Umhlanga",
    province: "KwaZulu-Natal",
    blurb:
      "Umhlanga and Ballito are among the fastest-moving coastal markets in KwaZulu-Natal, with strong semigration demand. Seller ads here reach homeowners who are already thinking about their next move.",
  },
  {
    slug: "bloemfontein",
    name: "Bloemfontein",
    province: "Free State",
    blurb:
      "Bloemfontein is a less crowded market on Meta, which usually means cheaper leads and less competition for the same homeowners. The agents who get in first tend to own the area.",
  },
  {
    slug: "gqeberha",
    name: "Gqeberha (Port Elizabeth)",
    province: "Eastern Cape",
    blurb:
      "Gqeberha, still widely searched as Port Elizabeth, is an Eastern Cape market with steady seller demand and relatively few agents running proper Facebook campaigns, so there is room to stand out.",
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
