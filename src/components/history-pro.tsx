"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type ProHistoryData = {
  seven_day_average: { available: true; value: number; label: string } | { available: false; days: number; needed: number };
  your_usual?: { available: true; value: number } | { available: false; confirmed_days: number; needed: number };
  hide_charts?: boolean;
  experiments_offered?: boolean;
  context?: Array<{ from: string; to: string; kind: string }>;
};

/** Pro links under History's picture: the reports that work from the same days. */
export function ReportLinks({ data }: { data: ProHistoryData }) {
  const links = [["/insights", "Possible triggers"], ["/journey", "Your journey"], ["/report", "Weekly report"], ...(data.experiments_offered === false ? [] : [["/experiments", "Experiments"]])];
  return (
    <nav aria-label="Reports" className="@container"><div className="grid grid-cols-2 gap-2 @max-[20rem]:grid-cols-1">
      {links.map(([href, label]) => (
        <Link key={href} href={href!} prefetch={href === "/journey" || href === "/report" ? false : undefined} data-press className="flex min-h-14 min-w-0 items-center justify-between gap-2 rounded-[16px] bg-surface px-4 font-semibold text-ink no-underline shadow-card hover:shadow-lift [overflow-wrap:anywhere]">
          {label}<ChevronRight size={18} strokeWidth={2} className="shrink-0 text-ink-faint" aria-hidden />
        </Link>
      ))}
    </div></nav>
  );
}
