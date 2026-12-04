// Themed via CSS variables (index.css) so the choices flip with night mode.
const INK = "var(--ek-ink)";
const LINE = "var(--ek-line)";
const BLUE = "#1C64F2";

/**
 * One-tap choices as full-width cards.
 *
 * A dropdown is two taps (open, then pick) and hides the options until opened;
 * these show every choice immediately. Each option is a big, obviously
 * clickable row — a generous tap target with a clear hover and a filled
 * selected state — rather than a cramped radio-and-label.
 */
export default function RadioField({ options, value, onChange, invalid }) {
  return (
    <div
      role="radiogroup"
      className={`flex flex-col gap-2 ${invalid ? "rounded-lg p-0.5 ring-1 ring-red-400" : ""}`}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className="flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors hover:bg-[#F3F4F6]"
            style={{
              color: INK,
              borderColor: active ? BLUE : LINE,
              background: active ? "rgba(28,100,242,0.06)" : undefined,
            }}
          >
            <span
              className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition-colors"
              style={{ borderColor: active ? BLUE : "#9ca3af" }}
            >
              {active && (
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: BLUE }}
                />
              )}
            </span>
            <span className="flex-1 leading-snug">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
