import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCheck, FiChevronDown, FiHelpCircle, FiMinus, FiSearch, FiStar, FiTag, FiUsers, FiZap } from "react-icons/fi";
import logo from "../../assets/secondary.svg";
import heroBg from "../../assets/hero-bg.webp";
import HomeFooter from "../components/home/HomeFooter";
import SectionTag from "../components/home/SectionTag";
import RatingStars from "../components/home/Stars";
import SocialProof from "../components/SocialProof";
import Device from "../components/website/Device";
import WebsiteModal from "../components/website/WebsiteModal";
import TestimonialVideo from "../components/TestimonialVideo";
import { VIDEO_TESTIMONIALS, WRITTEN_REVIEWS } from "../config/proof";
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

const STEPS = [
  ["Tell us about you", "Answer a few questions and pick a time for a call. We talk about your areas and your reviews."],
  ["See your website in 48 hours", "We send you a link. Open it on your phone and tell us what to change. You have not paid yet."],
  ["Go live in 7 days", "Pay, fill in one short form, and your website is live within 7 days."],
];

const FAQ = [
  { q: "How fast will my website be ready?", a: "You see it within 48 hours. It goes live within 7 days of your payment and your finished form. If you take the Google plan, Google can take up to 5 more business days to check your profile." },
  { q: "When do I pay?", a: "After you have seen your website and you like it. There is no setup fee." },
  { q: "Who owns the domain?", a: "You do. You pick it, we buy it in your name, and we invoice you for it separately." },
  { q: "What happens if I cancel?", a: "You keep your domain, photos, words and Google profile. We own the design and hosting, so the website comes down." },
  { q: "Will this get me leads?", a: "It helps people who look you up trust you enough to call. We do not promise a number of leads or first place on Google. If you want new sellers every month, that is our main service." },
  { q: "What if I have no reviews yet?", a: "We start there. You get a review link and messages to send. You ask every past client, not only happy ones, and give nothing in return. We never write, buy or filter reviews." },
  { q: "What is not included?", a: "Ads, property listing feeds, and writing or buying reviews." },
  { q: "Can my whole team get websites?", a: "Yes. Tell us how many agents you have on the call and we will give you a team price." },
];

/* ── Google results page, drawn to match the real thing ──────────────── */

const G_FONT = { fontFamily: "Arimo, Arial, Helvetica, sans-serif" };

function GoogleWordmark({ size = 30 }) {
  return <img src={pageImage("google-logo")} alt="Google" className="flex-shrink-0" style={{ height: size }} />;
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

/** The strip at the top of a real screen: menu bar on a Mac, clock on a phone. */
function ScreenBar({ phone, dark = false }) {
  return phone ? (
    <div className={`flex items-center justify-between px-8 pb-3 pt-4 text-sm font-semibold ${dark ? "bg-[#008069] text-white" : "text-black"}`}>
      <span>9:41</span><span className="h-2.5 w-5 rounded-[3px] bg-current" />
    </div>
  ) : (
    <div className="flex h-7 items-center gap-4 bg-[#e9ecf2] px-4 text-xs text-black"><b>Safari</b><span>File</span><span>Edit</span><span>View</span><span className="ml-auto">Tue 9:41</span></div>
  );
}

function GoogleSerp({ phone = false }) {
  return (
    <div className="h-full overflow-hidden bg-white text-left" style={G_FONT}>
      <ScreenBar phone={phone} />
      {/* browser bar */}
      <div className="hidden items-center gap-2 border-b border-[#dadce0] bg-[#f1f3f4] px-3 py-2 md:flex">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 flex-1 truncate rounded-full bg-white px-4 py-1 text-xs text-[#202124]">google.com/search?q=johan+jansen+estate+agent</span>
      </div>
      {/* search row */}
      <div className="flex items-center gap-4 px-4 pb-0 pt-5 sm:gap-8 sm:px-7">
        <GoogleWordmark size={30} />
        <div className="flex h-11 min-w-0 flex-1 items-center rounded-full border border-[#dfe1e5] px-4 shadow-[0_1px_6px_rgba(32,33,36,.18)]">
          <span className="min-w-0 flex-1 truncate text-base text-[#202124]">johan jansen estate agent</span>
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
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f1f3f4] text-xs font-bold text-[#5f6368]">J</span>
              <div className="min-w-0 leading-tight">
                <p className="text-sm text-[#202124]">Johan Jansen</p>
                <p className="truncate text-xs text-[#4d5156]">https://www.jansenandco.co.za</p>
              </div>
            </div>
            <p className="mt-2 text-xl leading-snug text-[#1a0dab]">Johan Jansen | Estate Agent in Pretoria East</p>
            <p className="mt-1 text-sm leading-[1.58] text-[#4d5156]">
              Sell your home with a local agent. 21 years of selling family homes in Faerie Glen, Garsfontein and Silver Lakes. Get a free home evaluation on WhatsApp.
            </p>
            <div className="mt-4 grid max-w-lg grid-cols-2 gap-x-8 gap-y-3 border-l border-[#ebebeb] pl-4 text-base text-[#1a0dab]">
              {["Home evaluation", "Reviews", "Recent sales", "About Johan"].map((t) => <span key={t}>{t}</span>)}
            </div>
          </div>
          <div className="mt-7">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f1f3f4] text-xs font-bold text-[#5f6368]">f</span>
              <div className="leading-tight">
                <p className="text-sm text-[#202124]">Facebook · Jansen &amp; Co</p>
                <p className="text-xs text-[#4d5156]">www.facebook.com › jansenandco</p>
              </div>
            </div>
            <p className="mt-2 text-xl leading-snug text-[#1a0dab]">Jansen &amp; Co | Pretoria East</p>
          </div>
        </div>
        {/* business profile */}
        <div className="overflow-hidden rounded-xl border border-[#dadce0]">
          <div className="grid h-36 grid-cols-[1.6fr_1fr] gap-0.5">
            <img src={pageImage("home-brick")} alt="" className="h-full w-full object-cover" loading="lazy" />
            <img src={pageImage("agent-johan")} alt="" className="h-full w-full object-cover" loading="lazy" />
          </div>
          <div className="p-4">
          <p className="text-[22px] leading-tight text-[#202124]">Johan Jansen</p>
          <p className="mt-1 text-sm text-[#70757a]">Real estate agent in Pretoria</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-[#202124]">4.9 <Stars /> <span className="text-[#1a0dab]">61 Google reviews</span></p>
          <div className="mt-4 flex gap-2 text-xs font-medium text-[#1a73e8]">
            {["Website", "Call", "Directions"].map((b) => <span key={b} className="rounded-full border border-[#dadce0] px-3.5 py-1.5">{b}</span>)}
          </div>
          <p className="mt-4 text-sm text-[#202124]"><span className="font-bold">Address: </span>Jansen &amp; Co, Faerie Glen, Pretoria</p>
          <p className="mt-1.5 text-sm text-[#202124]"><span className="font-bold">Phone: </span>082 555 0142</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Building blocks ─────────────────────────────────────────────────── */

function StartButton({ onClick, className = "" }) {
  return (
    <button type="button" onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-7 py-4 text-base font-bold text-white transition-colors hover:bg-blue-700 ${className}`}>
      Get My Website <FiArrowRight size={20} aria-hidden="true" />
    </button>
  );
}

/* A paused sales video that opens the questions when clicked. There is no
   recording yet: when there is, swap the picture and play it in the pop-up. */
function VideoCard({ onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label="See how it works" className="group relative block aspect-video w-full overflow-hidden rounded-xl bg-slate-900 shadow-2xl ring-1 ring-black/10">
      <img src={pageImage("site-classic-laptop")} alt="" className="h-full w-full scale-105 object-cover object-top blur-[3px]" />
      <span className="absolute inset-0 bg-black/30" />
      <img src={TEAM[0].photo} alt="" className="absolute bottom-[5%] left-[3%] aspect-square w-[21%] rounded-full border-4 border-white bg-white object-cover shadow-xl" />
      <span className="absolute left-1/2 top-1/2 flex h-14 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border-[3px] border-white bg-[#ff0000] shadow-xl transition-transform group-hover:scale-110 sm:h-16 sm:w-24">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4.500v15l13-7.500z" /></svg>
      </span>
    </button>
  );
}

function Heading({ icon, tag, children, sub }) {
  return (
    <div className="mb-12 text-center">
      <div className="flex justify-center"><SectionTag icon={icon}>{tag}</SectionTag></div>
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

/* A WhatsApp chat: the agent asks a past client for a review. */
function ReviewChat() {
  const bubble = "relative max-w-[85%] rounded-lg px-3 py-2 text-[15px] leading-snug text-[#111b21] shadow-sm";
  return (
    <Device type="iphone" className="mx-auto w-[300px] drop-shadow-2xl">
      <div className="flex h-full flex-col text-left" style={{ fontFamily: "Arimo, Arial, sans-serif" }}>
      <ScreenBar phone dark />
      <div className="flex items-center gap-3 bg-[#008069] px-4 py-3 text-white">
        <img src={pageImage("agent-zanele")} alt="" className="h-10 w-10 rounded-full object-cover" loading="lazy" />
        <div className="leading-tight"><p className="font-bold">Zanele Mbatha</p><p className="text-xs text-white/80">online</p></div>
      </div>
      <div className="flex-1 space-y-2.5 bg-[#efeae2] px-3 py-5">
        <div className={`${bubble} bg-white`}>Hi Karen, I hope the new house feels like home already. Would you leave me a short Google review? It helps other sellers find me.<span className="mt-1 block text-[#027eb5]">g.page/r/mbatha-realty/review</span><span className="block text-right text-[11px] text-[#667781]">09:14</span></div>
        <div className={`${bubble} ml-auto bg-[#d9fdd3]`}>Of course! Just did it now.<span className="block text-right text-[11px] text-[#667781]">09:31</span></div>
        <div className={`${bubble} ml-auto bg-[#d9fdd3]`}>My sister wants to sell in Ruimsig too. Can I give her your number?<span className="block text-right text-[11px] text-[#667781]">09:32</span></div>
      </div>
      <div className="bg-[#efeae2] px-3 pb-8"><p className="rounded-full bg-white px-4 py-2.5 text-[15px] text-[#667781] shadow-sm">Message</p></div>
      </div>
    </Device>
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
    <div className="mt-12 overflow-hidden rounded-2xl border-2 border-slate-200">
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
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">For South African estate agents</p>
          <h1 className="mx-auto mt-4 max-w-4xl text-[1.9rem] font-black leading-[1.12] text-slate-900 [text-wrap:balance] sm:text-4xl lg:text-5xl">
            Get a website that turns visitors into <span className="text-brand">appointments</span> and past clients into <span className="text-brand">referrals</span>, for just R599 a month
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg font-medium leading-relaxed text-slate-700 [text-wrap:balance]">
            We build it for you in 7 days, with no setup fee, and we get you found on Google too.
          </p>
          <div className="mx-auto mt-7 max-w-2xl"><VideoCard onClick={startGoogle} /></div>
          <StartButton onClick={startGoogle} className="mt-7 w-full sm:w-auto sm:px-12 sm:py-5 sm:text-lg" />
          <p className="mt-3 text-sm text-slate-600">R599 a month on a 12-month contract, or R899 month to month. Domain extra.</p>
        </div>
      </section>

      {/* The devices sit half on the hero, half on the white below it */}
      <div className="px-4 pt-12 sm:px-6" style={{ background: "linear-gradient(#e6f0ff 55%, #fff 55%)" }}>
        <div className="relative mx-auto aspect-[100/70] max-w-4xl sm:aspect-[100/54]">
          <Device eager type="monitor" src={pageImage("site-prestige-monitor")} alt="Sample estate agent website on a monitor" className="absolute left-0 top-0 w-[88%] sm:left-[17%] sm:w-[66%]" />
          <Device eager type="macbook" src={pageImage("site-coast-laptop")} alt="Sample estate agent website on a laptop" className="absolute bottom-0 left-0 hidden w-[46%] drop-shadow-2xl sm:block" />
          <Device eager type="iphone" src={pageImage("site-warm-phone")} alt="Sample estate agent website on a phone" className="absolute bottom-0 right-0 w-[27%] drop-shadow-2xl sm:right-[5%] sm:w-[17%]" />
        </div>
      </div>

      {/* Same logo strip as /apply */}
      <section className="bg-white pt-12 text-center">
        <p className="mb-6 px-6 text-sm font-bold text-slate-600">Trusted by agents from leading brokerages</p>
        <SocialProof />
      </section>

      {/* What it does */}
      <section className="bg-slate-50 py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2 lg:gap-20">
          <div>
            <SectionTag icon={FiZap}>Get appointments</SectionTag>
            <h2 className="text-4xl font-black leading-tight [text-wrap:balance] sm:text-5xl">Turn visitors into <span className="text-brand">appointments</span></h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-700">A seller opens your website, sees your face and your reviews, and asks what their home is worth. You get the message on WhatsApp.</p>
            <Ticks items={["Home evaluation form on your website", "WhatsApp and call buttons", "Made for phones first"]} />
          </div>
          <div className="relative mx-auto w-full max-w-md pb-10">
            <Device type="iphone" src={pageImage("site-classic-phone")} alt="Agent website on a phone with a home evaluation button" className="mx-auto w-[270px] drop-shadow-2xl" />
            <div className="absolute bottom-0 left-0 right-0 mx-auto w-full max-w-[21rem] rounded-2xl bg-white p-4 text-left shadow-2xl ring-1 ring-black/5">
              <p className="flex justify-between text-xs font-semibold text-slate-500"><span>WhatsApp</span><span>now</span></p>
              <p className="mt-1 text-base font-bold">New home evaluation request</p>
              <p className="text-sm leading-relaxed text-slate-700">Pieter wants to know what their 3 bedroom home in Faerie Glen is worth.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Heading icon={FiSearch} tag="Get found" sub="Sellers look you up before they call. We set up your website and your Google profile so they find you, not an old listing.">
            Get found on <span className="text-brand">Google</span>
          </Heading>
          <Device type="macbook" className="mx-auto hidden w-full max-w-5xl md:block"><GoogleSerp /></Device>
          <Device type="iphone" className="mx-auto w-[300px] md:hidden"><GoogleSerp phone /></Device>
          <p className="mt-4 text-center text-sm text-slate-500">Example search. The agents and websites on this page are samples. The Google profile is part of the Website + Google plan.</p>
        </div>
      </section>

      <section className="bg-slate-50 py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2 lg:gap-20">
          <div className="md:order-2">
            <SectionTag icon={FiStar}>Get reviews</SectionTag>
            <h2 className="text-4xl font-black leading-tight [text-wrap:balance] sm:text-5xl">Turn past clients into <span className="text-brand">reviews and referrals</span></h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-700">Your past clients already like you. We give you the link and the words, so asking takes one minute.</p>
            <Ticks items={["Your own Google review link", "Messages ready to send on WhatsApp", "Reviews shown on your website"]} />
          </div>
          <ReviewChat />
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
          <div className="grid gap-6 md:grid-cols-3">
            {WRITTEN_REVIEWS.slice(0, 3).map((r) => (
              <figure key={r.name} className="rounded-2xl border-2 border-slate-200 p-7">
                <RatingStars size={16} />
                <blockquote className="mt-4 text-base leading-relaxed text-slate-700">{r.quote}</blockquote>
                <figcaption className="mt-5 font-bold">{r.name}<span className="block text-sm font-medium text-slate-500">{r.role}</span></figcaption>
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
      <section id="pricing" className="scroll-mt-16 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-5xl px-6">
          <Heading icon={FiTag} tag="Pricing">One price a month. <span className="text-brand">All done for you.</span></Heading>
          <div className="flex justify-center">
            <div role="group" aria-label="Contract length" className="inline-flex rounded-full bg-slate-100 p-1.5">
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
      <section className="bg-slate-50 py-20 sm:py-24">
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
      <section id="questions" className="scroll-mt-16 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-6">
          <Heading icon={FiHelpCircle} tag="FAQ">Your <span className="text-brand">questions</span></Heading>
          {FAQ.map((f) => (
            <details key={f.q} className="group mb-3 rounded-xl border-2 border-slate-200 px-6 py-5 open:border-brand open:bg-blue-50">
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
          <p className="mx-auto mt-5 max-w-xl text-lg">Answer a few quick questions and pick a time for your call.</p>
          <StartButton onClick={startGoogle} className="mt-8" />
        </div>
      </section>

      <HomeFooter />
      <WebsiteModal open={applying} plan={plan} onClose={closeModal} />
    </div>
  );
}
