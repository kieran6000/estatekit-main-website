/**
 * Carries a website lead from the pop-up on /get-found to /get-found/book.
 * Kept in this tab's storage, not the URL, so names and numbers never reach
 * the pixel. Separate from rememberedLead.js, which feeds the seller ads pages.
 */
const KEY = "ek_website_lead";

export const PIPELINE = "Agent websites";

export const whatsappUs = (text) => `https://wa.me/264858149056?text=${encodeURIComponent(text)}`;
export const whatsappThem = (phone) => `https://wa.me/${phone.replace(/\D/g, "")}`;

export function saveWebsiteLead(lead) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(lead));
  } catch {
    // Storage blocked: the booking page sends them back to the start.
  }
}

export function readWebsiteLead() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
}
