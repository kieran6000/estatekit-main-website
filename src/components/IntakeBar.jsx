import { INTAKE_SEATS, INTAKE_YEAR, useIntakePhase } from "../lib/intake";

// Thin strip at the very top of a page. Plain on purpose.
export default function IntakeBar() {
  const phase = useIntakePhase();
  if (!phase) return null;
  return (
    <div className="bg-slate-900 text-white text-center text-xs sm:text-sm font-semibold py-2 px-4 leading-snug">
      {phase === "dec" ? (
        <>
          Now onboarding for {INTAKE_YEAR}: {INTAKE_SEATS} new agents, one per area.{" "}
          <span className="text-slate-300 font-normal">
            Start now or lock your area for January.
          </span>
        </>
      ) : (
        <>
          January intake: {INTAKE_SEATS} new agents, one per area.{" "}
          <span className="text-slate-300 font-normal">
            Launching this month.
          </span>
        </>
      )}
    </div>
  );
}
