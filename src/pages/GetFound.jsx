import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCheck, FiMinus, FiSearch } from "react-icons/fi";
import logo from "../../assets/secondary.svg";
import logoWhite from "../../assets/primary.svg";
import { usePageMeta, SITE_URL } from "../hooks/usePageMeta";
import { useJsonLd } from "../hooks/useJsonLd";
import { firstRenderNow } from "../lib/renderClock";
import { pageImage } from "../lib/pageImages";

/**
 * /get-found: the done-for-you agent website offer. Copy stays plain (3rd to
 * 5th grade) and follows the offer rules: "home evaluation" not "valuation",
 * no promise of leads or Google rank, and the sign-up is a plain WhatsApp
 * message so it never counts as a Lead on the main pixel.
 */

const WHATSAPP = "https://wa.me/264858149056";
const msg = (text) => `${WHATSAPP}?text=${encodeURIComponent(text)}`;
const START_LINK = msg("Hi Kieran, I would like a website made for me. Can I see a free preview first?");

const TITLE = "Your Own Estate Agent Website, Done for You | EstateKit";
const DESCRIPTION =
  "We build your own estate agent website, show you a free preview within 48 hours, and put it live within 7 days of payment. Home evaluation form to your WhatsApp. From R299 a month.";

const PLANS = [
  {
    name: "Website",
    contract: "R299",
    monthly: "R599",
    highlights: ["Your own one-page website", "Home evaluation form to your WhatsApp", "Hosting and security", "Review link and messages for past clients"],
    full: [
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
    contract: "R599",
    monthly: "R899",
    featured: true,
    highlights: ["Everything in Website", "Google profile set up or cleaned up", "QR code and review replies drafted", "2 Google posts a month", "Monthly update on WhatsApp"],
    full: [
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

const SHOTS = [
  { name: "shot-top", title: "Your name, photo and numbers" },
  { name: "shot-reviews", title: "Your real reviews" },
  { name: "shot-form", title: "A home evaluation form that goes to your WhatsApp" },
  { name: "shot-mobile", title: "Made for phones" },
];

const STEPS = [
  ["01", "Say yes", "Send a photo, your areas and any reviews."],
  ["02", "See it in 48 hours", "We send you a link. Open it on your phone. It costs nothing to look."],
  ["03", "Live in 7 days", "Like it? Pay, and we put it live and test the form."],
];

const FAQ = [
  { q: "What happens after I say yes?", a: "You send a photo, your areas and any reviews. We send you a preview link within 48 hours. You only pay if you like it." },
  { q: "Who owns the domain?", a: "You do. You pick it, we buy it in your name, and we invoice you for it separately." },
  { q: "What do I own, and what do you own?", a: "You own your domain, photos, words and Google profile. We own the design and hosting, so the site comes down if you cancel." },
  { q: "Will this get me leads?", a: "It helps people who have heard of you trust you enough to call. We do not promise leads or a first place on Google. If you want new sellers every month, that is our main service." },
  { q: "What if I have no reviews yet?", a: "We start there. You get a review link and messages to send. You ask every past client, not only happy ones, and give nothing in return. We never write, buy or filter reviews." },
  { q: "What is not included?", a: "Ads, a promised number of leads, a promise to rank first on Google, property listing feeds, and writing, buying or filtering reviews." },
];

/* ── Google results page, drawn to match the real thing ──────────────── */

const G_FONT = { fontFamily: "Arimo, Arial, Helvetica, sans-serif" };

function GoogleWordmark({ size = 30 }) {
  const custom = pageImage("google-logo");
  if (custom) return <img src={custom} alt="Google" style={{ height: size }} />;
  const letters = [["G", "#4285F4"], ["o", "#EA4335"], ["o", "#FBBC05"], ["g", "#4285F4"], ["l", "#34A853"], ["e", "#EA4335"]];
  return (
    <span aria-label="Google" style={{ fontFamily: '"Product Sans", "Google Sans", Arimo, Arial, sans-serif', fontSize: size, fontWeight: 500, letterSpacing: "-0.04em", lineHeight: 1 }}>
      {letters.map(([c, col], i) => <span key={i} style={{ color: col }}>{c}</span>)}
    </span>
  );
}

function Stars() {
  return (
    <span className="inline-flex" aria-hidden="true" style={{ color: "#fbbc04" }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.3l-6.2 3.7 1.6-7L2 9.2l7.2-.6L12 2l2.8 6.6 7.2.6-5.4 4.8 1.6 7z" /></svg>
      ))}
    </span>
  );
}

function GoogleSerp() {
  return (
    <div className="overflow-hidden rounded-xl bg-white text-left shadow-2xl ring-1 ring-black/10" style={G_FONT}>
      {/* browser bar */}
      <div className="flex items-center gap-2 border-b border-[#dadce0] bg-[#f1f3f4] px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 flex-1 truncate rounded-full bg-white px-4 py-1 text-xs text-[#202124]">google.com/search?q=thandi+mokoena+estate+agent</span>
      </div>
      {/* search row */}
      <div className="flex items-center gap-4 px-4 pb-0 pt-5 sm:gap-8 sm:px-7">
        <GoogleWordmark size={30} />
        <div className="flex h-11 flex-1 items-center rounded-full border border-[#dfe1e5] px-4 shadow-[0_1px_6px_rgba(32,33,36,.18)]">
          <span className="flex-1 truncate text-base text-[#202124]">thandi mokoena estate agent</span>
          <span className="ml-3 hidden items-center gap-3 sm:flex">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#70757a"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6z" /></svg>
            <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285f4" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z" /><path fill="#34a853" d="M17 11a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z" /></svg>
            <FiSearch size={20} color="#4285f4" />
          </span>
          <FiSearch size={20} color="#4285f4" className="sm:hidden" />
        </div>
      </div>
      {/* tabs */}
      <div className="mt-3 flex gap-5 overflow-hidden border-b border-[#ebebeb] px-4 text-sm text-[#5f6368] sm:gap-6 sm:px-7 sm:pl-[8.2rem]">
        <span className="border-b-[3px] border-[#1a73e8] pb-2.5 font-medium text-[#1a73e8]">All</span>
        {["Images", "Maps", "News", "Videos", "More"].map((t) => <span key={t} className="pb-2.5">{t}</span>)}
      </div>
      {/* results */}
      <div className="grid gap-6 px-4 py-4 sm:px-7 sm:pl-[8.2rem] md:grid-cols-[1fr_17rem]">
        <div>
          <p className="text-sm text-[#70757a]">About 1,240 results (0.38 seconds)</p>
          <div className="mt-5">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f1f3f4] text-xs font-bold text-[#5f6368]">T</span>
              <div className="min-w-0 leading-tight">
                <p className="text-sm text-[#202124]">Thandi Mokoena</p>
                <p className="truncate text-xs text-[#4d5156]">https://www.thandimokoena.co.za</p>
              </div>
            </div>
            <p className="mt-2 text-xl leading-snug text-[#1a0dab]">Thandi Mokoena | Estate Agent in Bryanston</p>
            <p className="mt-1 text-sm leading-[1.58] text-[#4d5156]">
              Sell your Bryanston home with a local agent. <span className="text-[#70757a]">4.9</span> <Stars /> <span className="text-[#70757a]">(23)</span> · Free home evaluation, call or WhatsApp today.
            </p>
          </div>
          <div className="mt-7">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f1f3f4] text-xs font-bold text-[#5f6368]">in</span>
              <div className="leading-tight">
                <p className="text-sm text-[#202124]">LinkedIn · Thandi Mokoena</p>
                <p className="text-xs text-[#4d5156]">za.linkedin.com › thandi-mokoena</p>
              </div>
            </div>
            <p className="mt-2 text-xl leading-snug text-[#1a0dab]">Thandi Mokoena - Estate Agent - Bryanston Realty</p>
          </div>
        </div>
        {/* business profile */}
        <div className="hidden rounded-xl border border-[#dadce0] p-4 md:block">
          <p className="text-[22px] leading-tight text-[#202124]">Thandi Mokoena</p>
          <p className="mt-1 text-sm text-[#70757a]">Real estate agent in Bryanston</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-[#202124]">4.9 <Stars /> <span className="text-[#1a0dab]">23 Google reviews</span></p>
          <div className="mt-4 flex gap-2 text-xs font-medium text-[#1a73e8]">
            {["Website", "Call", "Directions"].map((b) => <span key={b} className="rounded-full border border-[#dadce0] px-3.5 py-1.5">{b}</span>)}
          </div>
          <p className="mt-4 text-sm text-[#202124]"><span className="font-bold">Address: </span>Bryanston Realty, Bryanston, Sandton</p>
          <p className="mt-1.5 text-sm text-[#202124]"><span className="font-bold">Phone: </span>082 555 0142</p>
        </div>
      </div>
    </div>
  );
}

/* ── Pricing ─────────────────────────────────────────────────────────── */

function PlanCard({ plan, mode }) {
  const price = mode === "contract" ? plan.contract : plan.monthly;
  return (
    <div className={`flex flex-col border-2 bg-white p-7 ${plan.featured ? "border-brand" : "border-slate-200"}`}>
      <h3 className="text-xl font-black uppercase tracking-wide text-slate-900">{plan.name}</h3>
      <p className="mt-4 text-slate-900">
        <span className="text-6xl font-black">{price}</span>
        <span className="text-lg font-semibold text-slate-600"> a month</span>
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-600">
        {mode === "contract" ? "12-month contract" : "No contract"} · No setup fee · Domain extra
      </p>
      <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6">
        {plan.highlights.map((h) => (
          <li key={h} className="flex items-start gap-3 text-base font-medium text-slate-800">
            <FiCheck className="mt-1 flex-shrink-0 text-brand" size={18} aria-hidden="true" />
            {h}
          </li>
        ))}
      </ul>
      <a
        href={msg(`Hi Kieran, I would like a ${plan.name} website. Can I see a free preview first?`)}
        className={`mt-7 block px-6 py-4 text-center text-base font-black uppercase tracking-wide transition-opacity hover:opacity-90 ${plan.featured ? "bg-brand text-white" : "bg-slate-900 text-white"}`}
      >
        Start my website
      </a>
      <details className="group mt-5">
        <summary className="cursor-pointer list-none text-center text-sm font-bold text-slate-700 hover:text-brand">
          See everything included
        </summary>
        <ul className="mt-4 space-y-2.5 text-sm text-slate-800">
          {plan.full.map(([label, value]) => (
            <li key={label} className="flex items-start gap-2.5">
              {value ? <FiCheck className="mt-0.5 flex-shrink-0 text-brand" size={15} /> : <FiMinus className="mt-0.5 flex-shrink-0 text-slate-400" size={15} />}
              <span className={value ? "" : "text-slate-500"}>
                {label}
                {typeof value === "string" ? <strong> ({value})</strong> : null}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */

export default function GetFound() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, path: "/get-found" });
  const [mode, setMode] = useState("contract");
  const heroVisual = pageImage("hero-visual");
  const shots = SHOTS.map((s) => ({ ...s, src: pageImage(s.name) })).filter((s) => s.src);

  const schema = useMemo(
    () => [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": `${SITE_URL}/get-found#service`,
        name: "Done-for-you estate agent website",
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
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
    [],
  );
  useJsonLd(schema, "ek-page-jsonld");

  return (
    <div className="bg-white font-[Montserrat,sans-serif] text-slate-900 antialiased">
      {/* Hero: one headline, one button */}
      <section className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <Link to="/" aria-label="EstateKit home">
            <img src={logoWhite} alt="EstateKit" className="h-7" />
          </Link>
        </div>
        <div className="mx-auto max-w-4xl px-4 pb-16 pt-10 text-center sm:px-6 md:pb-24 md:pt-20">
          <h1 className="text-4xl font-black leading-[1.08] sm:text-6xl">
            Your own website,<br />
            <span className="text-brand">done for you.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-lg font-medium text-slate-300">
            From R299 a month. We build it, you see it free first.
          </p>
          <a href={START_LINK} className="mt-9 inline-block bg-brand px-10 py-4 text-base font-black uppercase tracking-wide text-white transition-opacity hover:opacity-90">
            Start my website
          </a>
        </div>
        {heroVisual ? (
          <div className="mx-auto max-w-5xl px-4 pb-0 sm:px-6">
            <img src={heroVisual} alt="Example agent websites on a laptop and a phone" className="mx-auto w-full" />
          </div>
        ) : null}
      </section>

      {/* Google */}
      <section className="bg-slate-100 px-4 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="mx-auto max-w-2xl text-center text-3xl font-black leading-tight sm:text-4xl">
            When a seller Googles you, <span className="text-brand">this is what they find</span>
          </h2>
          <div className="mt-12"><GoogleSerp /></div>
        </div>
      </section>

      {/* Real screenshots */}
      {shots.length ? (
        <section className="px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-3xl font-black leading-tight sm:text-4xl">What you get</h2>
            <div className="mt-12 space-y-16">
              {shots.map((s, i) => (
                <figure key={s.name} className={`grid items-center gap-8 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
                  <figcaption className="text-2xl font-black leading-snug sm:text-3xl">{s.title}</figcaption>
                  <img src={s.src} alt={s.title} className="w-full shadow-2xl ring-1 ring-black/10" loading="lazy" />
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* How it works */}
      <section className="bg-slate-950 px-4 py-16 text-white sm:px-6 md:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-black leading-tight sm:text-4xl">How it works</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {STEPS.map(([n, t, d]) => (
              <li key={n} className="border-t-2 border-brand pt-5">
                <p className="text-sm font-black tracking-widest text-brand">{n}</p>
                <p className="mt-2 text-2xl font-black">{t}</p>
                <p className="mt-2 text-base leading-relaxed text-slate-300">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-4 px-4 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-black leading-tight sm:text-4xl">Pick your plan</h2>
          <div role="group" aria-label="Contract length" className="mt-6 inline-flex border-2 border-slate-900">
            {[["contract", "12-month contract"], ["monthly", "Month to month"]].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={mode === key}
                onClick={() => setMode(key)}
                className={`px-5 py-2.5 text-sm font-black uppercase tracking-wide transition-colors ${mode === key ? "bg-slate-900 text-white" : "text-slate-900 hover:text-brand"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {PLANS.map((p) => <PlanCard key={p.name} plan={p} mode={mode} />)}
          </div>
          <p className="mt-6 text-sm font-semibold text-slate-600">
            You pick and own your domain. We buy it in your name and invoice it separately.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-slate-100 px-4 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-black leading-tight sm:text-4xl">Questions</h2>
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-slate-900">
                  {f.q}
                  <span className="text-2xl font-black text-brand transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 text-base leading-[1.7] text-slate-800">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-slate-950 px-4 py-16 text-center text-white sm:px-6">
        <h2 className="mx-auto max-w-xl text-3xl font-black leading-tight sm:text-4xl">Get found when sellers look you up</h2>
        <a href={START_LINK} className="mt-8 inline-flex items-center gap-2 bg-brand px-10 py-4 text-base font-black uppercase tracking-wide text-white transition-opacity hover:opacity-90">
          Start my website <FiArrowRight size={16} />
        </a>
      </section>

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
