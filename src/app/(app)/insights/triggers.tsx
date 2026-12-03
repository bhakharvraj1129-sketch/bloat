"use client";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Caption, Card, Label } from "@/components/ui";
import { Balloons, WaitingBalloon } from "@/components/balloons";
import { ProScreen } from "@/components/pro";
import { PatternsNav } from "@/components/patterns-nav";
import { useLoad } from "@/lib/client/hooks";
import { formatDate, formatRange } from "@/lib/time";
import { needText } from "@/lib/wording";
import type { CoOccurrence } from "@/lib/balloons";

type Item = {
  target: { label: string; kind: string; id: string }; state: string; with_days: number; without_days: number; mean_with: number | null; mean_without: number | null;
  difference: number | null; first_half: number | null; second_half: number | null; needed_with: number; needed_without: number; mostly_days: number;
  recalled_days: number; confounding_note: string | null; your_suspicion: boolean; experiment: { key: string; name: string } | null; message?: string;
};
type Data = {
  from: string; to: string; examined: number; header: string; date_format: "MM/DD" | "DD/MM"; worth_watching: Item[]; no_clear_difference: Item[];
  not_enough_data: Item[]; daily_food: Item[]; needs_correction: string[]; recalled_days: number; mostly_days: number;
  co_occurrence: CoOccurrence[]; followed_note: string; footer: string; comparison_line: string; experiments_offered?: boolean;
  progress?: { confirmed_days: number; confirmed_needed: number };
};

// Screen 30. Three sections, alphabetical inside each, never sorted by the size of the difference.
export function Triggers({ mealTiming = false }: { mealTiming?: boolean }) {
  const load = useLoad<Data>("/v1/insights/triggers");
  return (
    <ProScreen title="Patterns" section="Possible triggers" tabs={<PatternsNav current="triggers" />} load={load}>
      {(d) => {
        const waiting = !!d.progress && d.worth_watching.length === 0 && d.no_clear_difference.length === 0;
        const range = formatRange(d.from, d.to, d.date_format) ?? "No finished days yet";
        const coverage = `${range}${d.examined ? ` · ${d.examined} days examined` : ""}`;
        return (
        <>
          {!waiting && <section className="journal-hero flex flex-col gap-2">
            <h2 className="t-title">{d.worth_watching.length ? `${d.worth_watching.length} ${d.worth_watching.length === 1 ? "difference" : "differences"} worth watching` : d.no_clear_difference.length ? "No clear difference found" : "Nothing compared yet"}</h2>
            <Caption>{coverage}</Caption>
          </section>}

          {/* Before anything is compared, one progress card replaces the two empty result sections. */}
          {waiting && <WaitingBalloon confirmed={d.progress!.confirmed_days} needed={d.progress!.confirmed_needed} coverage={coverage} />}

          {d.needs_correction.length > 0 && (
            <Card className="flex flex-col gap-2">
              <p className="t-body-strong">Check {d.needs_correction.length === 1 ? "this day" : "these days"} first</p>
              <Caption>A review and a logged strength disagree. Comparisons wait until that is corrected.</Caption>
              <ul className="flex flex-wrap gap-2">{d.needs_correction.map((date) => <li key={date}><Link className="font-semibold" href={`/day/${date}`}>{formatDate(date, d.date_format, false)}</Link></li>)}</ul>
            </Card>
          )}

          {/* Balloons (owner's choice, 29 Nov 2026): Worth watching, then No clear difference, each alphabetical. */}
          {!waiting && (d.worth_watching.length + d.no_clear_difference.length > 0
            ? <Balloons worth={d.worth_watching} noClear={d.no_clear_difference} pairs={d.co_occurrence} line={d.comparison_line} coverage={coverage} />
            : null)}

          {d.daily_food.length > 0 && (
            <section aria-labelledby="daily" className="flex flex-col gap-2">
              <Label id="daily">Eaten almost every day</Label>
              <ul className="flex flex-col gap-3">
                {d.daily_food.map((i) => (
                  <Card as="li" key={i.target.id} className="flex flex-col gap-2">
                    <p className="t-title">{i.target.label}</p>
                    <p>{i.message}</p>
                    <Caption>On {i.with_days} of {i.with_days + i.without_days} usable days.</Caption>
                    {i.experiment && <Link href={`/experiments?start=${i.experiment.key}`} className="font-semibold">{i.experiment.name}</Link>}
                  </Card>
                ))}
              </ul>
            </section>
          )}

          {d.not_enough_data.length > 0 && <section aria-labelledby="ned" className="flex flex-col gap-2">
            <Label id="ned">{waiting ? "Items needing more days" : "Not enough data yet"}</Label>
            {/* Folded, so a long list of items waiting for days does not fill the screen. */}
            <details className="group rounded-lg border border-line bg-surface">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-semibold [&::-webkit-details-marker]:hidden">
                <span>{d.not_enough_data.length} {d.not_enough_data.length === 1 ? "item waits" : "items wait"} for more days</span>
                <ChevronDown size={20} strokeWidth={2} aria-hidden className="shrink-0 transition-transform duration-150 group-open:rotate-180" />
              </summary>
              <ul className="border-t border-line px-5">
                {d.not_enough_data.map((i) => (
                  <li key={i.target.id} className="border-b border-line py-3 last:border-0">
                    <p className="font-semibold">{i.target.label}</p>
                    <Caption>{needText(i)}</Caption>
                  </li>
                ))}
              </ul>
            </details>
          </section>}

          {mealTiming && <Link href="/insights/meal-timing" className="journal-section inline-flex min-h-12 items-center font-semibold">Compare meal timing</Link>}
          <details className="rounded-lg border border-line bg-surface px-4">
            <summary className="flex min-h-12 cursor-pointer items-center font-semibold">How comparisons work</summary>
            <div className="flex flex-col gap-2 pb-4">
              <Caption>{d.header}{d.recalled_days ? ` Includes ${d.recalled_days} days with ingredients added afterwards.` : ""}{d.mostly_days ? ` Includes ${d.mostly_days} "mostly" days.` : ""}</Caption>
              {d.co_occurrence.map((c) => <Caption key={c.note}>{c.note}</Caption>)}
              <p className="t-caption">{d.footer}</p>
              <Caption>{d.followed_note} <Link href="/me/tracking">Change habits</Link></Caption>
            </div>
          </details>
          {d.experiments_offered !== false && <Link href="/experiments" className="inline-flex min-h-12 items-center font-semibold">Experiments</Link>}
        </>
        );
      }}
    </ProScreen>
  );
}
