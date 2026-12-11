import { useMemo } from "react";
import ApplicationWidget from "../components/booking/ApplicationWidget";
import { useFunnelReporting } from "../hooks/useFunnelReporting";
import { usePageMeta } from "../hooks/usePageMeta";
import { useNightMode } from "../hooks/useNightMode";
import { recallLead } from "../lib/rememberedLead";
import logo from "../../assets/full_blue.png";
import { FaCheck } from "react-icons/fa";

/**
 * /book — the second step of the split funnel: the calendar on its own.
 *
 * A qualified applicant is sent here from /apply (or /pitch) with their
 * details in the query string, so this page shows only the calendar
 * (rebookFor layout), prefilled, and they just pick a time. Someone who lands
 * on /book directly with no details falls back to the full one-page
 * apply-and-book widget, so the link still works on its own.
 */
const WA_LINK =
  "https://wa.me/264858149056?text=Hi%2C%20none%20of%20the%20available%20times%20work%20for%20me%20%E2%80%94%20can%20we%20find%20another%20slot%3F";

export default function BookingPage() {
  useNightMode();
  const reporting = useFunnelReporting();

  const lead = useMemo(() => {
    const q = new URLSearchParams(window.location.search);
    // Details come from /apply via the query string; a bare /book falls back
    // to what this device saved the last time they applied.
    const full = (q.get("name") || "").trim();
    const saved = full ? null : recallLead();
    const name = (full || saved?.name || "").trim();
    const [firstName, ...rest] = name.split(/\s+/);
    return {
      firstName: firstName || "",
      lastName: rest.join(" "),
      email: (q.get("email") || saved?.email || "").trim(),
      phone: (q.get("phone") || saved?.phone || "").trim(),
    };
  }, []);

  // Known = we have who they are, so this is the calendar-only step. Unknown =
  // a cold visit, so show the whole apply-and-book widget as a fallback.
  const known = Boolean(lead.firstName || lead.phone || lead.email);

  // The qualifying answers /apply saved on this device, re-attached so the
  // booking and the lead keep them through the second step. Only used when
  // they belong to this same applicant — a guard against a stale save from a
  // different person on a shared device.
  const seedAnswers = useMemo(() => {
    const saved = recallLead();
    const map = saved?.answers;
    if (!map || typeof map !== "object" || !Object.keys(map).length) return null;
    const tail = (v) => String(v || "").replace(/\D/g, "").slice(-9);
    const samePhone = tail(saved.phone).length >= 7 && tail(saved.phone) === tail(lead.phone);
    const sameEmail =
      Boolean(saved.email) && saved.email.toLowerCase() === lead.email.toLowerCase();
    return samePhone || sameEmail ? map : null;
  }, [lead]);

  usePageMeta({
    title: "Book your strategy call | EstateKit",
    description: "Pick a time for your EstateKit strategy call.",
    path: "/book",
    noindex: true,
  });

  return (
    <div
      className="funnel min-h-screen"
      style={{ backgroundColor: "var(--ek-page)" }}
    >
      {known && (
        <div className="px-4 pt-10 text-center">
          <img src={logo} alt="EstateKit" className="mx-auto h-8" />

          {/* The 'you qualified' moment — confirms they passed before the ask,
              so booking reads as "I got accepted", not "another form". */}
          <div className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-1.5 text-sm font-bold text-emerald-500">
            <FaCheck className="text-xs" />
            You're a fit{lead.firstName ? `, ${lead.firstName}` : ""}
          </div>

          <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-extrabold capitalize leading-tight text-slate-900 sm:text-5xl">
            Lock In Your <span className="text-brand">Strategy Call</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base font-medium text-gray-600 sm:text-lg">
            You're not booked yet. Pick a time below, and we'll map exactly what
            your first 7 days would look like in your market.
          </p>
        </div>
      )}

      <ApplicationWidget
        title="Lock In Your Strategy Call"
        description={
          known ? null : (
            <>
              <p>
                45 minutes with our team. Pick a time below, and we'll map
                exactly what your first 7 days would look like in your market.
              </p>
              <p>
                ⏰ Nothing works?{" "}
                <a href={WA_LINK} className="underline font-semibold">
                  Message us on WhatsApp
                </a>
                .
              </p>
            </>
          )
        }
        rebookFor={known ? lead : null}
        seedAnswers={known ? seedAnswers : null}
        {...reporting}
      />
    </div>
  );
}
