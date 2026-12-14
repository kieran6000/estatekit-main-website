import { INTAKE_SEATS, INTAKE_YEAR, useIntakePhase } from "../lib/intake";

// Thin strip at the very top of a page. Plain on purpose.
export default function IntakeBar() {
  const phase = useIntakePhase();
  if (!phase) return null;
  return (
    <div className="bg-slate-900 text-white text-center text-xs sm:text-sm font-semibold py-2 px-4 leading-snug">
      {phase === "dec"
        ? `Taking ${INTAKE_SEATS} new agents for ${INTAKE_YEAR}. One per area. Start in December or January.`
        : `Taking ${INTAKE_SEATS} new agents for ${INTAKE_YEAR}. One per area. Some areas are already taken.`}
    </div>
  );
}
