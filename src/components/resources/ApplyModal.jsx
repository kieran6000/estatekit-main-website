import { useEffect, useRef, useState } from "react";
import { FaCheck } from "react-icons/fa";
import { FiX } from "react-icons/fi";
import ApplicationWidget from "../booking/ApplicationWidget";
import { useFunnelReporting } from "../../hooks/useFunnelReporting";
import { setLeadSource } from "../../lib/dashboard";

/**
 * The /apply then /book funnel as a pop-up, for pages where sending a reader
 * off to a sales page loses them. Step 1 is the application (the lead is saved
 * the moment they qualify, as on /apply); step 2 is the calendar, as on /book.
 *
 * Hidden rather than unmounted on close, so a half-filled form keeps its
 * progress and the widget's leave-the-page handler can still save a drop-off.
 */
export default function ApplyModal({ open, onClose }) {
  const reporting = useFunnelReporting();
  const [qualified, setQualified] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const path = window.location.pathname;
    setLeadSource({
      utm_source: "estatekit.co",
      utm_medium: "organic",
      utm_campaign: path.split("/")[1] || "site",
      utm_content: path,
    });
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (qualified) scrollRef.current?.scrollTo({ top: 0 });
  }, [qualified]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={qualified ? "Book your strategy call" : "Apply for your market"}
      className={`fixed inset-0 z-[100] ${open ? "" : "hidden"}`}
    >
      <div
        className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm"
        aria-hidden="true"
        onClick={onClose}
      />
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center sm:items-center sm:p-6">
        <div
          ref={scrollRef}
          className={`funnel pointer-events-auto relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${
            qualified ? "sm:max-w-[560px]" : "sm:max-w-[460px]"
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200"
          >
            <FiX size={18} />
          </button>

          {qualified ? (
            <>
              <div className="px-6 pt-9 text-center sm:px-8">
                <div className="mx-auto flex w-fit items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-1.5 text-sm font-bold text-emerald-600">
                  <FaCheck className="text-xs" />
                  You're a fit{qualified.lead.firstName ? `, ${qualified.lead.firstName}` : ""}
                </div>
                <h2 className="mt-4 text-2xl font-extrabold capitalize leading-tight text-slate-900 sm:text-3xl">
                  Lock In Your <span className="text-brand">Strategy Call</span>
                </h2>
                <p className="mt-3 text-sm font-medium text-gray-600">
                  You're not booked yet. Pick a time below, and we'll map exactly
                  what your first 7 days would look like in your market.
                </p>
              </div>
              <ApplicationWidget
                bare
                title="Lock In Your Strategy Call"
                rebookFor={qualified.lead}
                seedAnswers={qualified.answers}
                {...reporting}
              />
            </>
          ) : (
            <ApplicationWidget
              bare
              title="Apply For Your Market"
              description={
                <p>
                  See if you qualify, and if your area is still open. We only
                  take <strong>one agent per area</strong>.
                </p>
              }
              onQualified={setQualified}
              {...reporting}
            />
          )}
        </div>
      </div>
    </div>
  );
}
