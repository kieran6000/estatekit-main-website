import { useCallback, useMemo } from "react";
import ApplicationWidget from "../components/booking/ApplicationWidget";
import { usePageMeta } from "../hooks/usePageMeta";
import { useNightMode } from "../hooks/useNightMode";
import { postActivity } from "../lib/discordCards";
import { submitFunnelLead } from "../lib/dashboard";
import { recallLead } from "../lib/rememberedLead";

/**
 * Calendar-only rebooking page.
 *
 * A lead who already applied and already passed the score should not be sent
 * back through the pitch page and the questions to move a time. This is the
 * calendar and nothing else.
 *
 * Send leads estatekit.co/r/<lead id>: it looks them up and lands here with
 * their original details as query params, so there is no form at all.
 */
const Rebook = () => {
  useNightMode();
  const lead = useMemo(() => {
    const q = new URLSearchParams(window.location.search);
    // A personal link (estatekit.co/r/<lead id>) arrives with their details
    // in the URL. A bare /rebook falls back to what this device saved when
    // they first booked.
    const saved = q.get("name") ? null : recallLead();
    const full = (q.get("name") || saved?.name || "").trim();
    const [firstName, ...rest] = full.split(/\s+/);

    return {
      firstName: firstName || "",
      lastName: rest.join(" "),
      email: (q.get("email") || saved?.email || "").trim(),
      phone: (q.get("phone") || saved?.phone || "").trim(),
    };
  }, []);

  const handleBooked = useCallback(({ start, form }) => {
    const card = postActivity("booked", {
      who: form.fullName.trim() || "Rebooked lead",
      fields: {
        When: new Date(start).toLocaleString(undefined, {
          weekday: "long",
          day: "numeric",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
        }),
        Phone: form.phone,
        Email: form.email,
        Type: "Rebooked an existing call",
      },
      link: form.phone ? `https://wa.me/${form.phone.replace(/\D/g, "")}` : "",
    });

    // Matches the existing dashboard row on phone number, so moving a time
    // updates the lead rather than creating a duplicate card.
    const lead = submitFunnelLead({
      name: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      startsAt: new Date(start).toISOString(),
      keepalive: true,
    });

    // Returned so the widget waits for both before it redirects; otherwise
    // the new time reaches the calendar but dies on its way to the dashboard.
    return Promise.all([card, lead]);
  }, []);

  usePageMeta({
    title: "Pick a new time | EstateKit",
    description: "Choose a new time for your EstateKit discovery call.",
    path: "/rebook",
    noindex: true,
  });

  return (
    <div className="funnel min-h-screen bg-[var(--ek-page)] text-slate-900 antialiased">
      <div className="px-4 pt-10 pb-2 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Last step
        </p>
        <h1 className="mx-auto mt-2 max-w-lg text-2xl font-black leading-tight sm:text-3xl">
          {lead.firstName ? `Lock In Your New Time, ${lead.firstName}` : "Lock In Your New Time"}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-500">
          Pick a time below and we'll send you a fresh calendar invite with the Meet link.
        </p>
      </div>

      <ApplicationWidget
        title="EstateKit Discovery Call"
        rebookFor={lead.firstName || lead.phone ? lead : null}
        onBook={handleBooked}
      />

      <p className="px-4 pb-10 text-center text-xs text-slate-400">
        Nothing works?{" "}
        <a href="https://wa.me/264858149056?text=Hi%2C%20none%20of%20the%20available%20times%20work%20for%20me%20%E2%80%94%20can%20we%20find%20another%20slot%3F" className="font-semibold underline">
          Message us on WhatsApp
        </a>
      </p>
    </div>
  );
};

export default Rebook;
