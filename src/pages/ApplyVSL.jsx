import { useLocation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import SocialProof from "../components/SocialProof";
import TestimonialsSection from "../components/TestimonialsSection";
import TestimonialProof from "../components/TestimonialProof";
import TeamStrip from "../components/TeamStrip";
import ApplicationWidget from "../components/booking/ApplicationWidget";

import WistiaPlayer from "../components/WistiaPlayer";
import { usePageMeta } from "../hooks/usePageMeta";
import { useNightMode } from "../hooks/useNightMode";
import { useVideoTracking } from "../hooks/useVideoTracking";
import { postActivity } from "../lib/discordCards";
import { submitFunnelLead, toFormAnswers } from "../lib/dashboard";
import {
  scoreAnswers,
  findBreakdownAnswer,
} from "../config/qualifyingQuestions";
import { formatDuration } from "../lib/analytics";
import heroBg from "../../assets/training-hero-bg.webp";
import logo from "../../assets/full_blue.png";
import { FaArrowRight, FaStar } from "react-icons/fa6";
import { SlStar } from "react-icons/sl";
import { BiSolidStar, BiStar } from "react-icons/bi";
import IntakeBar from "../components/IntakeBar";
import { INTAKE_SEATS, INTAKE_YEAR, useIntakePhase } from "../lib/intake";

/** The four-up proof strip above the application. */
const APPLY_STATS = [
  { figure: "70+", label: "SA agents and principals helped since 2022" },
  { figure: "650+", label: "Seller appointments booked for clients" },
  { figure: "7 Days", label: "To your first seller appointment" },
  {
    figure: "Limited",
    label: "Spots left this quarter ~1 client per market",
  },
];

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
  useNightMode();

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
          "Monthly GCI": findBreakdownAnswer(
            result.breakdown,
            "candidate_budget",
          ),
          "Homes sold (6mo)": findBreakdownAnswer(
            result.breakdown,
            "transactions",
          ),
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
      "We book South African estate agents their first seller appointment within 7 days, then 5 to 15 a month, for under R200 a day, or you don't pay. One agent per area.",
    // /apply-vsl is /apply plus the video; one canonical so search indexes a
    // single page.
    path: "/apply",
  });

  const intake = useIntakePhase();

  return (
    <div className="funnel bg-white text-slate-900 antialiased">
      <IntakeBar />
      {/* 1. Hero — offer headline + VSL + the one form */}
      <section
        className="relative mx-auto px-4 sm:px-6 pt-5 pb-8 md:pb-10 text-center bg-cover bg-center"
        style={{
          backgroundImage: `url(${heroBg})`,
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-white backdrop-blur-[3px] pointer-events-none" />
        <div className="relative">
          <div className="mb-5 ">
            <img src={logo} alt="EstateKit Logo" className="h-8 mx-auto" />
          </div>

          <div>
            <div className="mx-auto w-fit px-4 sm:px-5 mb-5 rounded-full text-xs sm:text-sm font-medium tracking-wide flex items-center justify-center gap-2 flex-wrap max-w-full">
              <span className="text-amber-400 tracking-wider leading-none text-base">
                <BiSolidStar className="inline-block" />
                <BiSolidStar className="inline-block" />
                <BiSolidStar className="inline-block" />
                <BiSolidStar className="inline-block" />
                <BiSolidStar className="inline-block" />
              </span>
              <span className="text-base text-gray-600">
                70+ clients · 650+ seller appointments · Since 2022
              </span>
            </div>
            <div>
              <div className="mt-7 text-center text-base text-brand font-bold tracking-[0.18em] uppercase">
                South African Real Estate Agents &amp; Principals
              </div>
            </div>
            <h1 className="font-bold text-3xl sm:text-5xl md:text-6xl leading-tight mb-4 mt-5 max-w-5xl mx-auto capitalize">
              Your first seller{" "}
              <span className="text-brand font-black">
                {" "}
                appointment in 7 days
              </span>{" "}
              then 5 to 15 a month.{" "}
              <span className="text-brand underline decoration-brand font-black underline-offset-2">
                Or you don't pay
              </span>
            </h1>

            <p className="mx-auto max-w-2xl text-base font-medium text-gray-600 my-7">
              Using our proven{" "}
              <span className="font-bold">Seller Attraction System</span> for
              less than <span className="font-bold">R200 a day</span>
            </p>

            {/* Primary CTA — drops them into the application just below. */}
            <div className="mb-8 mt-2">
              <button
                type="button"
                onClick={handleCtaClick}
                className="hero-cta inline-flex w-full items-center justify-center gap-2 rounded bg-brand px-10 py-5 text-lg font-black uppercase tracking-wide text-white shadow-lg transition-opacity hover:opacity-90 sm:w-auto sm:text-xl"
              >
                See If You Qualify <FaArrowRight className="inline-block" />
              </button>
              <p className="mt-3 text-sm text-gray-500">
                No obligation · Takes 2 minutes to apply
              </p>
            </div>
          </div>

          {/* VSL */}
          {isVSLPage && (
            <div className="my-4 md:my-5 max-w-2xl lg:max-w-3xl mx-auto">
              <WistiaPlayer mediaId="z6oqli7c8o" />
            </div>
          )}

          {/* Proof strip, right above the application. One panel with dividers
              rather than four separate cards — less for the eye to process. */}
          <div className="mx-auto mb-6 max-w-4xl">
            <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 sm:grid-cols-4 sm:divide-y-0">
              {APPLY_STATS.map((s) => (
                <div key={s.figure} className="px-4 py-5 text-center">
                  <div className="text-2xl font-black leading-none text-brand sm:text-3xl md:text-4xl">
                    {s.figure}
                  </div>
                  <div className="mt-2 text-xs leading-snug text-slate-600 sm:text-sm">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <section ref={inlineRef} id="qualify" className="scroll-mt-6 sm:px-6">
            <ApplicationWidget
              title="Apply For Your Market"
              description={
                intake === "dec" ? (
                  <p>
                    We're taking <strong>{INTAKE_SEATS} new agents for {INTAKE_YEAR}</strong>,
                    and only <strong>one per area</strong>. See if yours is still
                    open. Start now, or lock your area and launch in January.
                  </p>
                ) : intake === "jan" ? (
                  <p>
                    Missed December? We're filling the <strong>last of our{" "}
                    {INTAKE_SEATS} spots for {INTAKE_YEAR}</strong>, and only{" "}
                    <strong>one agent per area</strong>. See if yours is still
                    open.
                  </p>
                ) : (
                  <p>
                    See if you qualify, and if your area is still open. We only
                    take <strong>one agent per area</strong>.
                  </p>
                )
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

      <section className="max-w-4xl mx-auto px-4 sm:px-6 mt-2 pb-6 md:pb-8 text-center">
        <SocialProof />
        {/* Headline */}
        <h2 className="font-black uppercase max-w-2xl mx-auto text-2xl sm:text-3xl md:text-4xl text-slate-900 leading-tight">
          What our clients say about working with us
        </h2>

        {/* Subline */}
        <p className="text-slate-900 font-medium text-lg mt-5">
          Hear from them below
        </p>
      </section>
      {/* 6. Testimonial videos / audio */}
      <TestimonialsSection />

      <div className="mb-8 mt-2 mx-auto max-w-2xl text-center">
        <button
          type="button"
          onClick={handleCtaClick}
          className="hero-cta inline-flex w-full items-center justify-center gap-2 rounded bg-brand px-10 py-5 text-lg font-black uppercase tracking-wide text-white shadow-lg transition-opacity hover:opacity-90 sm:w-auto sm:text-xl"
        >
          See If You Qualify <FaArrowRight className="inline-block" />
        </button>
        <p className="mt-3 text-sm text-gray-500">
          No obligation · Takes 2 minutes to apply
        </p>
      </div>
      {/* 7. Proof screenshots */}
      <TestimonialProof />

      {/* 8. Second ask — right after the proof lands */}
      <section className="bg-slate-900 px-4 py-14 text-center sm:px-6">
        <h2 className="mx-auto max-w-2xl text-3xl font-black uppercase leading-tight text-white sm:text-4xl">
          If you're listing at least 1 property a month
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
          Tap below to see if your area's still open. We only take one agent
          per area
          {intake === "dec" && `, and ${INTAKE_SEATS} new agents for ${INTAKE_YEAR}`}
          {intake === "jan" && `, and these are the last spots for ${INTAKE_YEAR}`}.
        </p>
        <button
          type="button"
          onClick={handleCtaClick}
          className="mt-8 inline-block w-11/12 rounded bg-brand px-8 py-5 text-xl font-black uppercase leading-none tracking-wide text-white transition-opacity hover:opacity-90 sm:w-auto"
        >
          See if you qualify
        </button>
      </section>

      {/* Faces behind the offer */}
      <TeamStrip />

      {/* Footer */}
      <footer className="bg-blue-950 text-white py-5 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="pt-8 text-xs sm:text-sm leading-relaxed text-slate-300 space-y-4">
            <p>
              <a
                href="#"
                className="text-blue-400 hover:text-blue-300 underline"
              >
                Terms &amp; Conditions
              </a>
            </p>
            <p className="text-slate-500">
              © 2026 EstateKit. All rights reserved.
            </p>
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
