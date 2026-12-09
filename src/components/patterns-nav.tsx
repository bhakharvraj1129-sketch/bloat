"use client";

import Link from "next/link";
import { LayoutGroup, m } from "motion/react";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { SELECTION_SPRING } from "@/lib/motion";

const VIEWS = [
  { id: "triggers", href: "/insights", label: "Patterns" },
  { id: "journey", href: "/journey", label: "Your journey" },
  { id: "report", href: "/reports", label: "Reports" },
] as const;

export function PatternsNav({ current }: { current: (typeof VIEWS)[number]["id"] }) {
  const reduced = useReduceMotion();
  return <LayoutGroup id="analysis-destinations">
    <nav aria-label="Analysis destinations" className="insight-destinations">
      {/* Full redesign (9 Dec 2026): the three destinations sit on one quiet track with a raised thumb, the same look
          as every other switch (prototype D43). They stay links, so each has its own address. */}
      <ul className="insight-track grid grid-cols-3 gap-1">
        {VIEWS.map(view => {
          const active = view.id === current;
          return <li key={view.id} className="min-w-0">
            <Link href={view.href} data-press aria-current={active ? "page" : undefined}
              className={`relative isolate flex min-h-11 select-none items-center justify-center rounded-[.6875rem] px-2 text-center text-sm font-semibold no-underline ${active ? "text-ink" : "text-ink-muted hover:text-ink"}`}>
              {active && <m.span aria-hidden="true" className="insight-underline" layoutId={reduced ? undefined : "destination"}
                transition={SELECTION_SPRING} />}
              {view.label}
            </Link>
          </li>;
        })}
      </ul>
    </nav>
  </LayoutGroup>;
}
