import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight, FiCheck, FiClock, FiGlobe, FiHome, FiMapPin, FiMessageCircle, FiMinus,
  FiPhone, FiSearch, FiSend, FiShield, FiStar, FiUser, FiZap, FiEye,
} from "react-icons/fi";
import logo from "../../assets/secondary.svg";
import { usePageMeta, SITE_URL } from "../hooks/usePageMeta";
import { useJsonLd } from "../hooks/useJsonLd";
import { firstRenderNow } from "../lib/renderClock";

/**
 * /get-found: the "Get Found" website offer, a done-for-you one-page website
 * for one estate agent with a free preview first. Copy stays plain (3rd to 5th
 * grade) and follows the offer rules: "home evaluation" not "valuation", no
 * promise of leads or Google rank, and the sign-up is a plain WhatsApp message
 * so it never counts as a Lead on the main pixel.
 */

const WHATSAPP = "https://wa.me/264858149056";
const msg = (text) => `${WHATSAPP}?text=${encodeURIComponent(text)}`;
const PREVIEW_LINK = msg("Hi Kieran, I would like a free website preview please.");

const TITLE = "Get Found: Your Own Estate Agent Website From R299 a Month | EstateKit";
const DESCRIPTION =
  "We build your own estate agent website, show you a free preview within 48 hours, and put it live within 7 days of payment. Home evaluation form to your WhatsApp. From R299 a month.";

const TILES = [
  { icon: FiUser, title: "Your photo and story" },
  { icon: FiStar, title: "Your real reviews" },
  { icon: FiHome, title: "Home evaluation form", sub: "Goes to your WhatsApp" },
  { icon: FiPhone, title: "Call and WhatsApp buttons" },
  { icon: FiMapPin, title: "Your areas and recent sales" },
  { icon: FiShield, title: "Hosting and security", sub: "We look after it" },
];

const STEPS = [
  { icon: FiSend, title: "Say yes", text: "Send a photo, your areas and any reviews." },
  { icon: FiEye, title: "Preview in 48 hours", text: "See your site on your phone. Free to look." },
  { icon: FiZap, title: "Live in 7 days", text: "Pay, and we put it live and test the form." },
];

const PLANS = [
  {
    name: "Website",
    blurb: "Your own site, built and hosted for you.",
    contract: "R299",
    monthly: "R599",
    highlights: ["Your own one-page website", "Home evaluation form to WhatsApp", "Hosting and security", "Review link and messages for past clients"],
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
    blurb: "Your site, plus help getting found on Google.",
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

const COMPARE = [
  "We build it for you",
  "Home evaluation form to your WhatsApp",
  "Help getting Google reviews",
  "Stays yours if you change agency",
];

const FAQ = [
  { q: "What happens after I say yes?", a: "You send a photo, your areas and any reviews. We send you a preview link within 48 hours. You only pay if you like it." },
  { q: "Who owns the domain?", a: "You do. You pick it, we buy it in your name, and we invoice you for it separately." },
  { q: "What do I own, and what do you own?", a: "You own your domain, photos, words and Google profile. We own the design and hosting, so the site comes down if you cancel." },
  { q: "Will this get me leads?", a: "It helps people who have heard of you trust you enough to call. We do not promise leads or a first place on Google. If you want new sellers every month, that is our main service." },
  { q: "What if I have no reviews yet?", a: "We start there. You get a review link and messages to send. You ask every past client, not only happy ones, and give nothing in return. We never write, buy or filter reviews." },
  { q: "What is not included?", a: "Ads, a promised number of leads, a promise to rank first on Google, property listing feeds, and writing, buying or filtering reviews." },
];

/* ── Visuals ─────────────────────────────────────────────────────────── */

const DEMO_PATH = "/get-found/demo";

/** Scale a fixed-size page down to fit its box. Updates from the observer only. */
function useFitScale(designWidth) {
  const ref = useRef(null);
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / designWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [designWidth]);
  return [ref, scale];
}

/** The real demo site inside a laptop frame. */
function LaptopDemo({ interactive = false }) {
  const [ref, scale] = useFitScale(1280);
  return (
    <div className="w-full">
      <div className="rounded-t-2xl bg-slate-700 p-2 shadow-2xl ring-1 ring-white/10 sm:p-3">
        <div className="mb-1.5 flex items-center gap-1.5 px-1 sm:mb-2">
          <span className="h-2 w-2 rounded-full bg-red-400" />
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span className="h-2 w-2 rounded-full bg-green-400" />
          <span className="ml-2 truncate rounded bg-slate-600 px-3 py-0.5 text-[10px] font-semibold text-slate-200">thandimokoena.co.za</span>
        </div>
        <div ref={ref} className="relative w-full overflow-hidden rounded-md bg-white" style={{ aspectRatio: "16 / 10" }}>
          <iframe
            src={DEMO_PATH}
            title="Example agent website on a laptop"
            loading="lazy"
            tabIndex={interactive ? 0 : -1}
            className="absolute left-0 top-0 origin-top-left border-0"
            style={{ width: 1280, height: 800, transform: `scale(${scale})`, pointerEvents: interactive ? "auto" : "none" }}
          />
        </div>
      </div>
      <div className="h-2.5 rounded-b-2xl bg-gradient-to-b from-slate-300 to-slate-500 shadow-xl sm:h-3" style={{ margin: "0 -3%" }} />
    </div>
  );
}

/** The real demo site inside a phone frame, at phone width. */
function PhoneDemo({ interactive = false }) {
  const [ref, scale] = useFitScale(390);
  return (
    <div className="w-full rounded-[2rem] border-[6px] border-slate-900 bg-slate-900 shadow-2xl sm:rounded-[2.4rem] sm:border-[8px]">
      <div ref={ref} className="relative w-full overflow-hidden rounded-[1.5rem] bg-white sm:rounded-[1.8rem]" style={{ aspectRatio: "390 / 800" }}>
        <iframe
          src={DEMO_PATH}
          title="Example agent website on a phone"
          loading="lazy"
          tabIndex={interactive ? 0 : -1}
          className="absolute left-0 top-0 origin-top-left border-0"
          style={{ width: 390, height: 800, transform: `scale(${scale})`, pointerEvents: interactive ? "auto" : "none" }}
        />
      </div>
    </div>
  );
}

function GoogleMock() {
  return (
    <div className="mx-auto w-full max-w-xl rounded-xl bg-white p-4 shadow-xl ring-1 ring-slate-200 sm:p-5">
      <div className="flex items-center gap-3 rounded-full border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700">
        <FiSearch className="flex-shrink-0 text-slate-400" />
        <span className="truncate">Thandi Mokoena estate agent</span>
      </div>
      <div className="mt-5 flex items-start gap-3">
        <span className="mt-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <FiGlobe size={14} />
        </span>
        <div className="min-w-0">
          <p className="text-xs text-slate-600">thandimokoena.co.za</p>
          <p className="text-lg font-semibold leading-snug text-[#1a0dab]">Thandi Mokoena | Estate Agent in Bryanston</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
            <span className="flex text-amber-500" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => <FiStar key={i} size={11} fill="currentColor" />)}
            </span>
            4.9 · 23 reviews
          </p>
          <p className="mt-1 text-sm leading-snug text-slate-700">Sell your home with a local agent you can trust. Get a free home evaluation today.</p>
        </div>
      </div>
      <p className="mt-4 text-center text-xs font-semibold text-slate-500">Example, made-up agent</p>
    </div>
  );
}

function Check({ on }) {
  return on ? (
    <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-brand text-white" aria-label="Yes">
      <FiCheck size={16} />
    </span>
  ) : (
    <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-400" aria-label="No">
      <FiMinus size={16} />
    </span>
  );
}

function PlanCard({ plan, mode }) {
  const price = mode === "contract" ? plan.contract : plan.monthly;
  return (
    <div className={`flex flex-col rounded-2xl border-2 bg-white p-6 sm:p-7 ${plan.featured ? "border-brand shadow-xl shadow-blue-100" : "border-slate-200"}`}>
      {plan.featured ? (
        <p className="mb-3 inline-block self-start rounded-full bg-brand px-3 py-1 text-xs font-black uppercase tracking-widest text-white">Most complete</p>
      ) : (
        <p className="mb-3 h-[26px]" aria-hidden="true" />
      )}
      <h3 className="text-2xl font-black text-slate-900">{plan.name}</h3>
      <p className="mt-1 text-base text-slate-700">{plan.blurb}</p>
      <p className="mt-5 text-slate-900">
        <span className="text-6xl font-black">{price}</span>
        <span className="text-lg font-semibold text-slate-700"> a month</span>
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-600">
        {mode === "contract" ? "12-month contract" : "No contract"} · No setup fee · Domain extra
      </p>
      <ul className="mt-6 space-y-3">
        {plan.highlights.map((h) => (
          <li key={h} className="flex items-start gap-3 text-base font-medium text-slate-800">
            <FiCheck className="mt-1 flex-shrink-0 text-brand" size={18} aria-hidden="true" />
            {h}
          </li>
        ))}
      </ul>
      <a
        href={msg(`Hi Kieran, I would like a free preview of the ${plan.name} website.`)}
        className="mt-7 block rounded-lg bg-brand px-6 py-4 text-center text-base font-black uppercase tracking-wide text-white transition-opacity hover:opacity-90"
      >
        Get my free preview
      </a>
      <details className="group mt-5">
        <summary className="cursor-pointer list-none text-center text-sm font-bold text-slate-700 hover:text-brand">
          See everything included <span className="inline-block transition-transform group-open:rotate-180">⌄</span>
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
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
    [],
  );
  useJsonLd(schema, "ek-page-jsonld");

  return (
    <div className="bg-white font-[Montserrat,sans-serif] text-slate-900 antialiased">
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-brand/30 blur-3xl" aria-hidden="true" />
        <header>
          <div className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
            <Link to="/" aria-label="EstateKit home">
              <img src={logo} alt="EstateKit" className="h-7 rounded bg-white px-2 py-1" />
            </Link>
            <a href={PREVIEW_LINK} className="rounded bg-brand px-4 py-2 text-sm font-black uppercase tracking-wide text-white">Free preview</a>
          </div>
        </header>
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-8 sm:px-6 md:grid-cols-[1fr_1.05fr] md:pb-24 md:pt-14">
          <div>
            <p className="text-sm font-black uppercase tracking-widest text-brand">Get Found</p>
            <h1 className="mt-3 text-4xl font-black leading-[1.08] sm:text-5xl lg:text-6xl">
              Your own website. <span className="text-brand">Done for you.</span>
            </h1>
            <p className="mt-5 max-w-md text-xl font-medium leading-snug text-slate-200">
              So when a seller Googles you, they find you.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <a href={PREVIEW_LINK} className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-8 py-4 text-base font-black uppercase tracking-wide text-white transition-opacity hover:opacity-90">
                <FiMessageCircle size={18} /> Get my free preview
              </a>
              <a href={DEMO_PATH} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-base font-bold text-white hover:text-brand">
                See a live demo <FiArrowRight size={16} />
              </a>
            </div>
            <div className="mt-9 grid max-w-md grid-cols-3 gap-3 text-center">
              {[["48h", "free preview"], ["7 days", "to go live"], ["R299", "a month from"]].map(([n, l]) => (
                <div key={l} className="rounded-xl bg-white/10 px-2 py-3 ring-1 ring-white/10">
                  <p className="text-xl font-black sm:text-2xl">{n}</p>
                  <p className="text-xs font-semibold text-slate-300">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative pb-6 pr-[6%]">
            <LaptopDemo />
            <div className="absolute -bottom-3 right-0 w-[24%] min-w-[84px]">
              <PhoneDemo />
            </div>
            <p className="mt-6 text-xs font-semibold text-slate-400">A real example site, made-up agent</p>
          </div>
        </div>
      </section>

      {/* Launch deal */}
      <div className="bg-brand px-4 py-3 text-center text-sm font-black uppercase tracking-wide text-white sm:text-base">
        Launch deal: the first 10 agents get the 12-month price
      </div>

      {/* Google */}
      <section className="bg-slate-50 px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-black leading-tight sm:text-4xl">Sellers look you up first</h2>
            <p className="mt-4 text-lg leading-snug text-slate-800">
              Make sure they find <strong>you</strong>, with your photo and real reviews.
            </p>
          </div>
          <GoogleMock />
        </div>
      </section>

      {/* What you get */}
      <section className="px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-black leading-tight sm:text-4xl">What is on your site</h2>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {TILES.map(({ icon: Icon, title, sub }) => (
              <li key={title} className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm sm:p-6">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-brand">
                  <Icon size={26} />
                </span>
                <p className="mt-4 text-base font-black leading-snug text-slate-900 sm:text-lg">{title}</p>
                {sub ? <p className="mt-1 text-sm font-medium text-slate-600">{sub}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Try it */}
      <section className="bg-gradient-to-b from-blue-50 to-white px-4 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-black leading-tight sm:text-4xl">Try one yourself</h2>
          <p className="mx-auto mt-3 max-w-md text-center text-lg text-slate-700">This is a real site. Scroll it, tap it, fill in the form.</p>
          <div className="relative mx-auto mt-12 max-w-4xl pb-8 pr-[8%]">
            <LaptopDemo interactive />
            <div className="absolute -bottom-2 right-0 w-[19%] min-w-[96px]">
              <PhoneDemo interactive />
            </div>
          </div>
          <div className="mt-8 text-center">
            <a href={DEMO_PATH} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-8 py-4 text-base font-black uppercase tracking-wide text-white transition-opacity hover:opacity-90">
              Open the full demo <FiArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-slate-900 px-4 py-16 text-white sm:px-6 md:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-black leading-tight sm:text-4xl">Live in 3 steps</h2>
          <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
            <div className="absolute left-[16.6%] right-[16.6%] top-8 hidden border-t-2 border-dashed border-white/30 md:block" aria-hidden="true" />
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative text-center">
                <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand text-white ring-8 ring-slate-900">
                  <Icon size={26} />
                </span>
                <p className="mt-2 text-xs font-black uppercase tracking-widest text-brand">Step {i + 1}</p>
                <p className="mt-1 text-xl font-black">{title}</p>
                <p className="mx-auto mt-2 max-w-[16rem] text-base text-slate-300">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-4 px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-black leading-tight sm:text-4xl">Pick your plan</h2>
          <div className="mt-6 flex justify-center">
            <div role="group" aria-label="Contract length" className="inline-flex rounded-full bg-slate-100 p-1">
              {[["contract", "12-month contract"], ["monthly", "Month to month"]].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={mode === key}
                  onClick={() => setMode(key)}
                  className={`rounded-full px-5 py-2.5 text-sm font-black uppercase tracking-wide transition-colors ${mode === key ? "bg-brand text-white shadow" : "text-slate-700 hover:text-brand"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {PLANS.map((p) => <PlanCard key={p.name} plan={p} mode={mode} />)}
          </div>
          <p className="mt-6 text-center text-sm font-semibold text-slate-600">
            You pick and own your domain. We buy it in your name and invoice it separately.
          </p>
        </div>
      </section>

      {/* Compare */}
      <section className="bg-slate-50 px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-black leading-tight sm:text-4xl">Why not a free profile?</h2>
          <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="grid grid-cols-[1fr_5.5rem_5.5rem] items-end gap-2 border-b border-slate-200 bg-slate-100 px-4 py-3 text-center text-xs font-black uppercase tracking-wide text-slate-700 sm:grid-cols-[1fr_9rem_9rem]">
              <span />
              <span>Free profile or agency page</span>
              <span className="text-brand">Get Found</span>
            </div>
            {COMPARE.map((row) => (
              <div key={row} className="grid grid-cols-[1fr_5.5rem_5.5rem] items-center gap-2 border-b border-slate-100 px-4 py-4 last:border-b-0 sm:grid-cols-[1fr_9rem_9rem]">
                <span className="text-base font-bold text-slate-900">{row}</span>
                <Check on={false} />
                <Check on />
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-sm text-slate-600">A free profile is fine for showing listings. This one is built to get sellers to call you.</p>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-black leading-tight sm:text-4xl">Quick questions</h2>
          <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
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
      <section className="bg-slate-900 px-4 py-16 text-center text-white sm:px-6">
        <FiClock className="mx-auto text-brand" size={32} aria-hidden="true" />
        <h2 className="mx-auto mt-4 max-w-xl text-3xl font-black leading-tight sm:text-4xl">See your site in 48 hours</h2>
        <p className="mx-auto mt-3 max-w-md text-lg text-slate-300">Send your name and area on WhatsApp. It is free to look.</p>
        <a href={PREVIEW_LINK} className="mt-8 inline-flex items-center gap-2 rounded-lg bg-brand px-8 py-4 text-base font-black uppercase tracking-wide text-white transition-opacity hover:opacity-90">
          <FiMessageCircle size={18} /> Get my free preview
        </a>
        <p className="mx-auto mt-8 max-w-md text-sm text-slate-400">
          Want new seller leads every month instead? That is our main service.{" "}
          <Link to="/" className="font-bold text-white underline underline-offset-2">See how it works</Link>
        </p>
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
