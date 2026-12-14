import { useEffect, useState } from "react";

// The 2027 intake. One place to change the numbers on every page.
// Keep it true: change SEATS when the team's capacity changes.
export const INTAKE_YEAR = 2027;
export const INTAKE_SEATS = 10;

// The wording switches by itself, no redeploy needed:
//   until 31 Dec 2026 -> "dec"  (book now, start now or lock your area for January)
//   1 to 31 Jan 2027  -> "jan"  (January intake, launching this month)
//   from 1 Feb 2027   -> null   (all intake wording disappears)
// Dates are midnight SAST.
const JAN_START = Date.parse("2027-01-01T00:00:00+02:00");
const FEB_START = Date.parse("2027-02-01T00:00:00+02:00");

export function intakePhase(now = Date.now()) {
  if (now < JAN_START) return "dec";
  if (now < FEB_START) return "jan";
  return null;
}

// Pages are prerendered, so the date is checked in the browser after load.
// Until then nothing renders, so stale December text is never in the HTML.
export function useIntakePhase() {
  const [phase, setPhase] = useState(null);
  useEffect(() => setPhase(intakePhase()), []);
  return phase;
}
