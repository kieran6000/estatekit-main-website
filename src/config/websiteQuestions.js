/**
 * Qualifying questions for the website offer pop-up on /get-found. Separate
 * from qualifyingQuestions.js (the seller ads funnel) on purpose: this offer
 * has a different price and a different test. The aim is that anyone who gets a
 * call can afford the plan, wants it soon, and can decide.
 */
export const WEBSITE_PLANS = {
  google: { name: "Website + Google", monthly: "R899", yearMonthly: "R599", upfront: "R7,188" },
  website: { name: "Website", monthly: "R599", yearMonthly: "R299", upfront: "R3,588" },
};

/** `out` is the reason an answer ends without a call. */
export function websiteQuestions(planId) {
  const plan = WEBSITE_PLANS[planId];
  return [
    {
      id: "ppra",
      question: "Are you registered with the PPRA?",
      options: [
        { value: "principal", label: "Yes, I'm a principal" },
        { value: "full", label: "Yes, I'm a full status agent" },
        { value: "candidate", label: "I'm a candidate" },
        { value: "no", label: "No, I'm not registered", out: "ppra" },
      ],
    },
    {
      id: "sold",
      question: "How many homes have you sold in the last 12 months?",
      options: [
        { value: "0", label: "None yet" },
        { value: "1_3", label: "1 to 3" },
        { value: "4_10", label: "4 to 10" },
        { value: "11_plus", label: "11 or more" },
      ],
    },
    {
      id: "when",
      question: "When do you want your website live?",
      options: [
        { value: "now", label: "As soon as possible" },
        { value: "month", label: "In the next month" },
        { value: "later", label: "In the next few months" },
        { value: "looking", label: "I'm just looking", out: "looking" },
      ],
    },
    {
      id: "decider",
      question: "Who decides on this?",
      options: [
        { value: "me", label: "I do" },
        { value: "shared", label: "Me and a partner or principal" },
        { value: "other", label: "Someone else" },
      ],
    },
    {
      id: "pay",
      question: "Can you pay for the year upfront?",
      help: `${plan.name} is ${plan.yearMonthly} a month. That is ${plan.upfront} for 12 months. You only pay after you have seen your website.`,
      options: [
        { value: "now", label: "Yes, I'm ready to pay upfront" },
        { value: "30_days", label: "Yes, within the next 30 days" },
        { value: "monthly", label: `No, but I can pay ${plan.monthly} month to month`, out: "monthly" },
        { value: "no", label: "No, not right now", out: "budget" },
      ],
    },
  ];
}

/** The answers as shown to the team, and why there is no call (null = qualified). */
export function judgeWebsiteLead(planId, answers) {
  const picked = websiteQuestions(planId).map((q) => ({
    q: q.question,
    option: q.options.find((o) => o.value === answers[q.id]),
  }));
  // "Month to month" is a sale without a call, so any harder no wins over it.
  const outs = picked.map((p) => p.option?.out).filter(Boolean);
  return {
    out: outs.find((o) => o !== "monthly") || outs[0] || null,
    fields: Object.fromEntries(picked.map((p) => [p.q, p.option?.label || ""])),
  };
}
