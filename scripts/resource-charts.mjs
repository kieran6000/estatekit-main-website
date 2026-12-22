/**
 * Draws the charts used in the resource guides as static SVG files in
 * content/resources/images. Run with `node scripts/resource-charts.mjs`
 * after updating the numbers below; the guides pick the files up on the next
 * build.
 *
 * Every chart is 640 wide with large type, so it still reads when a phone
 * scales it down to about 350px.
 *
 * Where the numbers come from (pulled 12 November 2026):
 *   COST_BY_AREA  Meta Ads Manager, seller campaigns only, 1 June to
 *                 11 November 2026, one agent per area.
 *   ARRIVALS      Supabase `leads`, seller cohort, created_at in South African
 *                 time. 2,247 leads, 28 June to 11 December 2026.
 *   STAGES        The same cohort's stage in the dashboard (what agents logged).
 *   TIMELINE      The same leads' answer to "how soon would you sell?"
 *                 (1,451 answered).
 *   HOT_BY_REASON The same leads, share answering ASAP or 1 to 3 months,
 *                 grouped by their reason for selling. Reasons with fewer
 *                 than 45 answers are left out.
 *   CALL_SPEED    Calls agents logged in the dashboard: leads called within
 *                 24 hours (46 of 263 booked) against called later (8 of 92).
 *   FIVE_ADS      Meta Ads Manager, one Boksburg seller campaign, cost per
 *                 lead for five ads. The two dearest were switched off.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "content", "resources", "images");

const BRAND = "#0086ff";
const MUTED = "#b8dcff";
const GREY = "#cbd5e1";
const INK = "#0f172a";
const INK_2 = "#475569";
const INK_3 = "#64748b";
const GRID = "#cbd5e1";
const FONT = "Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif";

const W = 640;
const PAD = 28;
const INNER = W - PAD * 2;
const FS = { title: 36, sub: 22, label: 26, value: 28, note: 20, source: 18 };
const FILL = { hot: BRAND, mute: MUTED, grey: GREY };

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Rough text width in px. Deliberately on the wide side so wraps never clip. */
function tw(text, size, bold = false) {
  let em = 0;
  for (const c of String(text)) {
    if ("iljI.,:;'|!()[]’ ".includes(c)) em += 0.32;
    else if ("mwMW%@".includes(c)) em += 0.95;
    else if (c >= "A" && c <= "Z") em += 0.7;
    else if (c >= "0" && c <= "9") em += 0.6;
    else em += 0.56;
  }
  return em * size * (bold ? 1.08 : 1);
}

function wrap(text, size, maxW, bold = false) {
  const lines = [];
  let line = "";
  for (const word of String(text).split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && tw(next, size, bold) > maxW) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Wraps into the fewest lines, then evens them out so no line is a lone word. */
function wrapBalanced(text, size, maxW, bold = false) {
  const greedy = wrap(text, size, maxW, bold);
  if (greedy.length < 2) return greedy;
  let lo = tw(text, size, bold) / greedy.length;
  let hi = maxW;
  while (hi - lo > 2) {
    const mid = (lo + hi) / 2;
    if (wrap(text, size, mid, bold).length <= greedy.length) hi = mid;
    else lo = mid;
  }
  return wrap(text, size, hi, bold);
}

/** Rounded only at the data end. */
function bar(x0, y, w, h, fill) {
  const r = Math.min(6, w / 2, h / 2);
  return `<path d="M${x0} ${y}h${w - r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - r}z" fill="${fill}"/>`;
}

/** Title and subtitle; returns the markup and the y where the chart can start. */
function header(title, subtitle) {
  const parts = [];
  let y = 24;
  for (const line of wrapBalanced(title, FS.title, INNER, true)) {
    y += FS.title + 6;
    parts.push(`<text x="${PAD}" y="${y}" font-size="${FS.title}" font-weight="700" fill="${INK}">${esc(line)}</text>`);
  }
  if (subtitle) {
    y += 10;
    for (const line of wrapBalanced(subtitle, FS.sub, INNER)) {
      y += FS.sub + 6;
      parts.push(`<text x="${PAD}" y="${y}" font-size="${FS.sub}" fill="${INK_2}">${esc(line)}</text>`);
    }
  }
  return { parts, y: y + 30 };
}

function footer(y, source) {
  const parts = [];
  let cy = y + 6;
  if (source) {
    for (const line of wrap(source, FS.source, INNER)) {
      cy += FS.source + 6;
      parts.push(`<text x="${PAD}" y="${cy}" font-size="${FS.source}" fill="${INK_3}">${esc(line)}</text>`);
    }
  }
  cy += FS.source + 8;
  parts.push(`<text x="${W - PAD}" y="${cy}" font-size="${FS.source}" font-weight="700" fill="${INK_3}" text-anchor="end">estatekit.co</text>`);
  return { parts, y: cy + 22 };
}

function write(file, title, H, body) {
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}" role="img" aria-label="${esc(title)}">`,
    `<title>${esc(title)}</title>`,
    `<rect width="${W}" height="${H}" fill="#ffffff"/>`,
    ...body,
    "</svg>",
  ].join("\n");
  writeFileSync(join(OUT, file), svg);
  console.log(`  wrote content/resources/images/${file}`);
}

/**
 * Horizontal bars, each row a label line above its bar.
 * rows: [{ label, value, text, note?, tone: "hot" | "mute" | "grey", tag? }]
 * average: { value, label } draws a dashed vertical line over the bars.
 */
function hbar({ file, title, subtitle, rows, source, max, average }) {
  const head = header(title, subtitle);
  const valueW = 132;
  const plotW = INNER - valueW;
  const scale = plotW / (max ?? Math.max(...rows.map((r) => r.value)));
  const rowH = 96;
  const labelH = 36;
  const barH = 36;
  const top = head.y + (average ? 40 : 0);

  const body = [...head.parts];
  const texts = [];
  const lineX = average ? PAD + average.value * scale : null;
  const halo = 'stroke="#ffffff" stroke-width="7" paint-order="stroke" stroke-linejoin="round"';

  rows.forEach((r, i) => {
    const y = top + i * rowH;
    const w = Math.max(4, r.value * scale);
    body.push(bar(PAD, y + labelH, w, barH, FILL[r.tone]));
    texts.push(`<text x="${PAD}" y="${y + 24}" font-size="${FS.label}" font-weight="600" fill="${INK}" ${halo}>${esc(r.label)}</text>`);
    const side = [r.tag, r.note].filter(Boolean).join("  ·  ");
    if (side) {
      texts.push(`<text x="${W - PAD}" y="${y + 24}" font-size="${FS.note}" fill="${INK_3}" text-anchor="end" ${halo}>${esc(side)}</text>`);
    }
    // A value that would sit on the average line moves to its right.
    let tx = PAD + w + 12;
    if (lineX !== null && tx < lineX + 8 && tx + tw(r.text, FS.value, true) > lineX - 8) tx = lineX + 16;
    texts.push(
      `<text x="${tx}" y="${y + labelH + 27}" font-size="${FS.value}" font-weight="700" fill="${INK}" ${halo}>${esc(r.text)}</text>`,
    );
  });

  const plotBottom = top + rows.length * rowH - (rowH - labelH - barH);

  if (average) {
    // Drawn in pieces that skip each row's label line, so it never crosses text.
    const seg = (y1, y2) =>
      `<line x1="${lineX}" y1="${y1}" x2="${lineX}" y2="${y2}" stroke="${INK}" stroke-width="3" stroke-dasharray="9 7"/>`;
    body.push(seg(top - 10, top + 2));
    rows.forEach((_, i) => {
      const y = top + i * rowH;
      body.push(seg(y + 34, i === rows.length - 1 ? plotBottom + 4 : y + rowH + 2));
    });
    body.push(
      `<text x="${lineX}" y="${top - 18}" font-size="${FS.label - 2}" font-weight="700" fill="${INK}" text-anchor="middle">${esc(average.label)}</text>`,
    );
  }
  body.push(...texts);

  const foot = footer(plotBottom + 14, source);
  body.push(...foot.parts);
  write(file, title, foot.y, body);
}

/**
 * Vertical columns in time order.
 * cols: [{ top, bottom, value, text, tone }] with a two-line label under each.
 */
function columns({ file, title, subtitle, cols, source }) {
  const head = header(title, subtitle);
  const slot = INNER / cols.length;
  const colW = slot * 0.72;
  const maxH = 300;
  const valueGap = 44;
  const baseY = head.y + valueGap + maxH;
  const peak = Math.max(...cols.map((c) => c.value));

  const body = [...head.parts];
  body.push(`<line x1="${PAD}" y1="${baseY}" x2="${W - PAD}" y2="${baseY}" stroke="${GRID}" stroke-width="2"/>`);

  cols.forEach((c, i) => {
    const h = Math.max(4, (c.value / peak) * maxH);
    const cx = PAD + slot * i + slot / 2;
    const x = cx - colW / 2;
    const r = 6;
    body.push(
      `<path d="M${x} ${baseY}v-${h - r}a${r} ${r} 0 0 1 ${r} -${r}h${colW - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - r}z" fill="${FILL[c.tone]}"/>`,
      `<text x="${cx}" y="${baseY - h - 12}" font-size="${FS.value}" font-weight="700" fill="${INK}" text-anchor="middle">${esc(c.text)}</text>`,
      `<text x="${cx}" y="${baseY + 32}" font-size="${FS.label - 2}" font-weight="600" fill="${INK}" text-anchor="middle">${esc(c.top)}</text>`,
      `<text x="${cx}" y="${baseY + 58}" font-size="${FS.label - 2}" font-weight="600" fill="${INK}" text-anchor="middle">${esc(c.bottom)}</text>`,
    );
  });

  const foot = footer(baseY + 70, source);
  body.push(...foot.parts);
  write(file, title, foot.y, body);
}

// ── Data ────────────────────────────────────────────────────────────────────

const COST_BY_AREA = [
  { area: "Durban", cpl: 5.12, leads: 1273 },
  { area: "Pietermaritzburg", cpl: 6.78, leads: 196 },
  { area: "Pretoria", cpl: 10.67, leads: 449 },
  { area: "Boksburg", cpl: 13.0, leads: 687 },
  { area: "Cape Town", cpl: 17.79, leads: 471 },
  { area: "Centurion", cpl: 19.59, leads: 117 },
  { area: "Midrand", cpl: 38.88, leads: 186 },
];
const AVERAGE_CPL = 11.68; // R39,476 spent / 3,379 leads, all seven together

// [two-line label top, bottom, count]
const ARRIVALS = [
  ["12am", "–6am", 166],
  ["6am", "–9am", 294],
  ["9am", "–12pm", 346],
  ["12pm", "–3pm", 394],
  ["3pm", "–6pm", 361],
  ["6pm", "–9pm", 420],
  ["9pm", "–12am", 266],
];

// Where each seller lead sits in the agent's dashboard. Supabase `leads`,
// seller cohort, 2,247 leads, 28 June to 11 December 2026. Stage reflects only
// what agents logged, so "New Lead" includes leads worked off-system.
const STAGES = [
  ["New Lead (not yet worked)", 1233, "hot"],
  ["Contacted", 283, "grey"],
  ["No answer", 249, "grey"],
  ["Lost", 310, "grey"],
  ["Invalid number", 71, "grey"],
  ["Booked an appointment", 71, "grey"],
  ["Mandate signed", 28, "grey"],
];
const STAGE_TOTAL = 2247;

const TIMELINE = [
  ["As soon as possible", 253, "hot"],
  ["1 to 3 months", 217, "hot"],
  ["3 to 6 months", 198, "mute"],
  ["6 to 12 months", 196, "mute"],
  ["12 months or more", 61, "mute"],
  ["Not sure yet", 507, "mute"],
  ["Not planning to sell", 19, "mute"],
];

const HOT_BY_REASON = [
  ["Relocating", 40.3, 273],
  ["Financial reasons", 39.4, 94],
  ["Inherited property", 28.3, 46],
  ["Retirement", 27.5, 80],
  ["Upgrading", 24.1, 145],
  ["Downsizing", 22.8, 232],
  ["Just curious", 19.2, 52],
];

const CALL_SPEED = [
  ["Called within 24 hours", 17.5, "hot"],
  ["Called later", 8.7, "grey"],
];

const FIVE_ADS = [
  ["Ad 1", 8.19, true],
  ["Ad 2", 11.33, true],
  ["Ad 3", 15.07, true],
  ["Ad 4", 66.48, false],
  ["Ad 5", 92.74, false],
];

// ── Charts ──────────────────────────────────────────────────────────────────

const rand = (n) => `R${n.toFixed(2)}`;
const pct = (n, total) => `${((100 * n) / total).toFixed(0)}%`;

hbar({
  file: "chart-cost-per-lead-by-area.svg",
  title: "Six of seven areas paid under R20 a lead",
  subtitle: "Cost per lead on Facebook and Instagram, seller campaigns, June to November 2026",
  rows: COST_BY_AREA.map((r) => ({
    label: r.area,
    value: r.cpl,
    text: rand(r.cpl),
    note: `${r.leads.toLocaleString("en-US")} leads`,
    tone: r.cpl < 20 ? "hot" : "grey",
  })),
  max: 40,
  average: { value: AVERAGE_CPL, label: `Average ${rand(AVERAGE_CPL)}` },
  source: "Source: EstateKit client ad accounts, 3,379 seller leads",
});

const arrivalTotal = ARRIVALS.reduce((s, [, , n]) => s + n, 0);
const arrivalPeak = Math.max(...ARRIVALS.map(([, , n]) => n));
columns({
  file: "chart-when-seller-leads-arrive.svg",
  title: "The busiest 3 hours start at 6pm",
  subtitle: "Time of day each lead filled in the form, South African time",
  cols: ARRIVALS.map(([top, bottom, n]) => ({
    top,
    bottom,
    value: n,
    text: pct(n, arrivalTotal),
    tone: n === arrivalPeak ? "hot" : "mute",
  })),
  source: `Source: EstateKit dashboard, ${arrivalTotal.toLocaleString("en-US")} seller leads, June to December 2026`,
});

hbar({
  file: "chart-seller-lead-stages.svg",
  title: "More than half were never worked",
  subtitle: "Stage in the agent's dashboard, June to December 2026",
  rows: STAGES.map(([label, n, tone]) => ({
    label,
    value: n,
    text: pct(n, STAGE_TOTAL),
    note: n.toLocaleString("en-US"),
    tone,
  })),
  source: "Source: EstateKit dashboard, 2,247 seller leads. Stage is what agents logged.",
});

const timelineTotal = TIMELINE.reduce((s, [, n]) => s + n, 0);
hbar({
  file: "chart-how-soon-sellers-would-sell.svg",
  title: "1 in 3 plans to sell within 3 months",
  subtitle: "Asked on the lead form: “If the valuation is good, how soon would you sell?”",
  rows: TIMELINE.map(([label, n, tone]) => ({ label, value: n, text: pct(n, timelineTotal), tone })),
  source: `Source: EstateKit dashboard, ${timelineTotal.toLocaleString("en-US")} seller leads who answered`,
});

hbar({
  file: "chart-urgency-by-reason.svg",
  title: "Who wants to sell soonest",
  subtitle: "Share planning to sell within 3 months, by reason for selling",
  rows: HOT_BY_REASON.map(([label, p, n], i) => ({
    label,
    value: p,
    text: `${p.toFixed(0)}%`,
    note: `of ${n}`,
    tone: i < 2 ? "hot" : "mute",
  })),
  max: 50,
  source: "Source: EstateKit dashboard, seller leads who answered both questions",
});

hbar({
  file: "chart-call-same-day.svg",
  title: "Call the same day, book twice as many",
  subtitle: "Share of seller leads that became a booked appointment",
  rows: CALL_SPEED.map(([label, p, tone]) => ({ label, value: p, text: `${p}%`, tone })),
  max: 20,
  source: "Calls agents logged: 46 of 263 and 8 of 92. A small sample.",
});

hbar({
  file: "chart-same-suburb-five-ads.svg",
  title: "Same suburb, same offer. The ad changed the price.",
  subtitle: "Cost per seller lead for five ads in one Boksburg campaign",
  rows: FIVE_ADS.map(([label, cpl, kept]) => ({
    label,
    value: cpl,
    text: rand(cpl),
    tag: kept ? "" : "switched off",
    tone: kept ? "hot" : "grey",
  })),
  max: 95,
  source: "Source: Meta Ads Manager, one Boksburg seller campaign",
});
