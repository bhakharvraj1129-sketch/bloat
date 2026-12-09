// Motion tokens for code (Motion, GSAP, Recharts). They mirror --dur-* and --ease-out in
// src/app/globals.css, the one tokens file. Owner's rules (27 Nov 2026): a tap answers within
// 150ms, overlays take 250ms, nothing takes longer than 400ms, no bounce, nothing delays the user.

/** The device-only key for Reduce motion chosen in You (read before the first paint in layout.tsx). */
export const MOTION_KEY = "bb-motion";

/** Seconds, for Motion and GSAP. */
export const DUR = { press: 0.12, fast: 0.15, base: 0.25, slow: 0.4 } as const;
/** Milliseconds, for Recharts and AutoAnimate. */
export const DUR_MS = { press: 120, fast: 150, base: 250, slow: 400 } as const;
/** Ease-out with no overshoot (cubic-bezier(0.2, 0, 0, 1)). */
export const EASE_OUT = [0.2, 0, 0, 1] as const;
/** The same curve as GSAP and CSS understand it. */
export const EASE_OUT_CSS = "cubic-bezier(0.2, 0, 0, 1)";

/**
 * True when motion should be off: the device asks for less motion, or Reduce motion is on in You (set on
 * <html data-motion="reduce">). Then nothing moves, it just appears. React code uses useReduceMotion()
 * from src/lib/client/motion-pref.ts, which follows changes live.
 */
export function reducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.motion === "reduce") return true;
  return !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Selection moves (a sliding marker, a pill, the week strip's ring). Full redesign (9 Dec 2026): this was a spring
 * with stiffness 380 and damping 30, which overshoots its target by about 2% (damping ratio 0.77). The motion rules
 * allow no overshoot, so it is now a plain ease-out over the base duration. The name is kept for its callers.
 */
export const SELECTION_SPRING = { type: "tween", duration: DUR.base, ease: EASE_OUT } as const;
