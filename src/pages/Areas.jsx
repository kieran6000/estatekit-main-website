import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowRight, FiCheck, FiMapPin } from "react-icons/fi";
import ResourceLayout, { BookCallCta } from "../components/resources/ResourceLayout";
import NotFound from "./NotFound";
import { usePageMeta, SITE_URL } from "../hooks/usePageMeta";
import { useJsonLd } from "../hooks/useJsonLd";
import { AREAS, AVERAGE_CPL, findArea, nearbyAreas } from "../config/areas";

/**
 * /areas and /areas/<slug>: local landing pages for "seller leads for estate
 * agents in <place>". The index lists every area; each area page carries that
 * area's own numbers where we have them, its province, a local FAQ and Service
 * schema, so it reads as a real page for that place, not a templated stub.
 */

const GUIDES = [
  { slug: "facebook-seller-lead-cost-south-africa", label: "What seller leads cost in South Africa" },
  { slug: "when-seller-leads-come-in-south-africa", label: "When seller leads come in, and when to call" },
  { slug: "what-happens-to-seller-leads", label: "What happens to a seller lead after it comes in" },
  { slug: "how-to-get-seller-leads-from-facebook-ads", label: "How SA agents get seller leads from Facebook ads" },
];

// ── Index: /areas ───────────────────────────────────────────────────────────

const INDEX_TITLE = "Seller Leads by Area | EstateKit South Africa";
const INDEX_DESCRIPTION =
  "Facebook and Instagram seller-lead campaigns for estate agents across South Africa, with real cost-per-lead numbers by area. One agent per area.";

export function AreasIndex() {
  usePageMeta({ title: INDEX_TITLE, description: INDEX_DESCRIPTION, path: "/areas" });

  const schema = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/areas#webpage`,
      url: `${SITE_URL}/areas`,
      name: "Seller leads by area",
      description: INDEX_DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#organization` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: AREAS.map((a, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}/areas/${a.slug}`,
          name: `Seller leads for estate agents in ${a.name}`,
        })),
      },
    }),
    [],
  );
  useJsonLd(schema, "ek-page-jsonld");

  return (
    <ResourceLayout>
      <section className="bg-gradient-to-b from-blue-50 to-white px-4 pt-14 pb-12 sm:px-6 md:pt-20">
        <div className="mx-auto max-w-5xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-brand shadow-sm">
            <FiMapPin size={14} /> By area
          </div>
          <h1 className="mt-5 max-w-3xl text-4xl font-black leading-[1.1] text-slate-900 sm:text-5xl">
            Seller leads for estate agents, <span className="text-brand">area by area</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
            We run Facebook and Instagram seller-lead campaigns for one agent per
            area across South Africa. Pick your area to see what leads have cost
            there and how the system works.
          </p>
        </div>
      </section>

      <section className="px-4 pb-16 pt-4 sm:px-6">
        <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AREAS.map((a) => (
            <Link
              key={a.slug}
              to={`/areas/${a.slug}`}
              className="group block rounded border-2 border-slate-200 bg-white p-5 transition-all duration-200 hover:border-brand hover:shadow-lg hover:shadow-blue-50"
            >
              <p className="text-lg font-black text-slate-900 group-hover:text-brand">{a.name}</p>
              <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                {a.province}
              </p>
              <p className="mt-3 text-sm font-semibold text-slate-700">
                {a.cpl ? `${a.cpl} per seller lead` : "Now taking one agent"}
              </p>
              <p className="mt-3 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-slate-400 transition-colors group-hover:text-brand">
                See {a.name} <FiArrowRight size={12} />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <BookCallCta />
    </ResourceLayout>
  );
}

// ── Area page: /areas/<slug> ─────────────────────────────────────────────────

export default function AreaPage() {
  const { area: slug } = useParams();
  const area = findArea(slug);
  return area ? <Area key={area.slug} area={area} /> : <NotFound />;
}

function Area({ area }) {
  const path = `/areas/${area.slug}`;
  const url = `${SITE_URL}${path}`;
  const title = `Seller Leads for Estate Agents in ${area.name} | EstateKit`;
  const description = area.cpl
    ? `Facebook and Instagram seller-lead campaigns for estate agents in ${area.name}, ${area.province}. Our ${area.name} campaign ran at ${area.cpl} a lead. One agent per area.`
    : `Done-for-you Facebook and Instagram seller-lead campaigns for estate agents in ${area.name}, ${area.province}. One agent per area, leads straight to your WhatsApp.`;

  usePageMeta({ title, description, path });

  const faq = useMemo(
    () => [
      {
        question: `How much do seller leads cost in ${area.name}?`,
        answerText: area.cpl
          ? `In the seller campaign we ran in ${area.name}, leads came in at ${area.cpl} each across ${area.leads.toLocaleString("en-US")} leads. Across all seven areas we have run, the average was ${AVERAGE_CPL}. Your cost depends on your ads, your budget and the time of year.`
          : `We haven't published a ${area.name} figure yet, but across the seven South African areas we have run, seller leads averaged ${AVERAGE_CPL}, with most areas under R20. Your cost depends on your ads, your budget and competition in ${area.name}.`,
      },
      {
        question: `Do you already work with an agent in ${area.name}?`,
        answerText: `We only take one agent per area, so we can run ads hard for you without competing against our own client. Book a call to check whether ${area.name} is still open.`,
      },
      {
        question: `How soon would I get leads in ${area.name}?`,
        answerText: `Once your campaign is live, leads usually start coming in within the first few days, and they land straight on your WhatsApp with the homeowner's answers and a button to call. The first week is also when Meta is still learning, so costs settle after about seven days.`,
      },
      {
        question: `Do I need to be PPRA registered to work with EstateKit in ${area.name}?`,
        answerText: `Yes. Our system only works for practitioners who can legally earn commission, which means being PPRA registered. If you are, we can build you a seller-lead campaign for ${area.name}.`,
      },
    ],
    [area],
  );

  const schema = useMemo(
    () => [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": `${url}#service`,
        name: `Seller lead generation for estate agents in ${area.name}`,
        serviceType: "Real estate seller lead generation",
        description,
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: {
          "@type": "City",
          name: area.name,
          containedInPlace: { "@type": "AdministrativeArea", name: area.province },
        },
        audience: { "@type": "Audience", audienceType: "Estate agents and agencies" },
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: faq.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answerText },
        })),
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Areas", item: `${SITE_URL}/areas` },
          { "@type": "ListItem", position: 3, name: area.name, item: url },
        ],
      },
    ],
    [area, url, description, faq],
  );
  useJsonLd(schema, "ek-page-jsonld");

  const nearby = nearbyAreas(area.slug);

  return (
    <ResourceLayout>
      <section className="bg-gradient-to-b from-blue-50 to-white px-4 pt-12 pb-10 sm:px-6 md:pt-16">
        <div className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
            <Link to="/areas" className="hover:text-brand">Areas</Link>
            <span aria-hidden="true"> · </span>
            <span className="text-slate-400">{area.province}</span>
          </nav>
          <h1 className="mt-3 text-4xl font-black leading-[1.1] text-slate-900 sm:text-5xl">
            Seller leads for estate agents in <span className="text-brand">{area.name}</span>
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">{area.blurb}</p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/apply"
              className="inline-block rounded bg-brand px-7 py-3.5 text-sm font-black uppercase tracking-wide text-white transition-opacity hover:opacity-90"
            >
              See if {area.name} is still open
            </Link>
            <span className="text-sm font-semibold text-slate-500">
              {area.cpl ? `${area.cpl} per seller lead in our ${area.name} campaign` : `Average ${AVERAGE_CPL} per lead across our areas`}
            </span>
          </div>
        </div>
      </section>

      <article className="mx-auto max-w-3xl px-4 pb-14 sm:px-6">
        <section className="mt-10">
          <h2 className="text-2xl font-bold text-slate-900">How seller leads work in {area.name}</h2>
          <p className="mt-4 text-[17px] leading-relaxed text-slate-700">
            Meta won't let property ads target by age or postcode, so in {area.name} the
            ad itself does the sorting. When it names the suburb, the type of home and
            the homeowner's situation, the right people in {area.province} stop scrolling.
            They ask for a free home valuation, answer a few questions, and land on your
            WhatsApp ready to call.
          </p>
          <ol className="mt-5 space-y-3">
            {[
              `We build and run Facebook and Instagram ads aimed at homeowners in ${area.name}.`,
              "A short form offers a free valuation and asks when they plan to sell and why.",
              "The lead hits your WhatsApp instantly, with their answers and a click to call.",
              "Automated follow-up keeps working the ones who don't answer, for months.",
            ].map((step, i) => (
              <li key={i} className="flex gap-3 text-[17px] leading-relaxed text-slate-700">
                <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand text-xs font-black text-white">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10 rounded-xl border-2 border-brand/20 bg-blue-50/50 p-6">
          <h2 className="text-2xl font-bold text-slate-900">Only one agent per area</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-slate-700">
            We take a single agent in {area.name}. That way we can run your ads as hard
            as they'll go without bidding against our own client for the same homeowners,
            and the leads are yours alone. It also means {area.name} can close, so it's
            worth checking early.
          </p>
          <ul className="mt-4 space-y-2">
            {[
              `Exclusive to you in ${area.name}`,
              "Leads on WhatsApp the moment they come in",
              "Done-for-you ads, funnel and follow-up",
              "Real numbers, no lock-in guesswork",
            ].map((point) => (
              <li key={point} className="flex items-center gap-2 text-[17px] text-slate-700">
                <FiCheck className="flex-shrink-0 text-brand" /> {point}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 border-t border-slate-100 pt-8">
          <h2 className="text-2xl font-bold text-slate-900">Seller leads in {area.name}: FAQ</h2>
          {faq.map((f) => (
            <div key={f.question} className="mt-6">
              <h3 className="text-lg font-bold text-slate-900">{f.question}</h3>
              <p className="mt-2 text-[17px] leading-relaxed text-slate-700">{f.answerText}</p>
            </div>
          ))}
        </section>

        <nav aria-label="Guides" className="mt-12 border-t border-slate-100 pt-8">
          <h2 className="text-lg font-bold text-slate-900">The numbers behind this</h2>
          <ul className="mt-3 space-y-2">
            {GUIDES.map((g) => (
              <li key={g.slug}>
                <Link
                  to={`/resources/${g.slug}`}
                  className="font-semibold text-brand underline underline-offset-2"
                >
                  {g.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {nearby.length ? (
          <nav aria-label="Other areas" className="mt-10 border-t border-slate-100 pt-8">
            <h2 className="text-lg font-bold text-slate-900">Other areas</h2>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {nearby.map((a) => (
                <li key={a.slug}>
                  <Link
                    to={`/areas/${a.slug}`}
                    className="font-semibold text-brand underline underline-offset-2"
                  >
                    {a.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/areas" className="font-semibold text-brand underline underline-offset-2">
                  All areas
                </Link>
              </li>
            </ul>
          </nav>
        ) : null}
      </article>

      <BookCallCta />
    </ResourceLayout>
  );
}
