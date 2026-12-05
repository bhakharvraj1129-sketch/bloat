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
      <ul className="grid grid-cols-3 gap-1 border-b border-edge">
        {VIEWS.map(view => {
          const active = view.id === current;
          return <li key={view.id} className="min-w-0">
            <Link href={view.href} data-press aria-current={active ? "page" : undefined}
              className={`relative flex min-h-11 select-none items-center justify-center px-2 text-center text-sm font-semibold no-underline ${active ? "text-brand-text" : "text-ink-muted hover:text-ink"}`}>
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
