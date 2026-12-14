/**
 * Fixes the contact typos people actually make on the forms, built from the
 * misspelt domains found in real leads (gnail.com, gmail.co.za, gmail.xom,
 * meeb.co.za, harcouts.co.za...). Conservative on purpose: it only changes a
 * domain it is confident about, and leaves real look-alikes (ymail.com,
 * mail.com, live.co.za) alone.
 */

// Mail providers that live on exactly one domain: any close spelling of the
// name, with any short junk after it, is that domain.
const SINGLE_DOMAIN = {
  gmail: "gmail.com",
  googlemail: "googlemail.com",
  icloud: "icloud.com",
  outlook: "outlook.com",
  mweb: "mweb.co.za",
  webmail: "webmail.co.za",
  vodamail: "vodamail.co.za",
  telkomsa: "telkomsa.net",
  absamail: "absamail.co.za",
  iafrica: "iafrica.com",
  afrihost: "afrihost.co.za",
  lantic: "lantic.net",
};

// Providers with several real domains: fix the name, keep a real ending.
const MULTI_DOMAIN = {
  yahoo: ["com", "co.za", "co.uk", "ca", "co.in", "in", "co.nz", "com.au"],
  hotmail: ["com", "co.za", "co.uk"],
};

// Agency and SA domains common in our leads, matched as whole domains.
const KNOWN_DOMAINS = [
  "realestateservices.co.za",
  "propertycoza.co.za",
  "harcourts.co.za",
  "pamgolding.co.za",
  "expsouthafrica.co.za",
  "apexrealestate.co.za",
  "sothebysrealty.co.za",
  "engelvoelkers.com",
  "fineandcountry.com",
  "wakefields.co.za",
  "pelsergroup.co.za",
  "northpointrealty.co.za",
  "remaxliving.co.za",
];

// Real domains that sit one letter away from a provider above. Never touched.
const REAL = new Set([
  "ymail.com", "mail.com", "email.com", "xmail.com", "gmx.com", "gmx.net",
  "live.com", "live.co.za", "me.com", "msn.com", "aol.com", "qq.com",
  "rocketmail.com", "protonmail.com", "proton.me", "zoho.com",
  "inmail.co.za", "mailkzn.co.za", "executivemail.co.za", "telkom.co.za",
  "vodacom.co.za", "gminc.co.za",
]);

// First labels that look like a provider but are their own thing.
const NOT_A_PROVIDER = new Set(["mail", "email", "ymail", "xmail", "hmail", "live", "me"]);

// Endings that are obviously ".com" or ".co.za" mistyped.
const COM_TYPOS = new Set([
  "con", "xom", "vom", "cpm", "cim", "cvim", "comm", "coom", "ocm", "cmo",
  "c0m", "comn", "cpom", "clm", "colm", "cok", "vcom", "xcom",
]);
const COZA_TYPOS = new Set([
  "co.zq", "co.az", "co.zs", "co.xa", "co.zz", "co.zaa", "cp.za", "xo.za",
  "coza", "co.za.za", "c.za", "co.z",
]);

/** Edit distance where swapping two neighbours counts as one edit. */
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/** The single closest name within reach, or null if none or a tie. */
function closest(word, names, reach) {
  let best = null;
  let bestD = Infinity;
  let tie = false;
  for (const name of names) {
    const d = distance(word, name);
    if (d < bestD) {
      best = name;
      bestD = d;
      tie = false;
    } else if (d === bestD) {
      tie = true;
    }
  }
  return best && bestD <= reach && !tie ? best : null;
}

const reachFor = (name) => (name.length >= 8 ? 2 : name.length >= 5 ? 1 : 0);

function fixDomain(domain) {
  let d = domain
    .toLowerCase()
    .replace(/,/g, ".")
    .replace(/\.{2,}/g, ".")
    .replace(/^\.+|\.+$/g, "");
  if (REAL.has(d) || KNOWN_DOMAINS.includes(d)) return d;

  const [first, ...restParts] = d.split(".");
  const rest = restParts.join(".");

  if (!NOT_A_PROVIDER.has(first)) {
    // gmail-style: one domain, so the ending can be rebuilt outright.
    const singles = Object.keys(SINGLE_DOMAIN);
    let match = singles.find((n) => n === first);
    if (!match) {
      const near = closest(first, singles, 2);
      if (near && distance(first, near) <= reachFor(near)) match = near;
    }
    if (match && rest.length <= 9) return SINGLE_DOMAIN[match];

    // A misplaced dot in the ending: "gmailc.om", "gmailcom".
    for (const n of singles) {
      const extra = first.length - n.length;
      if (first.startsWith(n) && extra > 0 && extra <= 3 && rest.length <= 2) {
        return SINGLE_DOMAIN[n];
      }
    }
    // A mistyped "mweb": too short for general matching, so only with .co.za.
    if (/^(meeb|mwen|mewb|nweb|mwb)$/.test(first) && rest.startsWith("co")) return "mweb.co.za";

    // yahoo/hotmail: fix the name, keep a real ending.
    for (const [n, endings] of Object.entries(MULTI_DOMAIN)) {
      if (first === n || distance(first, n) <= 1) {
        const ending = endings.includes(rest) ? rest : COM_TYPOS.has(rest) || rest === "" ? "com" : COZA_TYPOS.has(rest) ? "co.za" : rest;
        return `${n}.${ending}`;
      }
    }
  }

  // Close spellings of agency domains we see often.
  const agency = closest(d, KNOWN_DOMAINS, d.length >= 14 ? 2 : 1);
  if (agency) return agency;

  // Generic endings, for any domain.
  if (COM_TYPOS.has(rest)) return `${first}.com`;
  for (const typo of COZA_TYPOS) {
    if (d.endsWith(`.${typo}`)) return `${d.slice(0, -typo.length - 1)}.co.za`;
  }
  return d;
}

/**
 * Returns the corrected email, or the input unchanged (trimmed) when there is
 * nothing it is sure about.
 */
export function fixEmail(input) {
  let email = String(input || "").trim().replace(/\s+/g, "").replace(/@{2,}/g, "@");
  if (!email) return email;

  // No "@" at all, but it ends in a provider we know: "kierangmail.com".
  if (!email.includes("@")) {
    const lower = email.toLowerCase();
    for (const dom of [...Object.values(SINGLE_DOMAIN), "yahoo.com", "hotmail.com"]) {
      if (lower.endsWith(dom) && lower.length - dom.length >= 2) {
        const local = email.slice(0, -dom.length).replace(/[.\-_]+$/, "");
        if (local.length >= 2) return `${local}@${dom}`;
      }
    }
    return email;
  }

  const at = email.lastIndexOf("@");
  const local = email.slice(0, at).replace(/\.+$/, "");
  const domain = email.slice(at + 1);
  if (!local || !domain) return email;
  return `${local}@${fixDomain(domain)}`;
}

/**
 * Normalises a phone number against the picked dialling code: drops the
 * trunk 0 people add after +27 ("+27 082..."), adds the code to a local
 * number ("0821234567"), and the "+" to one typed as "2782...".
 */
export function fixPhone(input, dial = "+27") {
  const raw = String(input || "").trim();
  const code = dial.replace(/\D/g, "");
  const digits = raw.replace(/\D/g, "");
  if (!digits || digits === code) return raw;

  let national = null;
  if (raw.startsWith("+") || raw.startsWith("00")) {
    const d = raw.startsWith("00") ? digits.slice(2) : digits;
    if (!d.startsWith(code)) return raw;
    national = d.slice(code.length);
    if (national.startsWith(code) && national.length - code.length >= 8) {
      national = national.slice(code.length);
    }
  } else if (digits.startsWith("0")) {
    national = digits;
  } else if (digits.startsWith(code) && digits.length - code.length >= 8) {
    national = digits.slice(code.length);
  } else {
    return raw;
  }

  national = national.replace(/^0+/, "");
  const fixed = `+${code} ${national}`;
  // Already correct: keep their own spacing.
  return raw.startsWith("+") && digits === fixed.replace(/\D/g, "") ? raw : fixed;
}
