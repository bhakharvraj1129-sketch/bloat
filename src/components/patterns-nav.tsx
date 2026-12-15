"use client";

import Link from "next/link";
import { Slider } from "@/components/ui";

const VIEWS = [
  { id: "triggers", href: "/insights", label: "Patterns" },
  { id: "journey", href: "/journey", label: "Your journey" },
  { id: "report", href: "/reports", label: "Reports" },
] as const;

/**
 * The three analysis destinations on the reference's segmented track (Silver, 15 Dec 2026). They stay links, so each
 * has its own address; the black marker sits under the current one.
 */
export function PatternsNav({ current }: { current: (typeof VIEWS)[number]["id"] }) {
  return (
    <nav aria-label="Analysis destinations" className="insight-destinations s-seg s-segnav">
      <Slider index={VIEWS.findIndex((v) => v.id === current)} count={VIEWS.length} />
      <ul>
        {VIEWS.map((view) => (
          <li key={view.id}>
            <Link href={view.href} data-press aria-current={view.id === current ? "page" : undefined}>{view.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
