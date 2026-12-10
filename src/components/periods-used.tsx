"use client";
import { Caption } from "@/components/ui";
import { formatDate, formatRange } from "@/lib/time";

type Range = { start: string; end: string };
type Window = { key: "before" | "during" | "after"; dates?: string[] };

/**
 * D58: which recorded periods count in the comparison, with their dates, and every day with a confirmed
 * score behind each figure. Shown, not summarised: nothing here is a test of significance.
 */
export function PeriodsUsed({ periods, windows, labels, dateFormat }: {
  periods: Range[]; windows?: Window[]; labels: Record<Window["key"], string>; dateFormat: "MM/DD" | "DD/MM";
}) {
  if (!periods.length) return null;
  return (
    <div className="flex flex-col gap-1" data-testid="periods-used">
      <Caption>Periods used ({periods.length}): {periods.map((p) => formatRange(p.start, p.end, dateFormat)).join("; ")}</Caption>
      {windows?.filter((w) => w.dates?.length).map((w) => (
        <Caption key={w.key}>{labels[w.key]}, {w.dates!.length} days: {[...w.dates!].sort().map((d) => formatDate(d, dateFormat, false)).join(", ")}</Caption>
      ))}
    </div>
  );
}
