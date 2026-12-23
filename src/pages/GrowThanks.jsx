import { useState } from "react";
import { FiArrowRight, FiCheck } from "react-icons/fi";
import logo from "../../assets/secondary.svg";
import TestimonialsSection from "../components/TestimonialsSection";
import { VslFrame } from "../components/website/VslFrame";
import { WEBSITE_PLANS, WEBSITE_VSL_ID } from "../config/websiteQuestions";
import { usePageMeta } from "../hooks/usePageMeta";
import { readWebsiteLead, whatsappUs } from "../lib/websiteLead";

/**
 * /grow/thanks: where a qualified lead from the ads page lands. They do not
 * book a call. The team messages them on WhatsApp, so this page says what
 * happens next, plays the video and shows the client videos.
 */
export default function GrowThanks() {
  usePageMeta({ title: "Thanks, we will message you | EstateKit", description: "We will message you on WhatsApp.", path: "/grow/thanks", noindex: true });
  const [lead] = useState(readWebsiteLead);
  const firstName = lead?.name.split(/\s+/)[0];
  const failed = lead?.sent === false;
  const showVideo = Boolean(WEBSITE_VSL_ID) || import.meta.env.DEV;

  return (
    <div className="min-h-screen bg-white font-[Montserrat,sans-serif] text-slate-900 antialiased">
      <main className="px-4 pt-7 text-center sm:px-6 sm:pt-10">
        <img src={logo} alt="EstateKit" className="mx-auto w-36 sm:w-40" />

        {failed ? (
          <section className="mx-auto mt-10 max-w-xl">
            <h1 className="text-3xl font-black leading-tight [text-wrap:balance]">One last step, {firstName}</h1>
            <p className="mt-4 text-lg text-slate-700">We could not save your details. Send us a WhatsApp and we will take it from there.</p>
            <a href={whatsappUs(`Hi Kieran, I'm ${lead.name}. I filled in the form for a website.`)} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-8 py-5 text-lg font-extrabold text-white transition-colors hover:bg-blue-700 sm:w-auto">
              Message us on WhatsApp <FiArrowRight size={20} aria-hidden="true" />
            </a>
          </section>
        ) : (
          <>
            <p className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-bold text-emerald-800 sm:text-base">
              <FiCheck aria-hidden="true" /> {firstName ? `Thanks, ${firstName}. We have your details` : "Thanks. We have your details"}
            </p>
            <h1 className="mx-auto mt-5 max-w-[960px] text-[27px] font-bold leading-[1.25] tracking-tight text-brand [text-wrap:balance] md:text-[34px] xl:text-[43px]">
              How We Use Websites and Google to Help Estate Agents Like You Grow for Just
              <span className="mt-2 block font-extrabold italic text-black">{WEBSITE_PLANS.google.price}/month</span>
            </h1>
            <div className="mx-auto mt-6 max-w-3xl space-y-2 text-lg leading-snug [text-wrap:balance] sm:text-xl">
              {showVideo ? <p><strong>Step 1:</strong> Watch this <strong className="underline underline-offset-4">short video</strong> with your sound on.</p> : null}
              <p><strong>Next:</strong> We will message you on <strong>WhatsApp</strong>. You don't need to book a call.</p>
            </div>
          </>
        )}

        {showVideo ? (
          <VslFrame className="mx-auto mt-8 max-w-4xl">
            {WEBSITE_VSL_ID ? (
              <wistia-player media-id={WEBSITE_VSL_ID} aspect="1.7777777777777777" autoplay="true" style={{ display: "block", width: "100%" }} />
            ) : (
              <div className="flex aspect-video flex-col items-center justify-center rounded-lg bg-slate-900 px-6 text-white">
                <p className="text-xl font-bold">Your video goes here</p>
                <p className="mt-2 text-base text-slate-300">Only you see this box. Send me the Wistia link when it is ready.</p>
              </div>
            )}
          </VslFrame>
        ) : null}

        <section className="mx-auto mt-14 max-w-4xl pb-8">
          <h2 className="mx-auto max-w-2xl text-2xl font-black uppercase leading-tight sm:text-3xl md:text-4xl">What our clients say about working with us</h2>
          <p className="mt-5 text-lg font-medium">Real agents, talking about the seller ads we run for them.</p>
        </section>
      </main>
      <TestimonialsSection />
      <footer className="px-6 pb-12 pt-8 text-center text-sm text-slate-500">© Copyright EstateKit 2026 | All Rights Reserved</footer>
    </div>
  );
}
