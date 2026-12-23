import { useState } from "react";
import { FiCheck, FiHome, FiMail, FiMapPin, FiMessageCircle, FiPhone, FiStar } from "react-icons/fi";
import { usePageMeta } from "../hooks/usePageMeta";
import { demoImage } from "../lib/demoImages";

/**
 * /get-found/demo: a full example of the agent website we build, for a
 * made-up agent. Shown inside the device frames on /get-found and opened on
 * its own from the "See a live demo" buttons. Follows the real template
 * order: top, numbers, about, reviews, how I sell, recent sales, areas,
 * contact, footer. Noindex, so a made-up agent never shows in search.
 */

const NAME = "Thandi Mokoena";
const AGENCY = "Bryanston Realty";
const PHONE = "082 555 0142";

const REVIEWS = [
  { text: "Thandi explained every step and sold our home in three weeks. We never felt rushed.", who: "Sipho M." },
  { text: "Honest about the price from day one. She kept us updated every few days.", who: "Karen D." },
  { text: "Our first home sale and she made it easy. Would use her again.", who: "Pieter V." },
];

const STEPS = [
  ["Free home evaluation", "I look at your home and the sales near you."],
  ["Price it right", "We agree a price buyers will take seriously."],
  ["Show it well", "Photos, a good listing and viewings that fit your day."],
  ["Handle the deal", "I keep you updated until the keys are handed over."],
];

const SALES = [
  { suburb: "Bryanston", month: "November 2026", img: "sale-1", tint: "from-sky-400 to-blue-600" },
  { suburb: "Sandton", month: "October 2026", img: "sale-2", tint: "from-emerald-400 to-teal-600" },
  { suburb: "Rivonia", month: "September 2026", img: "sale-3", tint: "from-amber-400 to-orange-600" },
];

const AREAS = [
  ["Bryanston", "Family homes and security estates"],
  ["Sandton", "Townhouses and apartments"],
  ["Rivonia", "Quiet streets close to schools"],
];

function Photo({ name, className, tint = "from-slate-700 to-slate-900", children }) {
  const src = demoImage(name);
  return src ? (
    <img src={src} alt="" className={`object-cover ${className}`} loading="lazy" />
  ) : (
    <div className={`bg-gradient-to-br ${tint} ${className} flex items-center justify-center`} aria-hidden="true">
      {children}
    </div>
  );
}

function Stars() {
  return (
    <span className="flex text-amber-400" aria-label="5 stars">
      {[0, 1, 2, 3, 4].map((i) => <FiStar key={i} size={16} fill="currentColor" />)}
    </span>
  );
}

const WA = "https://wa.me/27825550142";

export default function GetFoundDemo() {
  usePageMeta({
    title: "Example agent website | EstateKit",
    description: "An example of the website EstateKit builds for estate agents. Made-up agent.",
    path: "/get-found/demo",
    noindex: true,
  });
  const [sent, setSent] = useState(false);
  const heroPhoto = demoImage("hero");

  return (
    <div className="bg-white font-[Montserrat,sans-serif] text-slate-900 antialiased">
      {/* Bar */}
      <div className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <p className="text-base font-black tracking-tight sm:text-lg">{NAME}</p>
          <div className="flex items-center gap-2">
            <a href={`tel:${PHONE.replace(/\s/g, "")}`} className="hidden items-center gap-1.5 text-sm font-bold text-slate-700 sm:flex">
              <FiPhone size={15} /> {PHONE}
            </a>
            <a href={WA} className="rounded-full bg-[#25D366] px-4 py-2 text-xs font-black uppercase tracking-wide text-white sm:text-sm">WhatsApp me</a>
          </div>
        </div>
      </div>

      {/* Top */}
      <section className="relative isolate overflow-hidden bg-slate-900 text-white">
        {heroPhoto ? (
          <img src={heroPhoto} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60" />
        ) : (
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950">
            <svg className="absolute bottom-0 left-0 w-full text-white/5" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
              <path fill="currentColor" d="M0 200V120l60-20v-30h60v50l80-30v-40h70v60l90-40 20-40h60v70l100-30v-50h80v80l70-50h60v90l100-20V60h70v100l120-40v80z" />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-900/80 via-slate-900/30 to-slate-900/60" />
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 sm:px-6 md:grid-cols-[1.3fr_0.7fr] md:py-24">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest backdrop-blur">
              <FiMapPin size={13} /> Estate agent in Bryanston
            </p>
            <h1 className="mt-5 text-4xl font-black leading-[1.05] sm:text-6xl">{NAME}</h1>
            <p className="mt-4 max-w-md text-lg font-medium leading-snug text-slate-100 sm:text-xl">
              Sell your Bryanston home with an agent who lives here and picks up the phone.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#evaluation" className="rounded-lg bg-[#0086ff] px-7 py-4 text-center text-base font-black uppercase tracking-wide text-white shadow-lg">What is my home worth?</a>
              <a href={WA} className="flex items-center justify-center gap-2 rounded-lg border-2 border-white/60 px-7 py-4 text-base font-black uppercase tracking-wide text-white">
                <FiMessageCircle size={18} /> WhatsApp me
              </a>
            </div>
          </div>
          <div className="mx-auto hidden md:block">
            <Photo name="agent" className="h-72 w-72 rounded-full border-4 border-white/80 shadow-2xl" tint="from-slate-400 to-slate-600">
              <span className="text-7xl font-black text-white/90">TM</span>
            </Photo>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-y-6 px-4 py-8 text-center sm:px-6 md:grid-cols-4">
          {[["9", "years as an agent"], ["84", "homes sold"], ["4.9", "Google rating"], ["3", "areas I work in"]].map(([n, l]) => (
            <div key={l}>
              <p className="text-4xl font-black text-[#0086ff] sm:text-5xl">{n}</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section className="px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[0.8fr_1.2fr]">
          <Photo name="agent" className="mx-auto h-72 w-64 rounded-2xl shadow-xl md:h-96 md:w-full" tint="from-slate-300 to-slate-500">
            <span className="text-6xl font-black text-white/90">TM</span>
          </Photo>
          <div>
            <p className="text-sm font-black uppercase tracking-widest text-[#0086ff]">About me</p>
            <h2 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">Hi, I am Thandi</h2>
            <p className="mt-4 text-lg leading-[1.75] text-slate-700">
              I have sold homes in Bryanston for 9 years. I grew up two streets from the school
              and I know what buyers here look for. I tell you the truth about your price, and I
              stay in touch from the first visit to the day you hand over the keys.
            </p>
            <p className="mt-5 inline-flex items-center gap-3 rounded-lg bg-slate-100 px-4 py-3 text-base font-black text-slate-800">
              <FiHome className="text-[#0086ff]" /> {AGENCY}
            </p>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-slate-50 px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-black sm:text-4xl">What my clients say</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <figure key={r.who} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <Stars />
                <blockquote className="mt-4 text-base leading-relaxed text-slate-800">"{r.text}"</blockquote>
                <figcaption className="mt-4 text-sm font-bold text-slate-600">{r.who} · Google review</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* How I sell */}
      <section className="px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-black sm:text-4xl">How I sell your home</h2>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 md:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl border border-slate-200 p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0086ff] text-lg font-black text-white">{i + 1}</span>
                <p className="mt-4 text-lg font-black leading-snug">{t}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Recent sales */}
      <section className="bg-slate-50 px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-black sm:text-4xl">Recently sold</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {SALES.map((s) => (
              <div key={s.suburb} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                <div className="relative">
                  <Photo name={s.img} className="h-44 w-full" tint={s.tint}>
                    <FiHome size={44} className="text-white/70" />
                  </Photo>
                  <span className="absolute left-3 top-3 rounded bg-[#0086ff] px-2.5 py-1 text-xs font-black uppercase tracking-wide text-white">Sold</span>
                </div>
                <div className="p-4">
                  <p className="text-lg font-black">{s.suburb}</p>
                  <p className="text-sm font-semibold text-slate-600">{s.month}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Areas */}
      <section className="px-4 py-16 sm:px-6 md:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-black sm:text-4xl">Areas I work in</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {AREAS.map(([a, d]) => (
              <div key={a} className="rounded-2xl border border-slate-200 p-6">
                <FiMapPin className="text-[#0086ff]" size={24} />
                <p className="mt-3 text-xl font-black">{a}</p>
                <p className="mt-1 text-sm text-slate-700">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Evaluation + contact */}
      <section id="evaluation" className="scroll-mt-16 bg-slate-900 px-4 py-16 text-white sm:px-6 md:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-black leading-tight sm:text-4xl">What is my home worth?</h2>
            <p className="mt-3 text-lg text-slate-300">Tell me where it is. I will send you a free home evaluation on WhatsApp.</p>
            <ul className="mt-6 space-y-2 text-base font-semibold text-slate-200">
              <li className="flex items-center gap-2"><FiPhone /> {PHONE}</li>
              <li className="flex items-center gap-2"><FiMail /> thandi@bryanstonrealty.co.za</li>
            </ul>
          </div>
          {sent ? (
            <div className="rounded-2xl bg-white p-7 text-center text-slate-900">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600"><FiCheck size={24} /></span>
              <p className="mt-4 text-xl font-black">Sent to Thandi's WhatsApp</p>
              <p className="mt-1 text-sm text-slate-600">On a real site, the enquiry lands on the agent's phone. This is only a demo.</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => { e.preventDefault(); setSent(true); }}
              className="space-y-3 rounded-2xl bg-white p-6 text-slate-900"
            >
              <input required placeholder="Your home's address" className="w-full rounded-lg border border-slate-300 px-4 py-3.5 text-base" />
              <input required placeholder="Your name" className="w-full rounded-lg border border-slate-300 px-4 py-3.5 text-base" />
              <input required inputMode="tel" placeholder="Your WhatsApp number" className="w-full rounded-lg border border-slate-300 px-4 py-3.5 text-base" />
              <button type="submit" className="w-full rounded-lg bg-[#0086ff] px-6 py-4 text-base font-black uppercase tracking-wide text-white">Get my free evaluation</button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 px-4 pb-24 pt-8 text-center text-sm text-slate-400 sm:px-6 md:pb-8">
        <p className="font-bold text-slate-200">{NAME} · {AGENCY}</p>
        <p className="mt-1">Registered with the PPRA · Full Status Estate Agent</p>
        <p className="mt-3">Privacy policy · Website by EstateKit</p>
        <p className="mt-3 text-xs text-slate-500">Example site. Thandi Mokoena is a made-up agent.</p>
      </footer>

      {/* Phones: the evaluation button stays at the bottom */}
      <a href="#evaluation" className="fixed inset-x-3 bottom-3 z-40 rounded-xl bg-[#0086ff] py-4 text-center text-base font-black uppercase tracking-wide text-white shadow-2xl md:hidden">
        What is my home worth?
      </a>
    </div>
  );
}
