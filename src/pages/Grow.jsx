import { useCallback, useState } from "react";
import logo from "../../assets/secondary.svg";
import SocialProof from "../components/SocialProof";
import TestimonialProof from "../components/TestimonialProof";
import TestimonialsSection from "../components/TestimonialsSection";
import VslPreview from "../components/website/VslFrame";
import WebsiteModal from "../components/website/WebsiteModal";
import { usePageMeta, SITE_URL } from "../hooks/usePageMeta";

/**
 * /grow: the page for cold ad traffic to the website offer. One video, one
 * button (repeated), then the same testimonials and screenshots as /apply, and
 * no links out. Nobody books a call here: they land on /grow/thanks and the
 * team messages them. The full page is /website. Kept out of search so the two don't
 * compete. The testimonials are about our seller ads, so the page says so.
 *
 * Shadows use drop-shadow: index.css turns box-shadow off site-wide.
 */
function StartButton({ onClick, className = "" }) {
  return (
    <button type="button" onClick={onClick} className={`w-full rounded-xl bg-brand px-6 py-6 text-xl font-extrabold text-white drop-shadow-[0_0_16px_rgba(0,134,255,0.55)] transition-colors hover:bg-blue-700 sm:w-auto sm:px-12 sm:text-[26px] ${className}`}>
      Click to See How It Works
    </button>
  );
}

export default function Grow() {
  usePageMeta({
    title: "Get More Sellers With Your Own Website | EstateKit",
    description: "Websites for South African estate agents. Live in 7 days, from R299 a month.",
    path: "/grow",
    image: `${SITE_URL}/og-website.jpg`,
    noindex: true,
  });
  const [open, setOpen] = useState(false);
  const start = () => setOpen(true);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className="min-h-screen bg-white font-[Montserrat,sans-serif] text-slate-900 antialiased">
      <main className="px-4 pt-7 text-center sm:px-6 sm:pt-10">
        <img src={logo} alt="EstateKit" className="mx-auto w-36 sm:w-40" />
        <h1 className="-mx-2 mt-5 max-w-[1140px] sm:mx-auto text-[27px] font-bold leading-[1.25] tracking-tight text-brand [text-wrap:balance] md:text-[34px] xl:text-[43px]">
          Get a Website That Turns Visitors Into Appointments and Past Clients Into Referrals for Just
          <span className="mt-2 block whitespace-nowrap text-[22px] font-extrabold italic text-black sm:text-[1em]">R599/mo, Live in 7 Days👇</span>
        </h1>

        <div className="mx-auto mt-7 max-w-3xl"><VslPreview onClick={start} /></div>
        <p className="mx-auto mt-7 max-w-4xl text-lg font-extrabold leading-snug [text-wrap:balance] sm:text-xl">
          <span className="underline underline-offset-4">Step 1:</span> Watch this quick video to see how we help estate agents grow
        </p>
        <StartButton onClick={start} className="mt-5" />

        <section className="mx-auto mt-14 max-w-4xl pb-8">
          <SocialProof />
          <h2 className="mx-auto max-w-2xl text-2xl font-black uppercase leading-tight sm:text-3xl md:text-4xl">What our clients say about working with us</h2>
          <p className="mt-5 text-lg font-medium">Real agents, talking about the seller ads we run for them.</p>
        </section>
      </main>

      <TestimonialsSection midway={<div className="mb-12 text-center"><StartButton onClick={start} /></div>} />
      <div className="px-4 text-center sm:px-6"><StartButton onClick={start} /></div>
      <TestimonialProof />
      <div className="px-4 text-center sm:px-6"><StartButton onClick={start} /></div>
      <footer className="px-6 pb-12 pt-16 text-center text-sm text-slate-500 sm:pt-20">© Copyright EstateKit 2026 | All Rights Reserved</footer>

      <WebsiteModal weContact open={open} onClose={close} />
    </div>
  );
}
