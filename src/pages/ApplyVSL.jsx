import { useLocation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import SocialProof from "../components/SocialProof";
import TestimonialsSection from "../components/TestimonialsSection";
import TestimonialProof from "../components/TestimonialProof";
import TeamStrip from "../components/TeamStrip";
import ApplicationWidget from "../components/booking/ApplicationWidget";

import WistiaPlayer from "../components/WistiaPlayer";
import { usePageMeta } from "../hooks/usePageMeta";
import { useVideoTracking } from "../hooks/useVideoTracking";
import { postActivity } from "../lib/discordCards";
import { submitFunnelLead, toFormAnswers } from "../lib/dashboard";
import { scoreAnswers, findBreakdownAnswer } from "../config/qualifyingQuestions";
import { formatDuration } from "../lib/analytics";
import heroBg from "../../assets/training-hero-bg.webp";
import logo from "../../assets/primary.svg";

/**
 * /apply — the guarantee-led landing page. Same funnel engine as /pitch (one
 * ApplicationWidget, same reporting), but the copy leads with the offer and
 * risk-reversal straight from the recording sheet: 7-day first appointment,
 * 5–15 a month, under R200/day, or you don't pay. /apply-vsl adds the video,
 * both canonicalise to /apply.
 */
const ApplyVSL = () => {
  const { pathname } = useLocation();
  const isVSLPage = pathname.includes("apply-vsl");

  const [qualification, setQualification] = useState(null);
  const { getFields: getVideoFields } = useVideoTracking();
  const arrivedAtRef = useRef(0);
  const inlineRef = useRef(null);

  useEffect(() => {
    arrivedAtRef.current = Date.now();
  }, []);

  const getEngagement = useCallback(
    () => ({
      "⏱️ Time on Page": formatDuration(
        Math.round((Date.now() - arrivedAtRef.current) / 1000),
      ),
      ...getVideoFields(),
    }),
    [getVideoFields],
  );

  const handleComplete = useCallback(
    (result) => {
      setQualification(result);
      const engagement = getEngagement();

      postActivity(result.qualified ? "reached" : "disqualified", {
        who: result.contact.name,
        fields: {
          Phone: result.contact.phone,
          Email: result.contact.email,
          Score: `${result.score}/100 · ${result.band}`,
          "PPRA status": findBreakdownAnswer(result.breakdown, "ppra_status"),
          "Monthly GCI": findBreakdownAnswer(result.breakdown, "candidate_budget"),
          "Homes sold (6mo)": findBreakdownAnswer(result.breakdown, "transactions"),
          City: findBreakdownAnswer(result.breakdown, "target_city"),
          Engagement: `${engagement["⏱️ Time on Page"]} · ${engagement["🎬 Videos Played"]}`,
        },
      });

      submitFunnelLead({
        name: result.contact.name,
        phone: result.contact.phone,
        email: result.contact.email,
        answers: toFormAnswers(result.breakdown),
        disqualified: !result.qualified,
      });
    },
    [getEngagement],
  );

  const handleBooked = useCallback(({ start, form, answers }) => {
    const email = form.email.trim();
    const name = form.fullName.trim();

    const card = postActivity("booked", {
      who: name,
      fields: {
        When: new Date(start).toLocaleString(undefined, {
          weekday: "long",
          day: "numeric",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
        }),
        Phone: form.phone,
        Email: email,
      },
      link: `https://wa.me/${form.phone.replace(/\D/g, "")}`,
    });

    const lead = submitFunnelLead({
      name,
      phone: form.phone.trim(),
      email,
      answers: toFormAnswers(scoreAnswers(answers).breakdown),
      startsAt: new Date(start).toISOString(),
      keepalive: true,
    });

    return Promise.all([card, lead]);
  }, []);

  const handleCtaClick = useCallback(() => {
    inlineRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const handleFormStart = useCallback(() => {
    postActivity("started", {
      fields: {
        "On page": formatDuration(
          Math.round((Date.now() - arrivedAtRef.current) / 1000),
        ),
        Videos: getVideoFields()["🎬 Videos Played"] || "None",
      },
    });
  }, [getVideoFields]);

  const handleReachedContact = useCallback(({ name, phone }) => {
    postActivity("reached", {
      who: name || "Visitor",
      fields: { Phone: phone },
      link: phone ? `https://wa.me/${phone.replace(/\D/g, "")}` : undefined,
    });
  }, []);

  useEffect(() => {
    if (qualification) {
      inlineRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [qualification]);

  usePageMeta({
    title: "Guaranteed Seller Appointments or You Don't Pay | EstateKit",
    description:
      "We book South African estate agents their first seller appointment within 7 days, then 5 to 15 a month, for under R200 a day — or you don't pay. One agent per area.",
    // /apply-vsl is /apply plus the video; one canonical so search indexes a
    // single page.
    path: "/apply",
  });

  return (
    <div className="bg-white text-slate-900 antialiased">
      <div className="bg-red-600 text-white p-2 flex items-center justify-center gap-1 w-full text-center font-bold text-xl leading-none">
        SOUTH AFRICAN REAL ESTATE AGENTS &amp; AGENCIES
      </div>

      {/* 1. Hero — offer headline + VSL + the one form */}
      <section
        className="relative mx-auto px-4 sm:px-6 pt-5 pb-8 md:pb-10 text-center bg-cover bg-center"
        style={{ backgroundImage: `url(${heroBg})`, backgroundPosition: "center" }}
      >
        <div className="absolute inset-0 bg-white backdrop-blur-[3px] pointer-events-none" />
        <div className="relative">
          <div className="mb-5 hidden">
            <img src={logo} alt="EstateKit Logo" className="h-8 mx-auto" />
          </div>

          <div>
            <h1 className="font-semibold text-3xl sm:text-4xl md:text-5xl leading-tight mb-4 mt-5 max-w-5xl mx-auto text-black">
              Your first seller appointment{" "}
              <span className="text-brand font-black">booked in 7 days</span>,
              then 5 to 15 a month —{" "}
              <span className="text-brand underline decoration-brand font-black underline-offset-2">
                Or you don't pay
              </span>
              .
            </h1>
            <p className="mx-auto mb-2 max-w-2xl text-base sm:text-lg text-slate-500">
              Using the{" "}
              <span className="font-semibold text-slate-700">
                Seller Attraction System
              </span>{" "}
              we've run across{" "}
              <span className="font-bold text-slate-800">
                70+ South African real estate agents/agencies
              </span>{" "}
              <span className="italic text-slate-400">
                ~ (for less than R200 per day)
              </span>
            </p>
          </div>

          {/* VSL */}
          {isVSLPage && (
            <div className="my-4 md:my-5 max-w-2xl lg:max-w-3xl mx-auto">
              <WistiaPlayer mediaId="z6oqli7c8o" />
            </div>
          )}

          <section
            ref={inlineRef}
            id="qualify"
            className="scroll-mt-6 sm:px-6 pb-4 md:pb-6"
          >
            <ApplicationWidget
              title="Apply For Your Market"
              description={
                <p>
                  See if you qualify — and if your area is still open. We only
                  take <strong>one agent per area</strong>.
                </p>
              }
              bookingPath="/book"
              onComplete={handleComplete}
              onBook={handleBooked}
              onStart={handleFormStart}
              onReachedContact={handleReachedContact}
            />
          </section>
        </div>
      </section>

      <SocialProof />

      {/* 2. The guarantee / risk reversal (M1) */}
      <section className="bg-slate-900 px-4 py-14 text-center sm:px-6">
        <p className="mx-auto w-fit rounded-full bg-brand/20 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-brand">
          The guarantee
        </p>
        <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-black uppercase leading-tight text-white sm:text-4xl">
          If we don't perform, we don't get paid
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          Most agencies get paid the same whether your leads are any good or
          not, so the agent takes all the risk and the agency takes none.{" "}
          <span className="font-bold text-white">We flipped it.</span> Your first
          seller appointment within 7 days, then 5 to 15 every month, for under
          R200 a day. And if we don't hit those numbers, we refund our service
          fee. That's not a marketing line — it's built off years of consistent
          results across more than 70 agents and agencies in South Africa. All
          the risk sits with us.
        </p>
        <button
          type="button"
          onClick={handleCtaClick}
          className="mt-8 inline-block w-11/12 rounded bg-brand px-8 py-5 text-xl font-black uppercase leading-none tracking-wide text-white transition-opacity hover:opacity-90 sm:w-auto"
        >
          Check if you qualify
        </button>
      </section>

      {/* 3. How it works — 4 steps (M3) */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <h2 className="text-center text-3xl font-black uppercase leading-tight text-slate-900 sm:text-4xl">
          How it works — <span className="text-brand">4 steps</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-base text-slate-600">
          Your only job is to show up and close. We build and run the rest.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {[
            {
              n: "1",
              title: "The ads",
              body: "For your area we build 15 to 30 unique ads, each matched to the season and the suburb, all in your branding, on your own account, for under R200 a day. You always have the right ad running.",
            },
            {
              n: "2",
              title: "The filter",
              body: "Everyone who clicks lands on your page and answers a few quick questions. The time-wasters drop off, and only real, intentional sellers get through — then they pick the exact day and time they want you to call.",
            },
            {
              n: "3",
              title: "QualityMatch A.I.",
              body: "Every qualified enquiry teaches the system what a real seller looks like, so it tells Facebook to go find more people just like them. Your leads get cheaper and better the longer it runs.",
            },
            {
              n: "4",
              title: "Your WhatsApp",
              body: "The second a seller books, they land on your phone with their name, their suburb, how soon they want to sell, and the time they chose. You reach out while they're warm, and they're already expecting you. No cold calls, ever.",
            },
          ].map((s) => (
            <div
              key={s.n}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-left"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-lg font-black text-white">
                {s.n}
              </div>
              <h3 className="mt-4 text-xl font-black text-slate-900">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Area lock (M4) */}
      <section className="bg-brand px-4 py-14 text-center sm:px-6">
        <h2 className="mx-auto max-w-2xl text-3xl font-black uppercase leading-tight text-white sm:text-4xl">
          One agent per area. Your competitors shut out.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
          Once you're in, your area is completely locked off. We can't run ads
          for any competing agent or agency in your market — from the big
          franchises to the independent down the road. That's how we protect the
          guarantee, so we only bring on a set number of agents at a time, and
          once your area is claimed it's closed to everyone else in your market.
        </p>
      </section>

      {/* 5. Proof band — Centurion (H6) */}
      <section className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6">
        <h2 className="mx-auto max-w-2xl text-3xl font-black uppercase leading-tight text-slate-900 sm:text-4xl">
          282 seller leads and 35 appointments in 43 days
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-slate-600">
          That's what one agent in Centurion did with this system — without cold
          calls, chasing leads or begging for referrals.
        </p>
        <div className="mt-8 grid grid-cols-3 gap-4">
          {[
            { figure: "282", label: "Seller leads" },
            { figure: "35", label: "Appointments" },
            { figure: "43", label: "Days" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-slate-100 py-6">
              <div className="text-3xl font-black text-brand sm:text-4xl">
                {s.figure}
              </div>
              <div className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:text-sm">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Testimonial videos / audio */}
      <TestimonialsSection />

      {/* 7. Proof screenshots */}
      <TestimonialProof />

      {/* 8. Second ask — right after the proof lands */}
      <section className="bg-slate-900 px-4 py-14 text-center sm:px-6">
        <h2 className="mx-auto max-w-2xl text-3xl font-black uppercase leading-tight text-white sm:text-4xl">
          If you're listing at least 1 property a month
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
          Tap below to see if you qualify, and if your area's still open. We only
          take one agent per area.
        </p>
        <button
          type="button"
          onClick={handleCtaClick}
          className="mt-8 inline-block w-11/12 rounded bg-brand px-8 py-5 text-xl font-black uppercase leading-none tracking-wide text-white transition-opacity hover:opacity-90 sm:w-auto"
        >
          Check if you qualify
        </button>
      </section>

      {/* Faces behind the offer */}
      <TeamStrip />

      {/* Footer */}
      <footer className="bg-blue-950 text-white py-5 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="pt-8 text-xs sm:text-sm leading-relaxed text-slate-300 space-y-4">
            <p>
              <a href="#" className="text-blue-400 hover:text-blue-300 underline">
                Terms &amp; Conditions
              </a>
            </p>
            <p className="text-slate-500">© 2026 EstateKit. All rights reserved.</p>
            <p>
              Facebook disclaimer: This site is not a part of the Facebook
              website or Facebook Inc. Additionally, this site is NOT endorsed
              by Facebook in any way. Facebook is a trademark of Facebook, Inc.
            </p>
            <div className="pt-4">
              <img
                src={logo}
                alt="EstateKit Logo"
                className="h-8 sm:h-10 mx-auto opacity-70 hover:opacity-100 transition-opacity"
              />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ApplyVSL;
