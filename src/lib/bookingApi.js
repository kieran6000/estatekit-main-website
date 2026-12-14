/**
 * Booking backend: the dashboard's own Supabase edge functions, which read and
 * write partner@'s real Google Calendar (with a Meet link) as the system of
 * record. This replaces the Apps Script that used to sit between the site and
 * the calendar.
 *
 * Division of labour with the lead write (see src/lib/dashboard.js):
 *   - estatekit-funnel-lead owns the lead: stage, reminder_at, call_at and the
 *     trigger-derived appointment_at, so the "EK Booked" reminder workflows run
 *     off the lead row exactly as before.
 *   - booking-create owns ONLY the Google Calendar event + Meet link + the
 *     bookings row. It is handed the lead id so the booking is linked to the
 *     lead, but it does not touch stage or reminders.
 *
 * Both functions are public (verify_jwt=false). Supabase's gateway still wants
 * the publishable key on the apikey header, so every call carries it.
 */

const SUPABASE_URL = "https://yfcnsvrhojpysrzqrkdi.supabase.co";

/** Publishable (anon) key — safe in the browser, same posture as the lead write. */
const PUBLISHABLE_KEY = "sb_publishable_3JNtddfm1DdMb1azz1H-Og_jF914mUL";

/** The /pitch booking page the calendar is scoped to. */
const SLUG = "pitch";

async function callFunction(name, body, { timeout = 20000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: PUBLISHABLE_KEY,
        Authorization: `Bearer ${PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    // The functions answer with JSON on success and on handled failures alike;
    // only an unhandled edge error or a network fault lands here as non-JSON.
    const payload = await res.json().catch(() => null);
    if (!res.ok && !payload) {
      throw new Error(`Booking service returned ${res.status}`);
    }
    return payload;
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("The booking service took too long to respond");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/** Local time label for a slot, e.g. "4:30pm" in the visitor's own zone. */
export function timeLabel(iso) {
  return new Date(iso)
    .toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: true })
    .replace(/\s?([AP])M/i, (_, p) => p.toLowerCase() + "m")
    .replace(/\s+/g, "");
}

/**
 * Open slots keyed by date:
 * `{ "2026-10-13": [{ label: "4:30pm", start: "<iso>" }] }`
 *
 * booking-availability returns real free/busy from partner@'s calendar grouped
 * into days; the taken times are already removed. The day key is the calendar's
 * own (SAST) date, and each slot's visible label is rendered in the visitor's
 * local zone from the UTC start — the same shape the widget consumed before.
 */
export async function fetchSlots() {
  const body = await callFunction("booking-availability", { slug: SLUG });
  if (!body?.ok) throw new Error(body?.error || "No availability returned");

  // When the whole window is full the backend re-opens already-booked slots as
  // overflow (a 2nd booking an extra closer takes) and flags the whole response
  // with `overflow: true`. Each slot carries that flag through to the booking
  // write, which must pass it or the 2nd booking is rejected as a clash.
  const overflow = Boolean(body.overflow);

  return Object.fromEntries(
    (body.days || [])
      .filter((day) => day?.date && Array.isArray(day.slots) && day.slots.length)
      .map((day) => [
        day.date,
        day.slots.map((s) => ({
          start: s.start,
          label: timeLabel(s.start),
          overflow,
        })),
      ]),
  );
}

/**
 * Creates the real calendar event + Meet link for a booked call.
 *
 * The lead is written first (see ApplicationWidget.confirm), so `leadId` ties
 * the booking to that row; without it the event and Meet link still get made,
 * the booking just is not linked. booking-create re-checks the calendar, so a
 * slot taken since the list was fetched comes back as a handled failure rather
 * than a double booking — `err.retry` is true when the visitor should pick
 * again.
 *
 * @param {object} args
 * @param {string}  args.startsAt - the chosen slot's UTC ISO start
 * @param {string}  [args.leadId] - the lead row to link the booking to
 * @param {string}  args.name
 * @param {string}  args.email
 * @param {string}  args.phone
 * @param {{q: string, a: string}[]} [args.answers]
 * @param {boolean} [args.overflow] - slot was offered as overflow (window full)
 * @param {string[]} [args.guests] - extra invitee emails for the calendar event
 * @returns {Promise<{booking_id: string, meet_url: string, event_link: string,
 *   starts_at: string, already?: boolean}>}
 */
export async function createBooking({ startsAt, leadId, name, email, phone, answers, overflow, guests }) {
  const body = await callFunction("booking-create", {
    slug: SLUG,
    startsAt,
    lead_id: leadId || undefined,
    name,
    email,
    phone,
    answers,
    // Only set when the slot came back as overflow (window fully booked). It
    // tells booking-create to accept a 2nd booking on a taken slot (rank 2);
    // without it the 2nd booking is rejected as a clash.
    overflow: overflow || undefined,
    guests: guests?.length ? guests : undefined,
  });

  if (!body?.ok) {
    const err = new Error(body?.error || "Booking failed");
    err.retry = Boolean(body?.retry);
    throw err;
  }
  return body;
}
