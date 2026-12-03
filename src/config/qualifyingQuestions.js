/**
 * Qualifying quiz shown before the booking embed on /pitch.
 *
 * Tuned for volume: the only answer that blocks the calendar outright is the
 * one that makes a lead genuinely unserviceable — a practitioner who is not
 * PPRA-registered cannot legally earn commission, so the offer can't help them
 * no matter how motivated they are. Everything else only moves the score,
 * which rides along to Discord so the sales team knows who to call first.
 */

export const QUALIFYING_QUESTIONS = [
  {
    id: "ppra_status",
    question: "Are you registered with the PPRA?",
    help: "We can only run ads for registered practitioners.",
    placeholder: "Choose your status",
    options: [
      { value: "principal_ffc", label: "Yes — Principal", points: 30 },
      { value: "full_ffc", label: "Yes — Full Status", points: 30 },
      { value: "candidate", label: "I'm a Candidate", points: 18 },
      { value: "ffc_pending", label: "My FFC expired or is renewing", points: 0, disqualifies: true },
      {
        value: "not_registered",
        label: "No, I'm not registered",
        points: 0,
        disqualifies: true,
      },
    ],
  },
  {
    id: "candidate_budget",
    showIf: { id: "ppra_status", value: "candidate" },
    question: "What is your average monthly commission right now?",
    help: "Roughly is fine. It just helps us check the numbers will work for you.",
    placeholder: "Choose a range",
    options: [
      { value: "under_5k", label: "Under R5,000", points: 0, disqualifies: true },
      { value: "5k_10k", label: "R5,000 – R10,000", points: 0, disqualifies: true },
      { value: "10k_25k", label: "R10,000 – R25,000", points: 7, disqualifies: true },
      { value: "25k_50k", label: "R25,000 – R50,000", points: 12 },
      { value: "50k_plus", label: "R50,000+", points: 15 },
    ],
  },
  {
    id: "transactions",
    question: "How many homes have you sold in the last 6 months?",
    help: "Your own sales in the last 6 months. A rough number is fine.",
    placeholder: "Choose a range",
    options: [
      { value: "0_2", label: "0 – 2", points: 8 },
      { value: "3_5", label: "3 – 5", points: 16 },
      { value: "6_plus", label: "6 or more", points: 25 },
    ],
  },
  {
    id: "target_city",
    type: "text",
    question: "What city do you work in?",
    help: "Where would you like more listings? We check your area is still open.",
    placeholder: "e.g. Cape Town, Johannesburg",
    points: 0,
  },
];

/**
 * Finds a specific answer in a scoreAnswers breakdown by question ID.
 * Use this instead of breakdown[n] — the index shifts when conditional
 * questions are present or absent.
 */
export function findBreakdownAnswer(breakdown, questionId) {
  const q = QUALIFYING_QUESTIONS.find((q) => q.id === questionId);
  if (!q) return undefined;
  return breakdown.find((b) => b.question === q.question)?.answer;
}

/** Questions whose showIf condition is satisfied by the current answer map. */
export function visibleQuestions(answers) {
  return QUALIFYING_QUESTIONS.filter(
    (q) => !q.showIf || answers[q.showIf.id] === q.showIf.value,
  );
}

export const MAX_RAW_SCORE = QUALIFYING_QUESTIONS.reduce(
  (total, q) =>
    total + (q.type === "text" ? q.points : Math.max(...q.options.map((o) => o.points))),
  0,
);

/**
 * Floor for reaching the calendar. Deliberately low — it exists only to catch
 * the bottom of the barrel (an unsupervised candidate, no deals, no timeline).
 * A licensed agent clears it even with weak answers elsewhere.
 */
export const QUALIFY_THRESHOLD = 45;

/**
 * Scores a full or partial answer map.
 * @param {Record<string, string>} answers - question id -> option value, or
 *   the typed string for a text question
 */
export function scoreAnswers(answers) {
  let raw = 0;
  let disqualified = false;
  const breakdown = [];

  for (const question of QUALIFYING_QUESTIONS) {
    const value = answers[question.id];
    if (!value) continue;

    if (question.type === "text") {
      raw += question.points;
      breakdown.push({ question: question.question, answer: value });
      continue;
    }

    const option = question.options.find((o) => o.value === value);
    if (!option) continue;

    raw += option.points;
    if (option.disqualifies) disqualified = true;
    breakdown.push({ question: question.question, answer: option.label });
  }

  const score = Math.round((raw / MAX_RAW_SCORE) * 100);

  return {
    raw,
    score,
    disqualified,
    qualified: !disqualified && score >= QUALIFY_THRESHOLD,
    breakdown,
    band: disqualified
      ? "DISQUALIFIED"
      : score >= 80
        ? "HOT"
        : score >= 60
          ? "WARM"
          : score >= QUALIFY_THRESHOLD
            ? "QUALIFIED"
            : "LOW",
  };
}
