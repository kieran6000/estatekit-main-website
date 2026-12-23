import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiX } from "react-icons/fi";
import PhoneField, { COUNTRIES } from "../booking/PhoneField";
import { WEBSITE_PLANS, WEBSITE_QUESTIONS, judgeWebsiteLead } from "../../config/websiteQuestions";
import { postActivity } from "../../lib/discordCards";
import { fixEmail, fixPhone } from "../../lib/fixTypos";
import { PIPELINE, saveWebsiteLead, whatsappThem, whatsappUs } from "../../lib/websiteLead";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const OUT_COPY = {
  ppra: ["You need to be registered first", "We only build websites for agents who are registered with the PPRA. Once you are, come back and we will build yours."],
  looking: ["No rush", "When you are ready for your website, send us a message and we will start."],
  early: ["Let's wait a little", "A website works best once you have a few sales to show. Message us after your first ones and we will build yours."],
};

/**
 * The website offer's application: one question per screen, contact details
 * last. People who qualify go to /website/book to watch the video and book, or,
 * with `weContact`, to /grow/thanks: no booking, the team messages them, so the
 * lead itself pings the team.
 *
 * This does NOT use submitFunnelLead. That belongs to the seller ads funnel: a
 * row in that table starts its emails and can overwrite an existing client's
 * card. No Meta Lead event is fired either. Website leads go to the team's
 * Discord.
 */
export default function WebsiteModal({ open, plan = "google", weContact = false, onClose }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [form, setForm] = useState({ name: "", email: "", phone: COUNTRIES[0].dial });
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [errors, setErrors] = useState({});
  const [out, setOut] = useState(null);
  const [busy, setBusy] = useState(false);
  const panelRef = useRef(null);
  const startedRef = useRef(false);
  const pickingRef = useRef(false);

  const question = WEBSITE_QUESTIONS[step];
  const price = WEBSITE_PLANS[plan];
  const name = form.name.trim();
  // Starts part of the way, so the first tap already feels like progress.
  const progress = 40 + Math.round((55 * step) / WEBSITE_QUESTIONS.length);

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
  }, [step, out]);

  const pick = (value) => {
    if (pickingRef.current) return;
    pickingRef.current = true;
    if (!startedRef.current) {
      startedRef.current = true;
      postActivity("started", { pipeline: PIPELINE });
    }
    setAnswers((a) => ({ ...a, [question.id]: value }));
    // A beat to see the choice land before the next question.
    setTimeout(() => {
      pickingRef.current = false;
      setStep(step + 1);
    }, 200);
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

    setBusy(true);
    const verdict = judgeWebsiteLead(answers);
    const fields = { Plan: price.name, Phone: phone, Email: email, ...verdict.fields };
    const qualified = weContact ? "websiteContact" : "websiteQualified";
    const sent = await postActivity(verdict.out ? "disqualified" : qualified, { who: name, pipeline: PIPELINE, fields, link: whatsappThem(phone), ping: weContact && !verdict.out });
    setBusy(false);
    if (verdict.out) {
      setOut(verdict.out);
      return;
    }
    saveWebsiteLead({ name, phone, fields, sent });
    navigate(weContact ? "/grow/thanks" : "/website/book");
  };

  const inputClass = (key, pad = "px-4") =>
    `h-14 w-full rounded-xl border-2 bg-white ${pad} text-base text-slate-900 outline-none placeholder:text-slate-500 focus:border-brand ${errors[key] ? "border-red-400" : "border-slate-200"}`;

  return (
    <div role="dialog" aria-modal="true" aria-label="Get your website" className={`fixed inset-0 z-[200] ${open ? "" : "hidden"}`}>
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-md" aria-hidden="true" onClick={onClose} />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 sm:p-6">
        <div className="pointer-events-auto relative w-full max-w-[520px]">
          <button type="button" onClick={onClose} aria-label="Close" className="absolute -right-2 -top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-700 shadow-lg ring-1 ring-black/10 hover:text-black sm:-right-4">
            <FiX size={20} />
          </button>
          <div ref={panelRef} tabIndex={-1} className="max-h-[88dvh] overflow-y-auto overscroll-contain rounded-2xl bg-white px-5 pb-7 pt-8 text-center text-slate-900 shadow-2xl outline-none sm:px-7">
            {out ? (
              <>
                <h2 className="px-4 text-2xl font-black leading-tight [text-wrap:balance] sm:text-3xl">{OUT_COPY[out][0]}</h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600">{OUT_COPY[out][1]}</p>
                <a href={whatsappUs(`Hi Kieran, I'm ${name}. I have a question about the website offer.`)} className="mt-6 inline-block text-base font-bold text-brand underline underline-offset-4">
                  Message us on WhatsApp
                </a>
              </>
            ) : (
              <>
                <h2 className="text-[1.5rem] font-bold leading-tight text-brand [text-wrap:balance] sm:text-4xl sm:leading-tight">We Help Estate Agents Get More Leads For Just</h2>
                <p className="mt-1.5 text-[1.5rem] font-extrabold italic sm:text-4xl">{price.price}/month</p>

                <div role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="How far you are" className="mt-5 h-6 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="ek-stripes flex h-full items-center justify-center rounded-full bg-brand text-xs font-bold text-white transition-[width] duration-500" style={{ width: `${progress}%` }}>{progress}%</div>
                </div>

                {question ? (
                  <div className="mt-7">
                    <p id="website-question" className="text-lg font-bold leading-snug [text-wrap:balance]">{question.question}</p>
                    <div role="radiogroup" aria-labelledby="website-question" className="mt-4 space-y-2.5">
                      {question.options.map((o) => (
                        <button
                          key={o.value}
                          type="button"
                          role="radio"
                          aria-checked={answers[question.id] === o.value}
                          onClick={() => pick(o.value)}
                          className={`block min-h-[54px] w-full rounded-xl border-2 px-4 py-3 text-base font-bold transition-colors hover:border-brand hover:bg-blue-50 ${answers[question.id] === o.value ? "border-brand bg-blue-50" : "border-slate-200"}`}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <form onSubmit={submitContact} className="mt-7" noValidate>
                    <p className="text-lg font-bold">Last step. Where can we reach you?</p>
                    <div className="mt-4 space-y-3 text-left">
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
                          inputClass={inputClass("phone", "pl-[68px] pr-4")}
                        />
                        {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
                      </div>
                    </div>
                    <button type="submit" disabled={busy} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-4 text-lg font-bold text-white transition-colors hover:bg-blue-700 disabled:opacity-70">
                      {busy ? "One moment" : "See How It Works"} <FiArrowRight size={20} aria-hidden="true" />
                    </button>
                    <p className="mt-3 text-sm text-slate-500">We only use this to talk to you about your website.</p>
                  </form>
                )}

                {step > 0 && (
                  <button type="button" onClick={() => setStep(step - 1)} className="mx-auto mt-5 flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand">
                    <FiArrowLeft size={15} /> Back
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
