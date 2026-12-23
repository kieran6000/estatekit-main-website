import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCheck } from "react-icons/fi";
import logo from "../../assets/secondary.svg";
import BookingCalendar from "../components/booking/BookingCalendar";
import { VslFrame } from "../components/website/VslFrame";
import { WEBSITE_VSL_ID } from "../config/websiteQuestions";
import { usePageMeta } from "../hooks/usePageMeta";
import { fetchSlots } from "../lib/bookingApi";
import { postActivity } from "../lib/discordCards";
import { PIPELINE, readWebsiteLead, whatsappThem, whatsappUs } from "../lib/websiteLead";

const BUTTON = "mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-8 py-4 text-lg font-bold text-white transition-colors hover:bg-blue-700 sm:w-auto";

/**
 * /get-found/book: where a qualified website lead lands after the pop-up. The
 * video they clicked on, then the calendar.
 *
 * The chosen time goes to the team's Discord, who confirm it on WhatsApp. It
 * does NOT call createBooking: that sends the seller ads invite. See
 * website-leads-dashboard-brief.md for the proper booking type.
 */
export default function WebsiteBooking() {
  usePageMeta({ title: "Watch the video and book your call | EstateKit", description: "Pick a time for your website call.", path: "/get-found/book", noindex: true });
  const [lead] = useState(readWebsiteLead);
  const [slots, setSlots] = useState(null);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [busy, setBusy] = useState(false);
  const [asked, setAsked] = useState(null); // null | "sent" | "failed"

  useEffect(() => {
    if (!lead) return;
    fetchSlots()
      .then((s) => {
        setSlots(s);
        setDate(Object.keys(s).sort()[0] || null);
      })
      .catch(() => setSlots({}));
  }, [lead]);

  const availability = useMemo(() => Object.fromEntries(Object.entries(slots || {}).map(([d, list]) => [d, list.map((s) => s.label)])), [slots]);
  const slot = (slots?.[date] || []).find((s) => s.label === time);
  const when = slot ? new Date(slot.start).toLocaleString("en-ZA", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }) : "";
  const firstName = lead?.name.split(/\s+/)[0];
  const showVideo = Boolean(WEBSITE_VSL_ID) || import.meta.env.DEV;

  const askForTime = async () => {
    if (!slot) return;
    setBusy(true);
    const ok = await postActivity("websiteCall", {
      who: lead.name,
      pipeline: PIPELINE,
      ping: true,
      fields: { "Wants a call": when, ...lead.fields },
      link: whatsappThem(lead.phone),
    });
    setBusy(false);
    setAsked(ok ? "sent" : "failed");
  };

  return (
    <div className="min-h-screen bg-[#e6f0ff] font-[Montserrat,sans-serif] text-slate-900 antialiased">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-center px-6"><img src={logo} className="w-32" alt="EstateKit" /></div>
      </header>

      {!lead ? (
        <main className="mx-auto max-w-xl px-6 py-24 text-center">
          <h1 className="text-3xl font-black leading-tight [text-wrap:balance]">Answer a few quick questions first</h1>
          <p className="mt-4 text-lg text-slate-700">Then you can watch the video and pick a time.</p>
          <Link to="/get-found" className={BUTTON}>Go to the questions <FiArrowRight size={20} aria-hidden="true" /></Link>
        </main>
      ) : (
        <main>
          <section className="mx-auto max-w-4xl px-5 pb-14 pt-9 text-center sm:px-6 sm:pt-12">
            <p className="mx-auto flex w-fit items-center gap-2 rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-bold text-emerald-800"><FiCheck aria-hidden="true" /> You're a fit, {firstName}</p>
            <h1 className="mx-auto mt-4 max-w-2xl text-3xl font-black leading-tight [text-wrap:balance] sm:text-4xl">
              {showVideo ? <>Watch this first, then <span className="text-brand">pick your time below</span></> : <>You are <span className="text-brand">one step away</span></>}
            </h1>
            {showVideo && (
              <VslFrame className="mx-auto mt-8 max-w-3xl">
                {WEBSITE_VSL_ID ? (
                  <wistia-player media-id={WEBSITE_VSL_ID} aspect="1.7777777777777777" autoplay="true" style={{ display: "block", width: "100%" }} />
                ) : (
                  <div className="flex aspect-video flex-col items-center justify-center rounded-lg bg-slate-900 px-6 text-white">
                    <p className="text-xl font-bold">Your video goes here</p>
                    <p className="mt-2 text-base text-slate-300">Only you see this box. Send me the Wistia link when it is ready.</p>
                  </div>
                )}
              </VslFrame>
            )}
          </section>

          <section className="border-t border-blue-200 bg-white px-5 py-14 text-center sm:py-16">
            {asked ? (
              <div className="mx-auto max-w-xl">
                <h2 className="text-3xl font-black leading-tight [text-wrap:balance] sm:text-4xl">{asked === "sent" ? `Thanks, ${firstName}. We have your time` : "One last step"}</h2>
                <p className="mt-4 text-xl font-bold text-brand">{when}</p>
                <p className="mt-4 text-lg leading-relaxed text-slate-700">
                  {asked === "sent" ? "We will confirm on WhatsApp and send you the call link. Send us a message now to lock it in." : "We could not save your time. Send it to us on WhatsApp and we will confirm it."}
                </p>
                <a href={whatsappUs(`Hi Kieran, I'm ${lead.name}. I asked for a call about the ${lead.fields.Plan} plan on ${when}.`)} className={BUTTON}>Confirm on WhatsApp <FiArrowRight size={20} aria-hidden="true" /></a>
              </div>
            ) : (
              <>
                <h2 className="text-3xl font-black leading-tight sm:text-4xl">Pick a time for <span className="text-brand">your call</span></h2>
                {slots === null ? (
                  <p className="py-16 text-base text-slate-600">Loading open times</p>
                ) : Object.keys(slots).length ? (
                  <div className="mt-8 flex justify-center text-left">
                    <BookingCalendar
                      availability={availability}
                      selectedDate={date}
                      onSelectDate={(d) => {
                        setDate(d);
                        setTime(null);
                      }}
                      selectedTime={time}
                      onSelectTime={setTime}
                      onConfirm={askForTime}
                      confirming={busy}
                      onMonthChange={() => {
                        setDate(null);
                        setTime(null);
                      }}
                      duration={null}
                      timezoneLabel={Intl.DateTimeFormat().resolvedOptions().timeZone}
                    />
                  </div>
                ) : (
                  <>
                    <p className="mt-4 text-lg text-slate-700">We can't load our calendar right now. Message us and we will find a time.</p>
                    <a href={whatsappUs(`Hi Kieran, I'm ${lead.name}. I would like to book a call about the ${lead.fields.Plan} plan.`)} className={BUTTON}>Book on WhatsApp <FiArrowRight size={20} aria-hidden="true" /></a>
                  </>
                )}
              </>
            )}
          </section>
        </main>
      )}
    </div>
  );
}
