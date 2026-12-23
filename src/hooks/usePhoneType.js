import { useSyncExternalStore } from "react";

const noChanges = () => () => {};

function detect() {
  const ua = navigator.userAgent;
  // iPads say they are Macs, but Macs have no touch screen.
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "ios" : "android";
}

/** "ios" for people on an iPhone or iPad, "android" for everyone else. */
export function usePhoneType() {
  return useSyncExternalStore(noChanges, detect, () => "android");
}
