import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCheck, FiChevronDown, FiHelpCircle, FiMinus, FiTag, FiUsers } from "react-icons/fi";
import logo from "../../assets/secondary.svg";
import heroBg from "../../assets/hero-bg.webp";
import HomeFooter from "../components/home/HomeFooter";
import SectionTag from "../components/home/SectionTag";
import SocialProof from "../components/SocialProof";
import Device from "../components/website/Device";
import { GoogleGrowth, GoogleSearch } from "../components/website/GoogleMockups";
import PhoneAlerts from "../components/website/PhoneAlerts";
import VslPreview from "../components/website/VslFrame";
import WebsiteModal from "../components/website/WebsiteModal";
import TestimonialVideo from "../components/TestimonialVideo";
import { VIDEO_TESTIMONIALS } from "../config/proof";
import { TEAM } from "../config/team";
import { usePageMeta, SITE_URL } from "../hooks/usePageMeta";
import { useJsonLd } from "../hooks/useJsonLd";
import { pageImage } from "../lib/pageImages";

/**
 * /get-found: the done-for-you agent website offer. Copy stays plain (3rd to
 * 5th grade) and follows the offer rules: "home evaluation" not "valuation",
 * no promise of leads or Google rank. Every button opens WebsiteModal, which
 * qualifies the agent and never counts as a Lead on the main pixel.
 *
 * The agent sites shown are samples, built by scripts/website-designs.
 */

const TITLE = "Estate Agent Websites Built in 7 Days | EstateKit";
const DESCRIPTION =
  "We build your estate agent website in 7 days and get you found on Google. Made to turn visitors into appointments, and past clients into reviews and referrals. From R299 a month.";

const PLANS = [
  {
    name: "Website",
    contract: "R299",
    monthly: "R599",
    highlights: ["Your own one-page website", "Home evaluation form to your WhatsApp", "Hosting and security", "Help turning past clients into reviews"],
    full: [
      ["One-page website: photo, story, areas, reviews, recent sales", true],
      ["Home evaluation form, enquiries to your WhatsApp", true],
      ["WhatsApp and call buttons", true],
      ["Hosting and security", true],
      ["Help turning past clients into reviews", true],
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
      ["Help turning past clients into reviews", true],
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
  ["Tell us about you", "Answer 4 quick questions, watch a short video and pick a time for a call."],
  ["See your website in 48 hours", "We send you a link. Open it on your phone and tell us what to change. You have not paid yet."],
  ["Go live in 7 days", "Pay, fill in one short form, and your website is live within 7 days."],
];

const FAQ = [
  { q: "How fast will my website be ready?", a: "You see it within 48 hours. It goes live within 7 days of your payment and your finished form. If you take the Google plan, Google can take up to 5 more business days to check your profile." },
  { q: "When do I pay?", a: "After you have seen your website and you like it. There is no setup fee." },
  { q: "Who owns the domain?", a: "You do. You pick it, we buy it in your name, and we invoice you for it separately." },
  { q: "What happens if I cancel?", a: "You keep your domain, photos, words and Google profile. We own the design and hosting, so the website comes down." },
  { q: "Will this get me leads?", a: "It helps people who look you up trust you enough to call. We do not promise a number of leads or first place on Google. If you want new sellers every month, that is our main service." },
  { q: "What if I have no reviews yet?", a: "We start there and help you get your first ones from past clients. They are always real. We never write, buy or filter reviews." },
  { q: "What is not included?", a: "Ads, property listing feeds, and writing or buying reviews." },
  { q: "Can my whole team get websites?", a: "Yes. Tell us how many agents you have on the call and we will give you a team price." },
];

/* ── Building blocks ─────────────────────────────────────────────────── */

function StartButton({ onClick, className = "" }) {
  return (
    <button type="button" onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-8 py-5 text-lg font-black text-white shadow-[0_10px_30px_rgba(0,134,255,.4)] transition-colors hover:bg-blue-700 sm:px-12 sm:text-xl ${className}`}>
      Click to See How It Works <FiArrowRight size={22} aria-hidden="true" />
    </button>
  );
}

function Heading({ icon, tag, children, sub }) {
  return (
    <div className="mb-12 text-center">
      {tag ? <div className="flex justify-center"><SectionTag icon={icon}>{tag}</SectionTag></div> : null}
      <h2 className="mx-auto max-w-3xl text-4xl font-black leading-tight [text-wrap:balance] text-slate-900 sm:text-5xl">{children}</h2>
      {sub ? <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-slate-600">{sub}</p> : null}
    </div>
  );
}

function PageNav({ onStart }) {
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const fn = () => setPastHero(window.scrollY > 600);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav className="sticky top-0 z-[100] border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link to="/" aria-label="EstateKit home"><img src={logo} className="w-32" alt="EstateKit" /></Link>
        <div className="flex items-center gap-9">
          {[["How it works", "#how"], ["Pricing", "#pricing"], ["Questions", "#questions"]].map(([label, href]) => (
            <a key={href} href={href} className="hidden text-sm font-semibold text-black transition-colors hover:text-brand md:block">{label}</a>
          ))}
          {pastHero ? <button type="button" onClick={onStart} className="rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700">Get My Website</button> : null}
        </div>
      </div>
    </nav>
  );
}

function Ticks({ items }) {
  return (
    <ul className="mt-6 space-y-3">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-3 text-base font-medium text-slate-800">
          <FiCheck className="mt-1 flex-shrink-0 text-brand" size={18} aria-hidden="true" />{t}
        </li>
      ))}
    </ul>
  );
}

/* ── Pricing ─────────────────────────────────────────────────────────── */

function PlanCard({ plan, mode, onStart }) {
  const price = mode === "contract" ? plan.contract : plan.monthly;
  return (
    <div className={`relative flex flex-col rounded-2xl border-2 bg-white p-8 ${plan.featured ? "border-brand shadow-xl shadow-blue-100" : "border-slate-200"}`}>
      <h3 className="text-2xl font-black text-slate-900">{plan.name}</h3>
      <p className="mt-4 text-slate-900"><span className="text-6xl font-black">{price}</span><span className="text-lg font-semibold text-slate-600"> a month</span></p>
      <p className="mt-2 text-sm font-semibold text-slate-600">{mode === "contract" ? "12-month contract" : "Month to month"} · No setup fee · Domain extra</p>
      <Ticks items={plan.highlights} />
      <div className="mt-auto pt-8">
        <button
          type="button"
          onClick={onStart}
          className={`block w-full rounded-lg px-6 py-4 text-center text-base font-bold transition-colors ${plan.featured ? "bg-brand text-white hover:bg-blue-700" : "border-2 border-slate-200 text-slate-900 hover:border-brand hover:text-brand"}`}
        >
          Choose {plan.name}
        </button>
      </div>
    </div>
  );
}

function CompareTable() {
  const cell = (v) => (v === true ? <FiCheck className="mx-auto text-brand" size={20} aria-label="Included" /> : v === false ? <FiMinus className="mx-auto text-slate-300" size={20} aria-label="Not included" /> : v);
  return (
    <div className="mt-12 overflow-hidden rounded-2xl border-2 border-slate-200 bg-white">
      <table className="w-full text-left text-sm sm:text-base">
        <thead className="bg-slate-50 text-slate-900">
          <tr><th className="px-4 py-4 font-black sm:px-6">What you get</th><th className="w-24 px-2 py-4 text-center font-black sm:w-44">Website</th><th className="w-24 px-2 py-4 text-center font-black text-brand sm:w-44">Website + Google</th></tr>
        </thead>
        <tbody>
          {PLANS[0].full.map(([label, v], i) => (
            <tr key={label} className="border-t border-slate-200 font-medium text-slate-800">
              <td className="px-4 py-3.5 sm:px-6">{label}</td><td className="px-2 text-center">{cell(v)}</td><td className="px-2 text-center">{cell(PLANS[1].full[i][1])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */

export default function GetFound() {
  usePageMeta({ title: TITLE, description: DESCRIPTION, path: "/get-found" });
  const [mode, setMode] = useState("contract");
  const [plan, setPlan] = useState("google");
  const [applying, setApplying] = useState(false);
  const start = (id) => {
    setPlan(id);
    setApplying(true);
  };
  const startGoogle = () => start("google");
  const closeModal = useCallback(() => setApplying(false), []);
  const heroStyle = { backgroundImage: `url('${heroBg}')`, backgroundSize: "cover", backgroundPosition: "center" };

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
      <PageNav onStart={startGoogle} />

      {/* Hero: who it is for, the result and the price, one button, then the websites */}
      <section className="bg-[#e6f0ff] pt-9 sm:pt-12">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand sm:text-sm sm:tracking-[0.16em]">For South African estate agents</p>
          <h1 className="mx-auto mt-4 max-w-4xl text-[1.55rem] font-black leading-[1.2] text-slate-900 [text-wrap:balance] sm:text-3xl lg:text-4xl lg:leading-[1.18]">
            Get a website that turns visitors into <span className="text-brand">appointments</span> and past clients into <span className="text-brand">referrals</span>, live in 7 days for just R599 a month
          </h1>
          <div className="mx-auto mt-8 max-w-2xl"><VslPreview onClick={startGoogle} /></div>
          <StartButton onClick={startGoogle} className="mt-9 w-full sm:w-auto" />
        </div>
      </section>

      {/* The devices sit half on the hero, half on the white below it */}
      <div className="px-4 pt-14 sm:px-6" style={{ background: "linear-gradient(#e6f0ff 55%, #fff 55%)" }}>
        <div className="relative mx-auto aspect-[100/74] max-w-6xl sm:aspect-[100/48]">
          <Device eager type="monitor" src={pageImage("site-prestige-monitor")} alt="Sample estate agent website on a monitor" className="absolute left-[21%] top-0 hidden w-[58%] sm:block" />
          <Device eager type="macbook" src={pageImage("site-coast-laptop")} alt="Sample estate agent website on a laptop" className="absolute left-0 top-0 w-full drop-shadow-2xl sm:bottom-0 sm:top-auto sm:w-[35%]" />
          <Device eager type="iphone" src={pageImage("site-warm-phone")} alt="Sample estate agent website on a phone" className="absolute bottom-0 right-0 w-[31%] drop-shadow-2xl sm:right-[4%] sm:w-[18.5%]" />
        </div>
      </div>

      {/* Same logo strip as /apply */}
      <section className="bg-white pb-4 pt-12 text-center">
        <p className="mb-6 px-6 text-sm font-bold text-slate-600">Trusted by agents from leading brokerages</p>
        <SocialProof />
      </section>

      {/* What it does */}
      <section className="border-y border-blue-200 bg-[#e6f0ff] pt-20 sm:pt-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2 lg:gap-20">
          <div className="md:pb-24">
            <h2 className="text-4xl font-black leading-tight [text-wrap:balance] sm:text-5xl">Turn visitors into <span className="text-brand">appointments</span></h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-700">A seller opens your website, sees your face and your reviews, and asks what their home is worth. You get the message on WhatsApp.</p>
            <Ticks items={["Home evaluation form on your website", "WhatsApp and call buttons", "Made for phones first"]} />
          </div>
          <PhoneAlerts />
        </div>
      </section>

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Heading sub="Sellers look you up before they call. We set up your website and your Google profile so they find you, not an old listing.">
            Get found on <img src={pageImage("google-logo")} alt="Google" className="ml-1 inline-block h-[1em] w-auto align-[-0.24em]" />
          </Heading>
          <GoogleSearch />
          <p className="mt-6 text-center text-sm text-slate-600">Example search. The agents and websites on this page are samples. The Google profile is part of the Website + Google plan.</p>
        </div>
      </section>

      <section className="border-y border-blue-200 bg-[#e6f0ff] py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2 lg:gap-20">
          <div className="md:order-2">
            <h2 className="text-4xl font-black leading-tight [text-wrap:balance] sm:text-5xl">Turn past clients into <span className="text-brand">reviews and referrals</span></h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-700">Your past clients already like you. Now everyone who searches for an agent in your area can see it.</p>
            <Ticks items={["More reviews on your Google profile", "A stronger spot when sellers search near you", "More people sent to you by past clients"]} />
          </div>
          <div>
            <GoogleGrowth />
            <p className="mt-6 text-center text-sm text-slate-600">Example profile. Results are different for every agent.</p>
          </div>
        </div>
      </section>

      {/* Proof */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Heading icon={FiUsers} tag="Who we work with" sub="Real agents, talking about the seller ads we run for them.">
            Agents who <span className="text-brand">work with us</span>
          </Heading>
          <div className="grid gap-x-8 md:grid-cols-2">
            {VIDEO_TESTIMONIALS.map((t) => <TestimonialVideo key={t.mediaId} type="wistia" mediaId={t.mediaId} name={t.name} result={t.headline} />)}
          </div>
          {/* Real messages from clients, cropped but not edited. */}
          <div className="mx-auto grid max-w-3xl gap-8 sm:grid-cols-2">
            {[
              ["chat-juani", "Juani M.", "Sold in 4 days. Kieran asks where the listing came from. The answer: EstateKit."],
              ["chat-sakhile", "Sakhile K.", "Another listing from your book. Thank you so much, keep them coming."],
            ].map(([src, who, alt]) => (
              <figure key={src}>
                <img src={pageImage(src)} alt={`WhatsApp from ${who}: ${alt}`} width="689" height="812" loading="lazy" className="w-full rounded-2xl shadow-xl ring-1 ring-black/10" />
                <figcaption className="mt-4 text-center text-lg font-bold">{who}<span className="block text-base font-medium text-slate-600">Sent to us on WhatsApp</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-16 bg-slate-950 py-20 text-white sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-4xl font-black leading-tight [text-wrap:balance] sm:text-5xl">Live in <span className="text-brand">three steps</span></h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-lg font-black">{i + 1}</span>
                <p className="mt-6 text-2xl font-black leading-tight">{t}</p>
                <p className="mt-3 text-base leading-relaxed text-slate-300">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-16 bg-[#e6f0ff] py-20 sm:py-24">
        <div className="mx-auto max-w-5xl px-6">
          <Heading icon={FiTag} tag="Pricing">One price a month. <span className="text-brand">All done for you.</span></Heading>
          <div className="flex justify-center">
            <div role="group" aria-label="Contract length" className="inline-flex rounded-full bg-white p-1.5 shadow-sm ring-1 ring-blue-200">
              {[["contract", "12 months"], ["monthly", "Month to month"]].map(([key, label]) => (
                <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)} className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${mode === key ? "bg-brand text-white" : "text-slate-700 hover:text-brand"}`}>{label}</button>
              ))}
            </div>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {PLANS.map((p) => <PlanCard key={p.name} plan={p} mode={mode} onStart={() => start(p.featured ? "google" : "website")} />)}
          </div>
          <CompareTable />
          <p className="mt-6 text-center text-base text-slate-600">You pick and own your domain. We buy it in your name and invoice it separately.</p>
        </div>
      </section>

      {/* Team */}
      <section className="border-y border-blue-200 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Heading icon={FiUsers} tag="Our team">The people behind <span className="text-brand">your website</span></Heading>
          <div className="mx-auto grid max-w-3xl grid-cols-2 gap-8 sm:grid-cols-4">
            {TEAM.map((m) => (
              <div key={m.name} className="text-center">
                <img src={m.photo} alt={`${m.name}, ${m.role} at EstateKit`} width="112" height="112" loading="lazy" className="mx-auto mb-3 h-28 w-28 rounded-full border-2 border-slate-200 bg-white object-cover" />
                <p className="font-bold leading-tight">{m.name}</p><p className="mt-1 text-sm font-medium text-slate-500">{m.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="questions" className="scroll-mt-16 bg-[#e6f0ff] py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-6">
          <Heading icon={FiHelpCircle} tag="FAQ">Your <span className="text-brand">questions</span></Heading>
          {FAQ.map((f) => (
            <details key={f.q} className="group mb-3 rounded-xl border-2 border-slate-200 bg-white px-6 py-5 open:border-brand">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                {f.q}<FiChevronDown size={20} className="flex-shrink-0 text-slate-400 transition-transform group-open:rotate-180 group-open:text-brand" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-base leading-[1.7] text-slate-700">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative py-20 text-center text-white sm:py-28" style={heroStyle}>
        <div className="pointer-events-none absolute inset-0 bg-black/75" />
        <div className="relative z-10 mx-auto max-w-3xl px-6">
          <h2 className="text-4xl font-black leading-tight [text-wrap:balance] sm:text-6xl">Your website, live in <span className="text-brand">7 days</span></h2>
          <p className="mx-auto mt-5 max-w-xl text-lg">Answer 4 quick questions to see how it works.</p>
          <StartButton onClick={startGoogle} className="mt-8" />
        </div>
      </section>

      <HomeFooter />
      <WebsiteModal open={applying} plan={plan} onClose={closeModal} />
    </div>
  );
}
