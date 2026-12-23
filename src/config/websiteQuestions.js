/**
 * Qualifying questions for the website offer pop-up on /get-found. Separate
 * from qualifyingQuestions.js (the seller ads funnel) on purpose: this offer
 * has a different price and a different test. Each question is one tap, and
 * between them they cover authority (ppra), budget (sold), need (site) and
 * timing (when) without asking about money.
 */
export const WEBSITE_PLANS = {
  google: { name: "Website + Google", price: "R599" },
  website: { name: "Website", price: "R299" },
};

/**
 * The Wistia ID of the video people click on /get-found. It plays on
 * /get-found/book. Until this is filled in, that page shows the calendar only
 * (and a "video goes here" box when running locally).
 */
export const WEBSITE_VSL_ID = "";

/** `out` is the reason an answer ends without a call. */
export const WEBSITE_QUESTIONS = [
  {
    id: "ppra",
    question: "Are you registered with the PPRA?",
    options: [
      { value: "principal", label: "Yes, I'm a principal" },
      { value: "full", label: "Yes, I'm a full status agent" },
      { value: "candidate", label: "Yes, I'm a candidate" },
      { value: "no", label: "No, I'm not registered", out: "ppra" },
    ],
  },
  {
    id: "sold",
    question: "How many homes have you sold in the last 3 months?",
    options: [
      { value: "0", label: "None yet" },
      { value: "1_2", label: "1 to 2" },
      { value: "3_5", label: "3 to 5" },
      { value: "6_plus", label: "6 or more" },
    ],
  },
  {
    id: "site",
    question: "Do you have your own website?",
    options: [
      { value: "none", label: "No, not yet" },
      { value: "agency", label: "Only a page on my agency's website" },
      { value: "old", label: "Yes, but it doesn't bring me sellers" },
      { value: "happy", label: "Yes, and I'm happy with it" },
    ],
  },
  {
    id: "when",
    question: "How soon do you want your new website?",
    options: [
      { value: "now", label: "As soon as possible" },
      { value: "month", label: "In the next month" },
      { value: "later", label: "In the next few months" },
      { value: "looking", label: "I'm just looking", out: "looking" },
    ],
  },
];

/** The answers as shown to the team, and why there is no call (null = qualified). */
export function judgeWebsiteLead(answers) {
  const picked = WEBSITE_QUESTIONS.map((q) => ({
    q: q.question,
    option: q.options.find((o) => o.value === answers[q.id]),
  }));
  // A candidate with no recent sales most likely can't carry the cost yet.
  const tooEarly = answers.ppra === "candidate" && answers.sold === "0" ? "early" : null;
  return {
    out: picked.map((p) => p.option?.out).find(Boolean) || tooEarly,
    fields: Object.fromEntries(picked.map((p) => [p.q, p.option?.label || ""])),
  };
}
