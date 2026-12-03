"use client";
import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { useReduceMotion } from "@/lib/client/motion-pref";

/**
 * Tells every Motion animation about Reduce motion, from the device or from You. With either one on,
 * Motion skips movement ("always"); otherwise it still follows the device ("user"). Components that set
 * their own durations also read useReduceMotion(), so nothing waits on an animation that does not play.
 */
export function MotionPrefs({ children }: { children: ReactNode }) {
  const reduce = useReduceMotion();
  return <MotionConfig reducedMotion={reduce ? "always" : "user"}>{children}</MotionConfig>;
}
