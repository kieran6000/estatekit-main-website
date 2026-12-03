import { useEffect } from "react";

/**
 * Turns on the funnel's dark theme for visitors who are most likely to be
 * squinting at a bright page: evening and night (21:00–05:59 their local
 * time), or anyone whose device is already set to dark.
 *
 * It adds `dark` to <html>, which the scoped `.funnel` CSS in index.css reads,
 * and removes it when the page unmounts — so the theme only ever applies while
 * a funnel page is on screen, never to the rest of the site.
 *
 * Runs client-side only, so prerendered HTML stays light and a night visitor
 * flips to dark on hydration.
 */
export function useNightMode() {
  useEffect(() => {
    // ?dark=1 / ?dark=0 (or theme=dark/light) forces it on or off — handy for
    // previewing during the day. Otherwise it's automatic.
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
      let prefersDark = false;
      try {
        prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
      } catch {
        /* matchMedia unavailable: fall back to the clock alone */
      }
      const hour = new Date().getHours();
      const night = hour >= 21 || hour < 6;
      on = night || prefersDark;
    }
    if (!on) return undefined;

    const el = document.documentElement;
    el.classList.add("dark");
    return () => el.classList.remove("dark");
  }, []);
}
