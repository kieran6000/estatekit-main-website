import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCheck, FiMinus, FiMessageCircle, FiPhone, FiStar } from "react-icons/fi";
import logo from "../../assets/secondary.svg";
import { usePageMeta, SITE_URL } from "../hooks/usePageMeta";
import { useJsonLd } from "../hooks/useJsonLd";
import { firstRenderNow } from "../lib/renderClock";

/**
 * /get-found: the "Get Found" website offer. A done-for-you one-page website
 * for one estate agent, with a free preview first. Copy is kept plain (3rd to
 * 5th grade) and follows the offer rules: "home evaluation" not "valuation",
 * no promise of leads or Google rank, and the sign-up is a plain WhatsApp
 * message so it never counts as a Lead on the main pixel.
 */

const WHATSAPP = "https://wa.me/264858149056";
const msg = (text) => `${WHATSAPP}?text=${encodeURIComponent(text)}`;
const PREVIEW_LINK = msg("Hi Kieran, I would like a free website preview please.");

const TITLE = "Get Found: Your Own Estate Agent Website From R299 a Month | EstateKit";
const DESCRIPTION =
  "We build your own estate agent website, show you a free preview within 48 hours, and put it live within 7 days of payment. Home evaluation form to your WhatsApp. From R299 a month.";

const PLANS = [
  {
    name: "Website",
    blurb: "Your own site, built and hosted for you.",
    contract: "R299",
    monthly: "R599",
    items: [
      ["One-page website: photo, story, areas, reviews, recent sales", true],
      ["Home evaluation form, enquiries to your WhatsApp", true],
      ["WhatsApp and call buttons", true],
      ["Hosting and security", true],
      ["Google review link and messages to send past clients", true],
      ["Small website changes", "1 a month"],
      ["Google Business Profile set up or cleaned up", false],
      ["QR code for reviews", false],
      ["Google posts", false],
      ["Replies drafted for new reviews", false],
      ["Monthly update on WhatsApp", false],
    ],
  },
  {
    name: "Website + Google",
    blurb: "Everything in Website, plus help getting found on Google.",
    contract: "R599",
    monthly: "R899",
    featured: true,
    items: [
      ["One-page website: photo, story, areas, reviews, recent sales", true],
      ["Home evaluation form, enquiries to your WhatsApp", true],
      ["WhatsApp and call buttons", true],
      ["Hosting and security", true],
      ["Google review link and messages to send past clients", true],
      ["Small website changes", "2 a month"],
      ["Google Business Profile set up or cleaned up", true],
      ["QR code for reviews", true],
      ["Google posts", "2 a month"],
      ["Replies drafted for new reviews", true],
      ["Monthly update on WhatsApp", true],
    ],
  },
];

const STEPS = [
  { n: "1", title: "Say yes to a preview", text: "Send us a photo of you, the areas you work in and a screenshot of any reviews you have." },
  { n: "2", title: "See it in 48 hours", text: "We build your site and send you a link. Open it on your phone and pretend you are a seller. Nothing to pay to look." },
  { n: "3", title: "Live in 7 days", text: "Like it? Pay, and it goes live within 7 days. We set up your domain, test the form and send your first 5 review requests with you." },
];

const SECTIONS = [
  "Your photo and a button: What is my home worth?",
  "Years of experience, homes sold, areas",
  "About you, in your words",
  "Real reviews from your clients",
  "How you sell a home, in 4 steps",
  "Recent sales and the areas you cover",
  "Call and WhatsApp buttons",
  "Registered with the PPRA, shown in the footer",
];

const FAQ = [
  {
    q: "What happens after I say yes?",
    a: "You send a photo, your areas and any reviews. We build a preview and send you the link within 48 hours. You only pay if you like it.",
  },
  {
    q: "How long until it is live?",
    a: "Within 7 days of payment and a finished onboarding form. If you pick the Google plan, Google's own check can take up to 5 business days more.",
  },
  {
    q: "Who owns the domain?",
    a: "You do. You pick it, we buy it in your name, and we invoice you for it separately. It is not part of the monthly price.",
  },
  {
    q: "What do I own, and what do you own?",
    a: "You own your domain, photos, words and Google profile. We own the design and the hosting, so the site comes down if you cancel.",
  },
  {
    q: "Will this get me leads?",
    a: "It helps people who have heard of you trust you enough to call. We do not promise a number of leads, and we cannot promise to rank first on Google. If you want new sellers every month, that is our main service.",
  },
  {
    q: "I already have a page on my agency website.",
    a: "That page stays with the agency if you move. This site is yours and only talks about you.",
  },
  {
    q: "What if I have no reviews yet?",
    a: "Then we start there. We give you a review link and messages to send. You ask every past client, not only the happy ones, and you give nothing in return. We never write, buy or filter reviews.",
  },
  {
    q: "Is there a contract?",
    a: "You choose. Month to month has no contract and costs more. The 12-month contract costs less each month.",
  },
  {
    q: "What is not included?",
    a: "Ads, a promised number of leads, a promise to rank first on Google, property listing feeds, and writing, buying or filtering reviews.",
  },
];

function ExampleSite() {
  return (
    <div className="mx-auto w-full max-w-[300px]" aria-label="Example of an agent website on a phone">
      <div className="rounded-[2rem] border-[6px] border-slate-900 bg-white p-0 shadow-xl">
        <div className="overflow-hidden rounded-[1.5rem]">
          <div className="bg-gradient-to-b from-slate-800 to-slate-700 px-5 pb-6 pt-8 text-white">
            <div className="mb-3 h-14 w-14 rounded-full bg-slate-300" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Estate agent in Bryanston</p>
            <p className="text-2xl font-black leading-tight">Thandi Mokoena</p>
            <div className="mt-4 rounded bg-brand px-3 py-2.5 text-center text-sm font-black">What is my home worth?</div>
            <div className="mt-2 rounded border border-white/40 px-3 py-2 text-center text-sm font-bold">WhatsApp me</div>
          </div>
          <div className="grid grid-cols-3 gap-2 border-b border-slate-100 px-4 py-4 text-center">
            {[["9", "years"], ["84", "homes sold"], ["4.9", "rating"]].map(([n, l]) => (
              <div key={l}>
                <p className="text-lg font-black text-slate-900">{n}</p>
                <p className="text-[11px] font-semibold text-slate-600">{l}</p>
              </div>
            ))}
          </div>
          <div className="px-4 py-4">
            <div className="flex gap-0.5 text-amber-500" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => <FiStar key={i} size={14} fill="currentColor" />)}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              "Thandi explained every step and sold our home in three weeks."
            </p>
            <p className="mt-1 text-[11px] font-bold text-slate-500">Sipho, Google review</p>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs font-semibold text-slate-500">Example site, made-up agent</p>
    </div>
  );
}

function PlanCard({ plan, mode }) {
  const price = mode === "contract" ? plan.contract : plan.monthly;
  return (
    <div
      className={`flex flex-col rounded border-2 bg-white p-6 sm:p-7 ${plan.featured ? "border-brand shadow-lg shadow-blue-50" : "border-slate-200"}`}
    >
      {plan.featured ? (
        <p className="mb-3 inline-block self-start rounded-full bg-brand px-3 py-1 text-xs font-black uppercase tracking-widest text-white">
          Most complete
        </p>
      ) : null}
      <h3 className="text-2xl font-black text-slate-900">{plan.name}</h3>
      <p className="mt-1 text-base text-slate-700">{plan.blurb}</p>
      <p className="mt-5 text-slate-900">
        <span className="text-5xl font-black">{price}</span>
        <span className="text-lg font-semibold text-slate-700"> a month</span>
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-600">
        {mode === "contract" ? "12-month contract" : "Month to month, no contract"}. Domain is extra. No setup fee.
      </p>
      <a
        href={msg(`Hi Kieran, I would like a free preview of the ${plan.name} website.`)}
        className="mt-5 block rounded bg-brand px-6 py-4 text-center text-base font-black uppercase tracking-wide text-white transition-opacity hover:opacity-90"
      >
        Get my free preview
      </a>
      <ul className="mt-6 space-y-3">
        {plan.items.map(([label, value]) => (
          <li key={label} className="flex items-start gap-3 text-base text-slate-800">
            {value ? (
              <FiCheck className="mt-1 flex-shrink-0 text-brand" size={18} aria-label="Included" />
            ) : (
              <FiMinus className="mt-1 flex-shrink-0 text-slate-400" size={18} aria-label="Not included" />
            )}
            <span className={value ? "" : "text-slate-500"}>
              {label}
              {typeof value === "string" ? <strong className="font-bold"> ({value})</strong> : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function GetFound() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, path: "/get-found" });
  const [mode, setMode] = useState("contract");

  const schema = useMemo(
    () => [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": `${SITE_URL}/get-found#service`,
        name: "Get Found: done-for-you estate agent website",
        description: DESCRIPTION,
        url: `${SITE_URL}/get-found`,
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: { "@type": "Country", name: "South Africa" },
        offers: [
          { "@type": "Offer", name: "Website, 12-month contract", price: "299", priceCurrency: "ZAR" },
          { "@type": "Offer", name: "Website, month to month", price: "599", priceCurrency: "ZAR" },
          { "@type": "Offer", name: "Website + Google, 12-month contract", price: "599", priceCurrency: "ZAR" },
          { "@type": "Offer", name: "Website + Google, month to month", price: "899", priceCurrency: "ZAR" },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
    [],
  );
  useJsonLd(schema, "ek-page-jsonld");

  return (
    <div className="bg-white font-[Montserrat,sans-serif] text-slate-900 antialiased">
      <header className="border-b border-slate-100">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" aria-label="EstateKit home">
            <img src={logo} alt="EstateKit" className="h-7" />
          </Link>
          <a href={PREVIEW_LINK} className="rounded bg-brand px-4 py-2 text-sm font-black uppercase tracking-wide text-white">
            Free preview
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="bg-gradient-to-b from-blue-50 to-white px-4 pb-14 pt-12 sm:px-6 md:pt-20">
          <div className="mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="text-sm font-black uppercase tracking-widest text-brand">Get Found</p>
              <h1 className="mt-4 text-4xl font-black leading-[1.1] sm:text-5xl">
                When a seller Googles you, they should <span className="text-brand">find you</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg font-medium leading-[1.7] text-slate-800">
                We build your own website, with real reviews from your clients and a home
                evaluation form that goes to your WhatsApp. You see a free preview in 48
                hours. It goes live within 7 days of payment.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={PREVIEW_LINK}
                  className="inline-flex items-center justify-center gap-2 rounded bg-brand px-8 py-4 text-base font-black uppercase tracking-wide text-white transition-opacity hover:opacity-90"
                >
                  <FiMessageCircle size={18} /> Get my free preview
                </a>
                <a href="#pricing" className="inline-flex items-center gap-1 text-base font-bold text-slate-900 hover:text-brand">
                  See prices <FiArrowRight size={16} />
                </a>
              </div>
              <p className="mt-4 text-base font-semibold text-slate-700">
                From R299 a month. No setup fee. Your domain is extra.
              </p>
            </div>
            <ExampleSite />
          </div>
        </section>

        {/* Launch deal */}
        <section className="border-y border-slate-100 bg-slate-900 px-4 py-6 text-center text-white sm:px-6">
          <p className="mx-auto max-w-3xl text-base font-semibold leading-relaxed sm:text-lg">
            Launch deal: the first 10 agents get the 12-month price.
          </p>
        </section>

        {/* What is on it */}
        <section className="px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <h2 className="max-w-2xl text-3xl font-black leading-tight sm:text-4xl">One page. Built to get a seller to call you.</h2>
            <p className="mt-4 max-w-2xl text-lg leading-[1.7] text-slate-800">
              Every site uses the same simple layout, so it is quick to build and easy to trust.
              It shows your face, your words and your reviews.
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {SECTIONS.map((s) => (
                <li key={s} className="flex items-start gap-3 rounded border border-slate-200 bg-white p-4 text-base font-medium text-slate-800">
                  <FiCheck className="mt-1 flex-shrink-0 text-brand" size={18} aria-hidden="true" />
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-base text-slate-700">
              On phones, the home evaluation button stays at the bottom of the screen, so it is always one tap away.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="bg-slate-50 px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-3xl font-black leading-tight sm:text-4xl">How it works</h2>
            <ol className="mt-8 grid gap-5 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="rounded border border-slate-200 bg-white p-6">
                  <p className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-lg font-black text-white">{s.n}</p>
                  <p className="mt-4 text-xl font-black">{s.title}</p>
                  <p className="mt-2 text-base leading-relaxed text-slate-800">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-4 px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-3xl font-black leading-tight sm:text-4xl">Pick your plan</h2>
            <p className="mt-3 max-w-2xl text-lg leading-[1.7] text-slate-800">
              Both plans come two ways. Month to month has no contract. The 12-month contract costs less each month.
            </p>
            <div role="group" aria-label="Contract length" className="mt-6 inline-flex rounded border-2 border-slate-200 p-1">
              {[["contract", "12-month contract"], ["monthly", "Month to month"]].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={mode === key}
                  onClick={() => setMode(key)}
                  className={`rounded px-4 py-2.5 text-sm font-black uppercase tracking-wide transition-colors ${mode === key ? "bg-brand text-white" : "text-slate-700 hover:text-brand"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {PLANS.map((p) => (
                <PlanCard key={p.name} plan={p} mode={mode} />
              ))}
            </div>
            <div className="mt-8 grid gap-4 text-base leading-relaxed text-slate-800 md:grid-cols-2">
              <p>
                <strong>Domain:</strong> you pick it and you own it. We buy it in your name and invoice you for it separately.
              </p>
              <p>
                <strong>Payment:</strong> EFT, once a month. Go live within 7 days of payment and a finished onboarding form.
              </p>
            </div>
          </div>
        </section>

        {/* Why different */}
        <section className="bg-slate-50 px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <h2 className="max-w-2xl text-3xl font-black leading-tight sm:text-4xl">Why not just use a free profile?</h2>
            <p className="mt-4 max-w-2xl text-lg leading-[1.7] text-slate-800">
              A free profile from a portal or an agency page is fine for showing listings. It is not built to get a seller to contact you.
            </p>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div className="rounded border border-slate-200 bg-white p-6">
                <p className="text-sm font-black uppercase tracking-widest text-slate-600">Free profile or agency page</p>
                <ul className="mt-4 space-y-3 text-base text-slate-800">
                  <li className="flex gap-3"><FiMinus className="mt-1 flex-shrink-0 text-slate-400" /> You do it yourself</li>
                  <li className="flex gap-3"><FiMinus className="mt-1 flex-shrink-0 text-slate-400" /> Often no reviews or home evaluation form</li>
                  <li className="flex gap-3"><FiMinus className="mt-1 flex-shrink-0 text-slate-400" /> An agency page stays with the agency if you move</li>
                </ul>
              </div>
              <div className="rounded border-2 border-brand bg-white p-6">
                <p className="text-sm font-black uppercase tracking-widest text-brand">Get Found</p>
                <ul className="mt-4 space-y-3 text-base text-slate-800">
                  <li className="flex gap-3"><FiCheck className="mt-1 flex-shrink-0 text-brand" /> We build it and set it up for you</li>
                  <li className="flex gap-3"><FiCheck className="mt-1 flex-shrink-0 text-brand" /> Home evaluation form that goes to your WhatsApp</li>
                  <li className="flex gap-3"><FiCheck className="mt-1 flex-shrink-0 text-brand" /> Help getting Google reviews from past clients</li>
                  <li className="flex gap-3"><FiCheck className="mt-1 flex-shrink-0 text-brand" /> Your own domain, and it only talks about you</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-black leading-tight sm:text-4xl">Questions agents ask</h2>
            <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
              {FAQ.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-slate-900">
                    {f.q}
                    <span className="text-2xl font-black text-brand transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-3 text-base leading-[1.75] text-slate-800">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-slate-100 bg-slate-50 px-4 py-16 text-center sm:px-6">
          <h2 className="mx-auto max-w-xl text-3xl font-black leading-tight">Want to see yours first?</h2>
          <p className="mx-auto mt-3 max-w-xl text-lg leading-relaxed text-slate-800">
            Send us your name and area on WhatsApp. We will show you your own site, free.
          </p>
          <a
            href={PREVIEW_LINK}
            className="mt-7 inline-flex items-center gap-2 rounded bg-brand px-8 py-4 text-base font-black uppercase tracking-wide text-white transition-opacity hover:opacity-90"
          >
            <FiPhone size={18} /> Get my free preview
          </a>
          <p className="mx-auto mt-6 max-w-xl text-base text-slate-700">
            Want new seller leads every month instead? That is our main service.{" "}
            <Link to="/" className="font-bold text-brand underline underline-offset-2">See how it works</Link>
          </p>
        </section>
      </main>

      <footer className="border-t border-slate-100 px-4 py-8 text-center sm:px-6">
        <img src={logo} alt="EstateKit" className="mx-auto h-7 opacity-60" />
        <nav aria-label="Footer" className="mt-4 flex justify-center gap-5 text-xs font-semibold text-slate-600">
          <Link to="/" className="hover:text-brand">Home</Link>
          <Link to="/resources" className="hover:text-brand">Resources</Link>
          <Link to="/results" className="hover:text-brand">Results</Link>
        </nav>
        <p className="mt-4 text-xs text-slate-500">© {firstRenderNow().getFullYear()} EstateKit. All rights reserved.</p>
      </footer>
    </div>
  );
}
