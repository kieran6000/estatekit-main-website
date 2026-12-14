import { INTAKE_SEATS, INTAKE_YEAR, useIntakePhase } from "../lib/intake";

// Thin strip at the very top of a page. Plain on purpose. Gone from 1 Feb 2027.
export default function IntakeBar() {
  const phase = useIntakePhase();
  if (!phase) return null;
  return (
    <div className="bg-slate-900 text-white text-center text-xs sm:text-sm font-medium py-2 px-4 leading-snug">
      {INTAKE_YEAR} intake: {INTAKE_SEATS} agents, one per area.
    </div>
  );
}
