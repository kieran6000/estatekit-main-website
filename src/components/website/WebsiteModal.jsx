import { useEffect, useMemo, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiCheck, FiX } from "react-icons/fi";
import BookingCalendar from "../booking/BookingCalendar";
import PhoneField, { COUNTRIES } from "../booking/PhoneField";
import RadioField from "../booking/RadioField";
import { WEBSITE_PLANS, judgeWebsiteLead, websiteQuestions } from "../../config/websiteQuestions";
import { fetchSlots } from "../../lib/bookingApi";
import { postActivity } from "../../lib/discordCards";
import { fixEmail, fixPhone } from "../../lib/fixTypos";

const PIPELINE = "Agent websites";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const wa = (text) => `https://wa.me/264858149056?text=${encodeURIComponent(text)}`;
const HEADING = "px-6 text-2xl font-black leading-tight [text-wrap:balance] sm:text-3xl";
const BODY = "mt-4 text-base leading-relaxed text-slate-600";
const PRIMARY =
  "mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 py-4 text-base font-bold text-white transition-colors hover:bg-blue-700 disabled:opacity-70";

const OUT_COPY = {
  ppra: ["You need to be registered first", "We only build websites for agents who are registered with the PPRA. Once you are, come back and we will build yours."],
  looking: ["No rush", "When you are ready for your website, send us a message and we will start."],
  budget: ["Not right now, and that's okay", "We would rather you wait than stretch yourself. Message us when the time is right."],
};

const whatsappTo = (phone) => `https://wa.me/${phone.replace(/\D/g, "")}`;

function WhatsAppButton({ text, children }) {
  return (
    <a href={wa(text)} className={PRIMARY}>
      {children} <FiArrowRight size={18} aria-hidden="true" />
    </a>
  );
}

/**
 * The website offer's application: one question per screen, contact details
 * last, then a call time for the people who qualify.
 *
 * This does NOT use submitFunnelLead or createBooking. Both belong to the
 * seller ads funnel: a row in that table starts its emails and can overwrite an
 * existing client's card, and the booking sends a "Seller Appointment Strategy
 * Call" invite. No Meta Lead event is fired either. Website leads go to the
 * team's Discord, and the team confirms the chosen time on WhatsApp.
 */
export default function WebsiteModal({ open, plan = "google", onClose }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [form, setForm] = useState({ name: "", email: "", phone: COUNTRIES[0].dial });
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [errors, setErrors] = useState({});
  const [view, setView] = useState("form"); // form | time | asked | out
  const [out, setOut] = useState(null);
  const [slots, setSlots] = useState(null);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(true);
  const panelRef = useRef(null);
  const startedRef = useRef(false);

  const questions = useMemo(() => websiteQuestions(plan), [plan]);
  const question = questions[step];
  const price = WEBSITE_PLANS[plan];
  const name = form.name.trim();
  const firstName = name.split(/\s+/)[0] || "";

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [step, view]);

  const availability = useMemo(
    () => Object.fromEntries(Object.entries(slots || {}).map(([d, list]) => [d, list.map((s) => s.label)])),
    [slots],
  );
  const slot = (slots?.[date] || []).find((s) => s.label === time);
  const when = slot
    ? new Date(slot.start).toLocaleString("en-ZA", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })
    : "";

  const pick = (value) => {
    if (!startedRef.current) {
      startedRef.current = true;
      postActivity("started", { pipeline: PIPELINE });
    }
    setAnswers((a) => ({ ...a, [question.id]: value }));
    // A beat to see the choice land before the next question.
    setTimeout(() => setStep(step + 1), 180);
  };

  const submitContact = async (e) => {
    e.preventDefault();
    const email = fixEmail(form.email.trim());
    const phone = fixPhone(form.phone, country.dial).trim();
    const next = {};
    if (!name) next.name = "Please add your name.";
    if (!EMAIL.test(email)) next.email = "That email doesn't look right.";
    if (phone.replace(/\D/g, "").replace(country.dial.replace("+", ""), "").length < 7) next.phone = "Please add your full number.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setForm((f) => ({ ...f, email, phone }));
    setBusy(true);
    const verdict = judgeWebsiteLead(plan, answers);
    const kind = verdict.out === "monthly" ? "websiteMonthly" : verdict.out ? "disqualified" : "websiteQualified";
    const ok = await postActivity(kind, {
      who: name,
      pipeline: PIPELINE,
      fields: { Plan: price.name, Phone: phone, Email: email, ...verdict.fields },
      link: whatsappTo(phone),
    });
    setSent(ok);
    setBusy(false);

    if (verdict.out) {
      setOut(verdict.out);
      setView("out");
      return;
    }
    setView("time");
    fetchSlots()
      .then((s) => {
        setSlots(s);
        setDate(Object.keys(s).sort()[0] || null);
      })
      .catch(() => setSlots({}));
  };

  const askForTime = async () => {
    if (!slot) return;
    setBusy(true);
    const ok = await postActivity("websiteCall", {
      who: name,
      pipeline: PIPELINE,
      ping: true,
      fields: { "Wants a call": when, Plan: price.name, Phone: form.phone, Email: form.email, ...judgeWebsiteLead(plan, answers).fields },
      link: whatsappTo(form.phone),
    });
    setSent(ok);
    setBusy(false);
    setView("asked");
  };

  const inputClass = (key) =>
    `h-12 w-full rounded-lg border bg-slate-50 px-4 text-base text-slate-900 outline-none placeholder:text-slate-500 focus:border-brand ${errors[key] ? "border-red-400" : "border-slate-300"}`;

  return (
    <div role="dialog" aria-modal="true" aria-label="Get my website" className={`fixed inset-0 z-[200] ${open ? "" : "hidden"}`}>
      <div className="absolute inset-0 bg-slate-900/75 backdrop-blur-sm" aria-hidden="true" onClick={onClose} />
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center sm:items-center sm:p-6">
        <div
          ref={panelRef}
          tabIndex={-1}
          className="pointer-events-auto relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-2xl bg-white px-6 pb-8 pt-10 text-slate-900 shadow-2xl outline-none sm:max-w-[520px] sm:rounded-2xl sm:px-9"
        >
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200">
            <FiX size={18} />
          </button>

          {view === "form" && (
            <>
              <h2 className="px-6 text-center text-2xl font-black leading-tight [text-wrap:balance] sm:text-[1.7rem]">
                Get your website for just <span className="text-brand">{price.yearMonthly} a month</span>
              </h2>
              <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${20 + (75 * step) / questions.length}%` }} />
              </div>

              {question ? (
                <div className="mt-7">
                  <p className="text-center text-lg font-bold leading-snug">{question.question}</p>
                  {question.help && <p className="mt-2 text-center text-base leading-relaxed text-slate-600">{question.help}</p>}
                  <div className="mt-5">
                    <RadioField key={question.id} options={question.options} value={answers[question.id] || ""} onChange={pick} />
                  </div>
                </div>
              ) : (
                <form onSubmit={submitContact} className="mt-7" noValidate>
                  <p className="text-center text-lg font-bold">Last step. Where can we reach you?</p>
                  <div className="mt-5 space-y-4">
                    {[
                      ["name", "text", "Your name", "name"],
                      ["email", "email", "Your email", "email"],
                    ].map(([key, type, label, auto]) => (
                      <div key={key}>
                        <input
                          type={type}
                          aria-label={label}
                          placeholder={label}
                          autoComplete={auto}
                          value={form[key]}
                          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                          className={inputClass(key)}
                        />
                        {errors[key] && <p className="mt-1 text-sm text-red-600">{errors[key]}</p>}
                      </div>
                    ))}
                    <div>
                      <PhoneField
                        value={form.phone}
                        onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
                        country={country}
                        onCountry={(c) => {
                          setCountry(c);
                          setForm((f) => ({ ...f, phone: c.dial }));
                        }}
                        invalid={Boolean(errors.phone)}
                      />
                      {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
                    </div>
                  </div>
                  <button type="submit" disabled={busy} className={PRIMARY}>
                    {busy ? "One moment" : "See if I qualify"} <FiArrowRight size={18} aria-hidden="true" />
                  </button>
                  <p className="mt-3 text-center text-sm text-slate-500">We only use this to talk to you about your website.</p>
                </form>
              )}

              {step > 0 && (
                <button type="button" onClick={() => setStep(step - 1)} className="mx-auto mt-5 flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand">
                  <FiArrowLeft size={15} /> Back
                </button>
              )}
            </>
          )}

          {view === "time" && (
            <div className="text-center">
              <p className="mx-auto flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-bold text-emerald-700">
                <FiCheck /> You're a fit{firstName && `, ${firstName}`}
              </p>
              <h2 className={`${HEADING} mt-4`}>
                Pick a time for <span className="text-brand">your call</span>
              </h2>
              {answers.decider !== "me" && <p className="mt-2 text-base text-slate-600">Pick a time when the other person who decides can join too.</p>}
              {slots === null ? (
                <p className="py-14 text-base text-slate-500">Loading open times</p>
              ) : Object.keys(slots).length ? (
                <div className="mt-5 flex justify-center text-left">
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
                  <p className={BODY}>We can't load our calendar right now. Message us and we will find a time.</p>
                  <WhatsAppButton text={`Hi Kieran, I'm ${name}. I qualified for the ${price.name} plan and would like to book a call.`}>Book on WhatsApp</WhatsAppButton>
                </>
              )}
            </div>
          )}

          {view === "asked" && (
            <div className="text-center">
              <h2 className={HEADING}>{sent ? `Thanks, ${firstName}. We have your time` : "One last step"}</h2>
              <p className="mt-4 text-lg font-bold text-brand">{when}</p>
              <p className={BODY}>
                {sent
                  ? "We will confirm on WhatsApp and send you the call link. Send us a message now to lock it in."
                  : "We could not save your time. Send it to us on WhatsApp and we will confirm it."}
              </p>
              <WhatsAppButton text={`Hi Kieran, I'm ${name}. I asked for a call about the ${price.name} plan on ${when}.`}>Confirm on WhatsApp</WhatsAppButton>
            </div>
          )}

          {view === "out" && out === "monthly" && (
            <div className="text-center">
              <h2 className={HEADING}>
                Good news. You can <span className="text-brand">start without a call</span>
              </h2>
              <p className={BODY}>
                {price.name} is {price.monthly} month to month. Message us and we will start on your website.
              </p>
              <WhatsAppButton text={`Hi Kieran, I'm ${name}. I would like the ${price.name} plan at ${price.monthly} month to month.`}>Start on WhatsApp</WhatsAppButton>
            </div>
          )}

          {view === "out" && OUT_COPY[out] && (
            <div className="text-center">
              <h2 className={HEADING}>{OUT_COPY[out][0]}</h2>
              <p className={BODY}>{OUT_COPY[out][1]}</p>
              <a href={wa(`Hi Kieran, I'm ${name}. I have a question about the website offer.`)} className="mt-6 inline-block text-base font-bold text-brand underline underline-offset-4">
                Message us on WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
