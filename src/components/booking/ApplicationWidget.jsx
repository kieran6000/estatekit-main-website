import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PhoneField, { COUNTRIES } from "./PhoneField";
import BookingCalendar from "./BookingCalendar";
import { humanDay } from "./SelectField";
import RadioField from "./RadioField";
import {
  QUALIFYING_QUESTIONS,
  scoreAnswers,
} from "../../config/qualifyingQuestions";
import { createBooking, fetchSlots, timeLabel } from "../../lib/bookingApi";
import { submitFunnelLead, toFormAnswers } from "../../lib/dashboard";
import { rememberLead } from "../../lib/rememberedLead";
import { fixEmail, fixPhone } from "../../lib/fixTypos";

// CSS variables so the widget follows the funnel's light/dark theme; the
// values live in index.css (:root for light, html.dark .funnel for night).
const INK = "var(--ek-ink)";
const MUTED = "var(--ek-muted)";
const LINE = "var(--ek-line)";
const BLUE = "#1C64F2";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** "Juani Marx" -> { firstName: "Juani", lastName: "Marx" }. A lone word is
 * kept as the first name — the dashboard and calendar invite both need
 * *something* in last name, but a missing one is better than inventing it. */
function splitName(full) {
  const parts = full.trim().split(/\s+/);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
}

const inputClass =
  "bg-[#F9FAFB] border text-sm rounded-lg w-full py-2.5 px-4 h-10 text-gray-900 leading-tight outline-none focus:border-[#1C64F2] placeholder:text-gray-500";

/**
 * Two-panel application + booking widget.
 *
 * Mirrors the reference scheduler's layout and staging: the calendar sits
 * beside the form but stays dimmed and un-clickable until the application is
 * submitted, and the form reveals itself a block at a time rather than showing
 * every question at once.
 */
export default function ApplicationWidget({
  title = "Free Strategy Call With EstateKit",
  description,
  onComplete,
  onBook,
  /** First keystroke in the form. Fires once. */
  onStart,
  /** Name and number done, moving on to the questions. */
  onReachedContact,
  /**
   * Rebooking an existing lead: they already applied and already passed the
   * score, so the application is skipped entirely and the calendar is the
   * whole page. Shape: { firstName, lastName, email, phone }.
   */
  rebookFor = null,
  /**
   * Splits the flow into two steps. When set, this widget shows the
   * application ONLY (no calendar). A qualified lead is saved and sent on to
   * this path (the booking step, e.g. "/book") with their details in the
   * query string; a disqualified lead sees the rejection notice in place.
   * Leave null for the original one-page apply-and-book layout.
   */
  bookingPath = null,
  /**
   * Same two-step split as bookingPath, but the hand-off stays on the page:
   * a qualified lead is passed to this callback as ({ lead, answers }) instead
   * of navigating, so a host (the apply pop-up) can show the calendar itself.
   */
  onQualified = null,
  /**
   * The qualifying answers (id -> value map) carried over from a prior step.
   * Used by /book, which runs in the rebookFor layout but is really the second
   * half of a fresh application: the answers were collected on /apply and must
   * ride along so the booking and the lead both keep them. A genuine /rebook
   * leaves this null — there are no fresh answers to re-attach.
   */
  seedAnswers = null,
  /** No outer padding or card border, for a host (the apply pop-up) that is already the card. */
  bare = false,
}) {
  // The application walks one field at a time (Hicks's law): contact, then
  // email, then one qualifying question per step, with Back/Continue. `done`
  // flips when the last step is submitted; a rebook skips the lot.
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(Boolean(rebookFor));
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [form, setForm] = useState({
    phone: rebookFor?.phone || COUNTRIES[0].dial,
    fullName: rebookFor
      ? `${rebookFor.firstName || ""} ${rebookFor.lastName || ""}`.trim()
      : "",
    email: rebookFor?.email || "",
  });
  // Seeded on /book with the answers carried from /apply, so the booking and
  // the lead keep them; empty everywhere else (one-page flow fills it live, a
  // genuine rebook has none).
  const [answers, setAnswers] = useState(() =>
    seedAnswers && typeof seedAnswers === "object" ? seedAnswers : {},
  );
  const [errors, setErrors] = useState({});
  // Optional extra invitees (a partner, a principal), as typed.
  const [guestsText, setGuestsText] = useState("");
  // A typo we corrected in their email, shown so they can undo it; and an
  // address they chose to keep as typed, which is never "fixed" again.
  const [emailFix, setEmailFix] = useState(null);
  const [emailKept, setEmailKept] = useState(null);
  const [date, setDate] = useState(null);
  const [slot, setSlot] = useState(null);
  const [slots, setSlots] = useState({});
  const [booking, setBooking] = useState({ busy: false, error: null, done: null });
  const [outcome, setOutcome] = useState(null);
  const fieldRef = useRef(null);
  const calendarRef = useRef(null);

  const formDone = done;

  // Apply-only mode: this widget is the first of two steps. It never shows a
  // calendar — a qualified lead is handed off to the booking step instead.
  const applyOnly = Boolean(bookingPath || onQualified) && !rebookFor;

  // The ordered steps. Easy, no-commitment questions first (city, then deals,
  // then registration) to build momentum before we ask for anything personal;
  // the candidate-income question only appears if they pick "Candidate", and
  // contact details come last, once they're already invested.
  const steps = useMemo(() => {
    const q = (id) => QUALIFYING_QUESTIONS.find((x) => x.id === id);
    const list = [
      { kind: "question", q: q("target_city") },
      { kind: "question", q: q("transactions") },
      { kind: "question", q: q("ppra_status") },
    ];
    if (answers.ppra_status === "candidate") {
      list.push({ kind: "question", q: q("candidate_budget") });
    }
    list.push({ kind: "contact" });
    return list;
  }, [answers]);
  const current = steps[Math.min(step, steps.length - 1)];
  const isLastStep = step >= steps.length - 1;

  // Progress-aware button copy: momentum on the way through, the payoff on the
  // final step — rather than the same line on every step.
  const nextLabel = isLastStep
    ? "See if I qualify"
    : step >= steps.length - 2
      ? "Almost there"
      : "Continue";

  // Switching an earlier answer can shorten the list (drop the candidate
  // question); keep the pointer in range.
  useEffect(() => {
    if (step > steps.length - 1) setStep(steps.length - 1);
  }, [steps.length, step]);

  // Sunk-cost / endowed-progress bar: it opens already a quarter full and only
  // ever moves forward — even on Back it holds its high-water mark — so every
  // answer reads as progress banked that they won't want to walk away from.
  const stepFraction = steps.length > 1 ? step / (steps.length - 1) : 1;
  const targetProgress = 25 + 75 * stepFraction;
  const [barWidth, setBarWidth] = useState(25);
  useEffect(() => {
    setBarWidth((w) => Math.max(w, targetProgress));
  }, [targetProgress]);

  // A lead below the threshold never sees the calendar. Their details are
  // still recorded — they're a follow-up if their status changes, not a
  // 45-minute slot we can't deliver against.
  const rejected =
    !rebookFor && formDone && outcome !== null && !outcome.qualified;

  // A lead who finished the application but never picked a time is a callable
  // follow-up, not a lost cause, so they get reported on the way out and land
  // on the "Not booked" tab. The snapshot ref keeps the exit handler reading
  // live values without re-registering on every keystroke.
  const exitState = useRef({});
  const exitSent = useRef(false);

  useEffect(() => {
    const flush = () => {
      const s = exitState.current;
      // A rebooking lead is already on the sheet; they are not a drop-off.
      if (rebookFor || exitSent.current) return;

      // The dashboard requires both a name and a number, so a lead who only
      // got as far as one of them cannot be recorded. Everything past that
      // is a bonus, and scoreAnswers copes with a partial answer map.
      const name = s.form.fullName.trim();
      const reachable = s.localDigits.length >= 7;
      if (!name || !reachable) return;

      exitSent.current = true;

      const scored = scoreAnswers(s.answers);
      submitFunnelLead({
        name,
        phone: s.form.phone.trim(),
        email: fixEmail(s.form.email.trim()),
        answers: toFormAnswers(scored.breakdown),
        disqualified: scored.breakdown.length > 0 && !scored.qualified,
        // No startsAt: they never picked a time, so they land as a New Lead
        // for Kieran to work rather than as a booked appointment.
        keepalive: true,
      });
    };

    // pagehide covers nav and tab close; visibilitychange catches the mobile
    // app-switch that never fires an unload at all.
    const onHidden = () =>
      document.visibilityState === "hidden" && flush();

    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, [rebookFor]);

  // Availability is public, so it can be pulled the moment the widget mounts —
  // by the time they finish the application the calendar is already populated.
  useEffect(() => {
    // Apply-only step has no calendar, so there is nothing to pre-load.
    if (applyOnly) return undefined;
    let cancelled = false;

    fetchSlots()
      .then((s) => !cancelled && setSlots(s))
      .catch(() => {
        /* calendar falls back to its empty-month notice */
      });

    return () => {
      cancelled = true;
    };
  }, [applyOnly]);

  /** Calendar only needs the labels; the ISO start is looked up on confirm. */
  const availability = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(slots).map(([d, list]) => [d, list.map((s) => s.label)]),
      ),
    [slots],
  );

  // Shown on the left once a time is picked, so the commit click confirms
  // "this exact slot" rather than asking them to trust the right-hand panel.
  const pickedRange = useMemo(() => {
    if (!date || !slot) return null;
    const match = (slots[date] || []).find((s) => s.label === slot);
    if (!match) return null;
    const end = new Date(new Date(match.start).getTime() + 45 * 60000);
    const dayLabel = new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    return `${dayLabel} · ${slot} – ${timeLabel(end.toISOString())}`;
  }, [date, slot, slots]);
  // Reported once, on the first keystroke, rather than on the CTA click:
  // clicking through to the form and actually starting it are different
  // things, and only the second one is a lead doing something.
  const startedRef = useRef(false);
  const set = (k, v) => {
    if (!startedRef.current && !rebookFor) {
      startedRef.current = true;
      onStart?.();
    }
    if (k === "email") setEmailFix(null);
    setForm((f) => ({ ...f, [k]: v }));
  };

  /** Corrects the email and phone; returns the values to use right now. */
  const applyFixes = () => {
    const typedEmail = form.email.trim();
    const email = typedEmail && typedEmail !== emailKept ? fixEmail(typedEmail) : typedEmail;
    const phone = fixPhone(form.phone, country.dial);
    if (email !== typedEmail || phone !== form.phone) {
      setForm((f) => ({ ...f, email, phone }));
    }
    if (email !== typedEmail) setEmailFix({ from: typedEmail, to: email });
    return { email, phone };
  };

  const undoEmailFix = () => {
    if (!emailFix) return;
    setEmailKept(emailFix.from);
    setForm((f) => ({ ...f, email: emailFix.from }));
    setEmailFix(null);
  };

  // Set a question answer and drop any answer whose showIf no longer holds —
  // e.g. clear the candidate-income pick the moment they switch away from
  // "Candidate", so a stale (possibly disqualifying) answer can't still score.
  const setAnswer = (id, value) => {
    setAnswers((a) => {
      const next = { ...a, [id]: value };
      for (const q of QUALIFYING_QUESTIONS) {
        if (q.showIf && next[q.showIf.id] !== q.showIf.value) delete next[q.id];
      }
      return next;
    });
  };

  const localDigits = useMemo(
    () => form.phone.replace(/\D/g, "").replace(/^0+/, ""),
    [form.phone],
  );

  // Kept next to localDigits rather than up with the other refs: the exit
  // handler reads this snapshot, so it has to be written after every value
  // it depends on exists.
  useEffect(() => {
    exitState.current = { formDone, form, answers, localDigits };
  }, [formDone, form, answers, localDigits]);

  /** Messages, not just red borders — a silent rejection is a dead end. */
  const validateStep = (desc, fixed = null) => {
    const next = {};
    if (desc.kind === "contact") {
      const email = fixed ? fixed.email : form.email.trim();
      const digits = fixed
        ? fixed.phone.replace(/\D/g, "").replace(/^0+/, "")
        : localDigits;
      if (digits.replace(country.dial.replace("+", ""), "").length < 7)
        next.phone = "Enter your full number so we can reach you.";
      if (!form.fullName.trim()) next.fullName = "Your name is required.";
      if (!EMAIL.test(email))
        next.email = "That email doesn't look right.";
    } else if (desc.kind === "question") {
      if (!answers[desc.q.id]) next[desc.q.id] = "Pick one to continue.";
    }
    setErrors(next);
    return !Object.keys(next).length;
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
    requestAnimationFrame(() => fieldRef.current?.focus());
  };

  const handleContinue = (e) => {
    e.preventDefault();
    // Typos are corrected before checking, so "@gmail.xom" passes as gmail.com
    // rather than being rejected or saved wrong.
    const fixed = current.kind === "contact" ? applyFixes() : null;
    if (!validateStep(current, fixed)) return;
    const email = fixed ? fixed.email : form.email.trim();
    const phone = fixed ? fixed.phone.trim() : form.phone.trim();

    // Name + number are in: report the reachable contact once, as before, the
    // moment they leave the first step.
    if (current.kind === "contact") {
      onReachedContact?.({
        name: form.fullName.trim(),
        phone,
      });
    }

    if (!isLastStep) {
      setStep((s) => s + 1);
      // Drop them straight into the next field rather than making them aim.
      requestAnimationFrame(() => fieldRef.current?.focus());
      return;
    }

    const result = scoreAnswers(answers);
    const contact = {
      name: form.fullName.trim(),
      email,
      phone,
    };
    setOutcome(result);
    setDone(true);
    onComplete?.({ ...result, contact, answers });

    // Two-step flow: a qualified lead is handed to the separate booking step
    // with their details, so they never see the calendar on this page. A
    // disqualified lead stays here and the rejection notice renders in place.
    if (applyOnly) {
      if (result.qualified) {
        rememberLead({
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          // Carried to the booking step so the answers survive the hop —
          // without this /book writes the booking and re-writes the lead with
          // no qualifying answers at all.
          answers,
        });
        // They've applied, so they are a real lead, not a drop-off — stop the
        // exit handler before we navigate away.
        exitSent.current = true;
        if (onQualified) {
          const [firstName, ...rest] = contact.name.split(/\s+/);
          onQualified({
            lead: {
              firstName: firstName || "",
              lastName: rest.join(" "),
              email: contact.email,
              phone: contact.phone,
            },
            answers,
          });
          return;
        }
        const params = new URLSearchParams({
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
        });
        window.location.assign(`${bookingPath}?${params.toString()}`);
      }
      return;
    }

    // Only a qualified lead gets a day pre-picked — for everyone else the
    // calendar never renders, so there's nothing to pre-pick.
    if (result.qualified) {
      const soonest = Object.keys(slots).sort()[0];
      if (soonest) setDate(soonest);
    }

    // On a phone the panel is below the fold either way, so submitting would
    // otherwise look like nothing happened.
    requestAnimationFrame(() =>
      calendarRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      }),
    );
  };

  const confirm = useCallback(async () => {
    const match = (slots[date] || []).find((s) => s.label === slot);
    if (!match) return;

    const guestList = parseGuests(guestsText, form.email);
    if (guestList.invalid.length) {
      setBooking({
        busy: false,
        error: `Check the guest email${guestList.invalid.length > 1 ? "s" : ""}: ${guestList.invalid.join(", ")}`,
        done: null,
      });
      return;
    }
    const guests = guestList.valid;

    setBooking({ busy: true, error: null, done: null });
    // Set synchronously, before the first write: the redirect below fires
    // pagehide before React has committed, and a booked lead must not also be
    // written to the "Not booked" tab by the exit handler.
    exitSent.current = true;
    try {
      // 1. The lead first. This creates/updates the dashboard row, moves it to
      //    Booked and stamps reminder_at / call_at, so the "EK Booked"
      //    reminder workflows enrol off the lead — booking-create never touches
      //    any of that. Awaited, not fired and forgotten: the redirect tears
      //    the page down, and an in-flight request dies with it, which is why
      //    bookings once reached the calendar but never the dashboard.
      const booked = await onBook?.({
        date,
        time: slot,
        start: match.start,
        form,
        answers,
        guests,
      });
      // onBook resolves to Promise.all([card, leadWrite]); the lead write's
      // response carries the id. Fall back gracefully to either shape.
      const leadId = Array.isArray(booked)
        ? booked[1]?.id
        : booked?.id;

      // 2. The real calendar event + Meet link, linked to that lead. Its ISO
      //    is the slot's own string, not a rebuilt one — a reconstructed
      //    timestamp gets rejected as an unavailable slot.
      const scored = scoreAnswers(answers);
      const result = await createBooking({
        startsAt: match.start,
        leadId,
        name: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        // Scored from the answer map, which is seeded on /book and filled live
        // on the one-page flow. A genuine rebook has an empty map, so this is
        // empty there — nothing to re-ask — without a rebookFor special-case.
        answers: toFormAnswers(scored.breakdown),
        // When the window was full this slot was offered as overflow; the flag
        // lets booking-create accept it as the 2nd booking an extra closer takes.
        overflow: match.overflow,
        guests,
      });

      setBooking({ busy: false, error: null, done: result });
      rememberLead({
        name: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      });

      // Hand off to the thank-you page, which owns the confirmation content
      // and the engagement tracking. Params match what it already parses.
      const params = new URLSearchParams({
        attendeeName: form.fullName.trim(),
        email: form.email.trim(),
        attendeePhoneNumber: form.phone.trim(),
        attendeeStartTime: match.start,
        uid: result?.booking_id || "booked",
        title: "EstateKit Discovery Call",
      });
      window.location.assign(`/thank-you?${params}`);
    } catch (err) {
      // The slot may have gone since the list loaded. Let them pick again
      // rather than stranding them on a dead error.
      exitSent.current = false;
      setBooking({ busy: false, error: err.message, done: null });
    }
  }, [slots, date, slot, form, answers, onBook, rebookFor, guestsText]);

  return (
    <div
      className={`ek-embed-light flex flex-col items-center box-border min-w-full text-left ${
        bare ? "" : "px-4 pt-6 pb-8 min-[520px]:px-0 min-[520px]:pt-14 min-[520px]:pb-6"
      }`}
      style={{ backgroundColor: "transparent", fontFamily: "Inter, system-ui, sans-serif" }}
    >
      <div
        className={
          bare
            ? "w-full"
            : "w-full max-w-[520px] min-[520px]:max-w-[480px] min-[900px]:w-fit min-[900px]:max-w-full"
        }
      >
        <div
          className={bare ? "bg-white" : "bg-white border rounded-lg"}
          style={{ borderColor: LINE }}
        >
          {/* Step tabs. Hidden on a rebook (one step), and on the apply-only
              step — showing "Book your call" there signals extra commitment
              before they've even started. */}
          {!rebookFor && !applyOnly && (
            <div
              className="flex flex-wrap gap-2 justify-center border-b px-4 py-4 min-[900px]:flex-row min-[900px]:space-x-4 min-[900px]:py-[10px]"
              style={{ borderColor: LINE }}
            >
              <Tab active={!formDone} done={formDone} label="Fill out the form" />
              {!rejected && <Tab active={formDone} label="Book your call" />}
            </div>
          )}

          <div className="mx-0 min-[900px]:flex">
            {/* ── Left: the application ─────────────────────────────── */}
            {!rebookFor && (
            <div
              className={
                bare
                  ? "w-full px-6 pt-8 pb-7 sm:px-8"
                  : `w-full max-w-[520px] min-[520px]:max-w-[480px] px-5 pt-5 min-[900px]:w-[404px] min-[900px]:p-6 ${formDone ? "pb-4 min-[900px]:pb-6" : "pb-10"}`
              }
            >
              <h1
                className="font-semibold text-[18px] sm:text-[20px] leading-6 break-words"
                style={{ color: INK }}
              >
                {title}
              </h1>

              {description && (
                <div className="max-h-[230px] overflow-y-auto mt-3">
                  <div
                    className="font-normal text-sm leading-tight break-words space-y-3"
                    style={{ color: MUTED }}
                  >
                    {description}
                  </div>
                </div>
              )}

              {/* Once a time is picked, the blue summary above already says
                  everything this card would — showing both just repeats the
                  same fact twice and pads out the panel with nothing new. */}
              {formDone && pickedRange && !rejected ? null : formDone ? (
                applyOnly ? (
                  rejected ? (
                    <RejectionNotice outcome={outcome} />
                  ) : (
                    <RedirectingNotice name={splitName(form.fullName).firstName} />
                  )
                ) : (
                <div
                  className={`mt-6 rounded-lg border p-4 ${
                    rejected
                      ? "border-slate-300 bg-slate-50"
                      : "border-[#1C64F2]/30 bg-[#1C64F2]/5"
                  }`}
                >
                  <p className="text-sm font-medium" style={{ color: INK }}>
                    {rejected
                      ? `Thanks ${splitName(form.fullName).firstName} — we've got your details.`
                      : `Thanks ${splitName(form.fullName).firstName} — now pick a time that suits you.`}
                  </p>
                </div>
                )
              ) : (
                <form
                  autoComplete="on"
                  className="min-w-[250px] mt-4"
                  onSubmit={handleContinue}
                >
                  {/* Endowed, one-way progress bar — opens part-full and never
                      retreats, so each answer feels like progress banked. */}
                  <div className="mb-5 h-1.5 w-full rounded-full bg-gray-100">
                    <div
                      className="h-1.5 rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${barWidth}%`, background: BLUE }}
                    />
                  </div>

                  {/* One field per step. Same inputs as before, shown one at a
                      time instead of stacked down the page. */}
                  {current.kind === "contact" && (
                    <div className="grid grid-cols-2 gap-x-4">
                      <div className="col-span-2 mb-4">
                        <p
                          className="text-sm font-medium"
                          style={{ color: INK }}
                        >
                          Last step — where should we send it?
                        </p>
                        <p
                          className="mt-1 text-xs leading-snug"
                          style={{ color: MUTED }}
                        >
                          Your booking details and call link go here.
                        </p>
                      </div>
                      <div className="col-span-2 w-full mb-4">
                        <input
                          ref={fieldRef}
                          type="text"
                          maxLength={60}
                          placeholder="Full name *"
                          name="name"
                          autoComplete="name"
                          value={form.fullName}
                          onChange={(e) => set("fullName", e.target.value)}
                          className={inputClass}
                          style={{
                            borderColor: errors.fullName ? "#f87171" : LINE,
                          }}
                        />
                        <ErrorText>{errors.fullName}</ErrorText>
                      </div>

                      <div className="col-span-2 w-full mb-4">
                        <input
                          type="email"
                          name="email"
                          autoComplete="email"
                          inputMode="email"
                          placeholder="Email address *"
                          value={form.email}
                          onChange={(e) => set("email", e.target.value)}
                          onBlur={applyFixes}
                          className={inputClass}
                          style={{ borderColor: errors.email ? "#f87171" : LINE }}
                        />
                        <ErrorText>{errors.email}</ErrorText>
                        {emailFix && !errors.email && (
                          <p className="mt-1 text-xs" style={{ color: MUTED }}>
                            Fixed a typo: <strong style={{ color: INK }}>{emailFix.to}</strong>.{" "}
                            <button
                              type="button"
                              onClick={undoEmailFix}
                              className="font-semibold underline"
                              style={{ color: BLUE }}
                            >
                              Undo
                            </button>
                          </p>
                        )}
                      </div>

                      <div className="col-span-2 w-full mb-4">
                        <PhoneField
                          value={form.phone}
                          onChange={(v) => set("phone", v)}
                          onBlur={() => {
                            const phone = fixPhone(form.phone, country.dial);
                            if (phone !== form.phone) setForm((f) => ({ ...f, phone }));
                          }}
                          country={country}
                          onCountry={(c) => {
                            setCountry(c);
                            set("phone", c.dial);
                          }}
                          invalid={Boolean(errors.phone)}
                        />
                        <ErrorText>{errors.phone}</ErrorText>
                      </div>
                    </div>
                  )}

                  {current.kind === "question" && (
                    <Field
                      label={current.q.question}
                      help={current.q.help}
                      required
                      error={errors[current.q.id]}
                    >
                      {current.q.type === "text" ? (
                        <input
                          ref={fieldRef}
                          type="text"
                          placeholder={current.q.placeholder}
                          value={answers[current.q.id] || ""}
                          onChange={(e) => setAnswer(current.q.id, e.target.value)}
                          className={inputClass}
                          style={{
                            borderColor: errors[current.q.id] ? "#f87171" : LINE,
                          }}
                        />
                      ) : (
                        <RadioField
                          options={current.q.options}
                          value={answers[current.q.id] || ""}
                          onChange={(v) => setAnswer(current.q.id, v)}
                          invalid={errors[current.q.id]}
                        />
                      )}
                    </Field>
                  )}

                  {/* Back + Continue. Back shows once they're past step one. */}
                  <div className="mt-2 flex items-center gap-3">
                    {step > 0 && (
                      <button
                        type="button"
                        onClick={handleBack}
                        className="flex items-center justify-center gap-1 h-11 md:h-10 rounded-lg px-4 text-sm font-medium border bg-white transition-colors"
                        style={{ color: INK, borderColor: LINE }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="2"
                          stroke="currentColor"
                          aria-hidden="true"
                          className="w-4 h-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15.75 19.5L8.25 12l7.5-7.5"
                          />
                        </svg>
                        Back
                      </button>
                    )}
                    <button
                      type="submit"
                      className="flex flex-1 items-center justify-center gap-2 h-11 md:h-10 rounded-lg text-white py-[10px] px-[20px] text-sm font-medium disabled:opacity-75 transition-colors"
                      style={{ background: BLUE }}
                      onMouseOver={(e) =>
                        (e.currentTarget.style.background = "#3d7dff")
                      }
                      onMouseOut={(e) => (e.currentTarget.style.background = BLUE)}
                    >
                      {nextLabel}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        stroke="currentColor"
                        aria-hidden="true"
                        className="w-4 h-4"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M8.25 4.5l7.5 7.5-7.5 7.5"
                        />
                      </svg>
                    </button>
                  </div>
                </form>
              )}
            </div>
            )}

            {/* ── Right: the calendar (hidden in the apply-only step) ── */}
            {!applyOnly && (
            <div
              ref={calendarRef}
              className={`px-5 flex-1 min-w-0 scroll-mt-4 md:px-6 md:pr-[24px] md:pb-6 ${rebookFor ? "" : "min-[900px]:border-l"} ${bare ? "flex flex-col items-center" : ""}`}
              style={{ borderColor: LINE }}
            >
              {rejected ? (
                <RejectionNotice outcome={outcome} />
              ) : booking.busy || booking.done ? (
                /* Holds them through the write and the redirect. Naming the
                   steps keeps people on the page far better than a bare
                   spinner, even when it's over in a second. */
                <div className="py-14 text-center min-[900px]:py-20">
                  <span
                    className="mx-auto block h-10 w-10 animate-spin rounded-full border-[3px] border-slate-200"
                    style={{ borderTopColor: BLUE }}
                  />
                  <p
                    className="mt-5 text-base font-semibold"
                    style={{ color: INK }}
                  >
                    {booking.done ? "You're booked" : "Locking in your time…"}
                  </p>
                  <p className="mt-1 text-sm" style={{ color: MUTED }}>
                    {slot} on {humanDay(date)}
                  </p>
                  <p className="mt-4 text-xs" style={{ color: MUTED }}>
                    {booking.done
                      ? "Taking you to your confirmation…"
                      : "Adding it to the calendar and sending your invite."}
                  </p>
                  <p className="mt-6 text-xs font-medium text-red-500">
                    Don't close this page
                  </p>
                </div>
              ) : (
                <>
                  <BookingCalendar
                    availability={availability}
                    selectedDate={date}
                    onSelectDate={(d) => {
                      setDate(d);
                      setSlot(null);
                    }}
                    selectedTime={slot}
                    onSelectTime={setSlot}
                    onConfirm={confirm}
                    confirming={booking.busy}
                    onMonthChange={() => {
                      setDate(null);
                      setSlot(null);
                    }}
                    dimmed={!formDone}
                    pickedSummary={!booking.done ? pickedRange : null}
                    details={
                      formDone ? (
                        <GuestsField value={guestsText} onChange={setGuestsText} />
                      ) : null
                    }
                    timezoneLabel={
                      formDone
                        ? Intl.DateTimeFormat().resolvedOptions().timeZone
                        : null
                    }
                    overlay={
                      formDone
                        ? null
                        : "Please fill out the form before choosing your time slot."
                    }
                  />

                  {booking.error && (
                    <p className="mb-6 text-center text-sm text-red-500">
                      {booking.error}
                    </p>
                  )}
                </>
              )}
            </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const MAX_GUESTS = 5;

/** Splits typed guest emails; drops the booker's own and duplicates. */
function parseGuests(text, ownEmail = "") {
  const own = ownEmail.trim().toLowerCase();
  const seen = new Set();
  const valid = [];
  const invalid = [];
  for (const raw of String(text || "").split(/[\s,;]+/)) {
    const email = fixEmail(raw.trim());
    if (!email) continue;
    const key = email.toLowerCase();
    if (key === own || seen.has(key)) continue;
    seen.add(key);
    (EMAIL.test(email) ? valid : invalid).push(email);
  }
  return { valid: valid.slice(0, MAX_GUESTS), invalid };
}

/** "Add guests": collapsed to a link until they want it. */
function GuestsField({ value, onChange }) {
  const [open, setOpen] = useState(Boolean(value));
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 text-sm font-medium underline-offset-2 hover:underline"
        style={{ color: BLUE }}
      >
        <span aria-hidden="true" className="w-4 text-center text-base leading-none">+</span>
        Add guests
      </button>
    );
  }
  return (
    <div>
      <label htmlFor="ek-guests" className="text-sm font-medium" style={{ color: INK }}>
        Add guests
      </label>
      <input
        id="ek-guests"
        type="text"
        inputMode="email"
        autoComplete="off"
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => {
          const fixed = value
            .split(/[\s,;]+/)
            .filter(Boolean)
            .map(fixEmail)
            .join(", ");
          if (fixed !== value) onChange(fixed);
        }}
        placeholder="partner@agency.co.za, principal@agency.co.za"
        className="mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2"
        style={{ borderColor: LINE, color: INK }}
      />
      <p className="mt-1 text-xs" style={{ color: MUTED }}>
        Up to {MAX_GUESTS}, separated by commas. They'll get the calendar invite too.
      </p>
    </div>
  );
}

/**
 * The "not the right fit" screen. Said plainly and without a consolation
 * offer — the honest reason reads better than a soft no, and the WhatsApp line
 * means a mis-tapped answer doesn't cost us a real lead. Shown on the calendar
 * side in the one-page layout, and in place of the form in the apply-only step.
 */
function RejectionNotice({ outcome }) {
  return (
    <div className="py-12 text-center min-[900px]:py-16 px-2">
      <p className="text-base font-semibold" style={{ color: INK }}>
        We're not the right fit right now
      </p>
      {outcome.disqualified ? (
        <>
          <p
            className="mx-auto mt-3 max-w-sm text-sm leading-relaxed"
            style={{ color: MUTED }}
          >
            Our system only works for practitioners who can legally earn
            commission, and that means being PPRA-registered. Without it we'd be
            taking your money with no way to deliver, so we'd rather tell you
            straight than sell you a call.
          </p>
          <p
            className="mx-auto mt-4 max-w-sm text-sm leading-relaxed"
            style={{ color: MUTED }}
          >
            Get registered and come straight back to us — we've kept your
            details.
          </p>
        </>
      ) : (
        <>
          <p
            className="mx-auto mt-3 max-w-sm text-sm leading-relaxed"
            style={{ color: MUTED }}
          >
            We work best with agents who already have deals moving — our system
            multiplies existing deal flow rather than creating it from a
            standing start. Right now you'd be paying us to do something you can
            do cheaper yourself.
          </p>
          <p
            className="mx-auto mt-4 max-w-sm text-sm leading-relaxed"
            style={{ color: MUTED }}
          >
            Get a few transactions under your belt and come back — we've kept
            your details.
          </p>
        </>
      )}
      <p className="mt-5 text-xs" style={{ color: MUTED }}>
        Think that's wrong?{" "}
        <a
          href="https://wa.me/264858149056?text=Hi%2C%20I%20think%20I%20was%20disqualified%20by%20mistake%20%E2%80%94%20can%20we%20chat%3F"
          className="font-semibold underline"
          style={{ color: BLUE }}
        >
          Message us on WhatsApp
        </a>
      </p>
    </div>
  );
}

/**
 * Brief hold while a qualified lead is handed off to the booking step. The
 * navigation is already in flight, so this only ever flashes for a moment.
 */
function RedirectingNotice({ name }) {
  return (
    <div className="py-12 text-center min-[900px]:py-16">
      <span
        className="mx-auto block h-10 w-10 animate-spin rounded-full border-[3px] border-slate-200"
        style={{ borderTopColor: BLUE }}
      />
      <p className="mt-5 text-base font-semibold" style={{ color: INK }}>
        {name ? `Nice one, ${name} — you qualify` : "Nice one — you qualify"}
      </p>
      <p className="mt-1 text-sm" style={{ color: MUTED }}>
        Taking you to the calendar to pick your time…
      </p>
    </div>
  );
}

function Tab({ active, done, label }) {
  return (
    <div
      className={`flex items-center ${active ? "cursor-pointer" : "cursor-default"}`}
    >
      {done ? (
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 20 20"
          fill="none"
          stroke="rgb(156,163,175)"
          strokeWidth="2.5"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 10.5l4 4 8-9" />
        </svg>
      ) : (
        <div
          className="w-2 h-2 rounded-full"
          style={{ background: active ? "rgb(28, 100, 242)" : LINE }}
        />
      )}
      <h1
        className={`pl-[8px] text-sm whitespace-nowrap ${active ? "" : "opacity-50"}`}
        style={{ color: INK }}
      >
        {" "}
        {label}
      </h1>
    </div>
  );
}

function Field({ label, help, required, error, children }) {
  return (
    <div className="mb-4">
      <p className="mb-1 text-sm font-medium" style={{ color: INK }}>
        {label} {required && <span className="text-red-500">*</span>}
      </p>
      {help && (
        <p className="mb-2 text-xs leading-snug" style={{ color: MUTED }}>
          {help}
        </p>
      )}
      {children}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

function ErrorText({ children }) {
  if (!children) return null;
  return <p className="mt-1 text-xs text-red-500">{children}</p>;
}
