import { useEffect } from "react";

/**
 * Funnel theme by time of day:
 *   - 07:00–20:59 (local): light for everyone, no exceptions.
 *   - 21:00–06:59 (local): follow the visitor's device (dark only if their OS
 *     is set to dark; otherwise still light).
 *
 * It adds `dark` to <html>, which the scoped `.funnel` CSS in index.css reads,
 * and removes it when the page unmounts — so the theme only ever applies while
 * a funnel page is on screen, never to the rest of the site. (The booking/apply
 * embed itself stays light regardless, via .ek-embed-light.)
 *
 * Runs client-side only, so prerendered HTML stays light and a night visitor on
 * a dark device flips on hydration.
 */
export function useNightMode() {
  useEffect(() => {
    // ?dark=1 / ?dark=0 (or theme=dark/light) forces it on or off — handy for
    // previewing. Otherwise it's automatic per the rule above.
    let forced = null;
    try {
      const q = new URLSearchParams(window.location.search);
      forced = q.get("dark") ?? q.get("theme");
    } catch {
      /* no search params available */
    }
    if (forced === "0" || forced === "light") return undefined;

    let on = forced === "1" || forced === "dark";
    if (!on) {
      const hour = new Date().getHours();
      const evening = hour >= 21 || hour < 7; // 9pm–7am
      if (evening) {
        try {
          on = Boolean(
            window.matchMedia?.("(prefers-color-scheme: dark)").matches,
          );
        } catch {
          /* matchMedia unavailable: stay light */
        }
      }
      // 7am–9pm: on stays false → light for everyone.
    }
    if (!on) return undefined;

    const el = document.documentElement;
    el.classList.add("dark");
    return () => el.classList.remove("dark");
  }, []);
}
