"use client";
// Patterns' three views as one sliding switch (design v3, D43). Each is its own page; the switch is a set of
// links, so Back and sharing a page work as before. The current one is marked for screen readers too.
import Link from "next/link";
import { motion } from "motion/react";
import { useReduceMotion } from "@/lib/client/motion-pref";

const VIEWS = [
  { id: "triggers", href: "/insights", label: "Possible triggers" },
  { id: "journey", href: "/journey", label: "Your journey" },
  { id: "report", href: "/report", label: "Weekly report" },
] as const;

export function PatternsNav({ current }: { current: (typeof VIEWS)[number]["id"] }) {
  const reduceMotion = useReduceMotion();
  return (
    <nav aria-label="Patterns" className="-mx-1 overflow-x-auto px-1 pb-1">
      <ul className="flex w-max min-w-full gap-0.5 rounded-pill bg-subtle p-[3px]">
        {VIEWS.map((v) => {
          const on = v.id === current;
          return (
            <li key={v.id} className="flex-1">
              <Link href={v.href} data-press aria-current={on ? "page" : undefined}
                className={`relative flex min-h-11 items-center justify-center whitespace-nowrap rounded-pill px-2.5 text-[0.8125rem] font-semibold no-underline min-[420px]:px-4 min-[420px]:text-[0.9375rem] ${on ? "text-ink" : "text-ink-muted hover:text-ink"}`}>
                {on && <motion.span layoutId={reduceMotion ? undefined : "patterns-view"} transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.2, 0, 0, 1] }} className="absolute inset-0 rounded-pill bg-surface shadow-card" />}
                <span className="relative">{v.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
