"use client";
import { useSyncExternalStore } from "react";
import { MOTION_KEY } from "@/lib/motion";

export { MOTION_KEY };

// "Reduce motion" chosen in You, kept on this device only (no health data). It can only take motion away:
// motion is off when the device asks for less OR this setting is on; the app never turns motion back on
// against the device. The choice is set on <html data-motion="reduce"> before the first paint (layout.tsx),
// where the global CSS rules, Motion, Recharts, AutoAnimate and GSAP all read it.

const listeners = new Set<() => void>();

/** True when this device has the app's own Reduce motion setting on. */
export function appReducesMotion(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.motion === "reduce";
}

export function setAppReducesMotion(on: boolean) {
  const root = document.documentElement;
  if (on) root.dataset.motion = "reduce";
  else delete root.dataset.motion;
  try {
    if (on) localStorage.setItem(MOTION_KEY, "reduce");
    else localStorage.removeItem(MOTION_KEY);
  } catch {
    // Storage blocked (private window): the setting still applies until the page is closed.
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const q = window.matchMedia("(prefers-reduced-motion: reduce)");
  q.addEventListener("change", cb);
  return () => { listeners.delete(cb); q.removeEventListener("change", cb); };
}

function deviceReduces(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Live: true when the device asks for less motion or the app setting is on. Server and first paint: false. */
export function useReduceMotion(): boolean {
  return useSyncExternalStore(subscribe, () => deviceReduces() || appReducesMotion(), () => false);
}

/** Live: the app setting alone (for the switch in You). */
export function useAppReducesMotion(): boolean {
  return useSyncExternalStore(subscribe, appReducesMotion, () => false);
}

/** Live: the device setting alone (so You can say when the device already keeps motion off). */
export function useDeviceReducesMotion(): boolean {
  return useSyncExternalStore(subscribe, deviceReduces, () => false);
}
