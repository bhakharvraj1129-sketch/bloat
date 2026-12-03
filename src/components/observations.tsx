"use client";

import Link from "next/link";
import { Caption } from "./ui";
import { ComparisonValues, Evidence } from "./evidence";
import { TableView, useChartsHidden } from "./chart-kit";
import { signed } from "./pro";
import { halvesState, usuallyWith, type BalloonSource, type CoOccurrence } from "@/lib/balloons";
import { HALVES_SENTENCE, daysWord } from "@/lib/wording";

type Observation = BalloonSource & {
  section?: string;
  confounding_note: string | null;
  your_suspicion: boolean;
  experiment: { key: string; name: string } | null;
  mostly_days: number;
  recalled_days: number;
};

export function Observations({ results, pairs, line, coverage }: {
  results: Observation[]; pairs: CoOccurrence[]; line: string; coverage: string;
}) {
  const hidden = useChartsHidden();
  return <section className="pattern-results" aria-label="Diary comparisons">
    {hidden === true && <Caption>Charts hidden. All figures are shown in text.</Caption>}
    {results.map((item) => {
      const related = usuallyWith(item.target.label, pairs);
      const subject = item.target.label;
      const difference = item.difference;
      const observation = difference === null
        ? "Not enough records to compare yet."
        : difference === 0 ? "Average Bloat Score was the same on both sets of days."
        : `Average Bloat Score was ${Math.abs(difference).toFixed(1)} points ${difference > 0 ? "higher" : "lower"} on days with it.`;
      return <article key={`${item.target.kind}-${item.target.id}`} aria-label={subject} className="pattern-observation">
        <h3 className="workspace-serif">{subject}</h3>
        <p>{observation}</p>
        <ComparisonValues label="Score by comparison group" scale={10} rows={[
          { label: "With it", value: item.mean_with, display: item.mean_with?.toFixed(1) ?? "No average", coverage: daysWord(item.with_days) },
          { label: "Without it", value: item.mean_without, display: item.mean_without?.toFixed(1) ?? "No average", coverage: daysWord(item.without_days) },
        ]} />
        <Evidence>
          <Caption>{coverage}</Caption>
          {item.section === "no_clear_difference" && <Caption>The difference was small or varied across the date range.</Caption>}
          <Caption>{daysWord(item.with_days)} with it and {daysWord(item.without_days)} without it. Days without usable records are excluded.</Caption>
          {!!item.mostly_days && <Caption>{daysWord(item.mostly_days)} with mostly complete food records.</Caption>}
          {!!item.recalled_days && <Caption>{daysWord(item.recalled_days)} with ingredients added afterwards.</Caption>}
          <Caption>{HALVES_SENTENCE[halvesState(item.first_half, item.second_half)]} First half {signed(item.first_half)}. Second half {signed(item.second_half)}.</Caption>
          {related.map((other) => <Caption key={other.label}>Also recorded with {other.label.toLowerCase()} on {daysWord(other.both)}.</Caption>)}
          {item.confounding_note && <Caption>{item.confounding_note}</Caption>}
          {item.your_suspicion && <Caption>You marked this as a possible factor.</Caption>}
          <Caption>{line}</Caption>
          <Link className="workspace-link" href="/history">Open diary</Link>
          {item.experiment && <Link className="workspace-link" href={`/experiments?start=${item.experiment.key}`}>{item.experiment.name}</Link>}
        </Evidence>
      </article>;
    })}
    <TableView caption="Average Bloat Score with and without each item" head={["Item", "With it", "Days", "Without it", "Days", "Difference"]}
      rows={results.map((item) => [item.target.label, item.mean_with?.toFixed(1) ?? "–", item.with_days, item.mean_without?.toFixed(1) ?? "–", item.without_days, signed(item.difference)])} />
  </section>;
}
