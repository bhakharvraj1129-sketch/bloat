"use client";
// History on a computer (design v3, D43): the chosen day beside the chart, with what was logged that day.
// Figures come from the day API as they are; nothing is worked out here.
import Link from "next/link";
import { ScoreBadge, Caption } from "./ui";
import { CatTile } from "./cat";
import { useLoad } from "@/lib/client/hooks";
import { formatClock, formatDate } from "@/lib/time";
import { statusText, type DayRow } from "@/app/(app)/history/history";

type Day = {
  zone: string; units: "us" | "metric"; date_format: "MM/DD" | "DD/MM";
  episodes: Array<{ id: string; started_at: string; ended_at: string | null; samples: Array<{ strength: number }> }>;
  meals: Array<{ id: string; eaten_at: string; dish_text: string; ingredients: unknown[] }>;
};

export function HistoryDayPanel({ day, dateFormat }: { day: DayRow; dateFormat: "MM/DD" | "DD/MM" }) {
  const { data } = useLoad<Day>(`/v1/days/${day.date}`);
  const clock = (iso: string) => (data ? formatClock(Date.parse(iso), data.zone, data.units) : "");
  const rows = data ? [
    ...data.meals.map((m) => ({ at: m.eaten_at, cat: "meal" as const, title: m.dish_text, text: m.ingredients.length ? `${m.ingredients.length} food ${m.ingredients.length === 1 ? "group" : "groups"}` : "No food groups yet" })),
    ...data.episodes.map((e) => ({ at: e.started_at, cat: "bloat" as const, title: "Bloating", text: `Strength ${e.samples.map((x) => x.strength).join(" → ") || "–"}${e.ended_at ? ` · until ${clock(e.ended_at)}` : ""}` })),
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)) : [];
  const scored = day.score !== null && (day.status === "CONFIRMED" || day.status === "LATE");
  return (
    <aside aria-label="Chosen day" className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-[24px] bg-surface p-5 shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="t-caption">{formatDate(day.date, dateFormat)}</p>
            <p className="text-[1.125rem] font-semibold">{scored ? `Bloat Score ${day.score}` : "No confirmed score"}</p>
          </div>
          <ScoreBadge value={day.score ?? day.highest_logged} unknown={!scored} size="md" label={scored ? `Bloat Score ${day.score}` : "No confirmed score"} />
        </div>
        <Caption>{statusText(day)}</Caption>
        <Link href={`/day/${day.date}`} data-press className="inline-flex min-h-11 w-fit items-center rounded-pill border border-edge px-4 font-semibold text-ink no-underline hover:bg-subtle">Open day</Link>
      </div>
      <section aria-labelledby="on-this-day" className="flex flex-col gap-2">
        <h2 id="on-this-day" className="t-section px-1">On this day</h2>
        {!data ? <div aria-hidden className="skeleton h-16" /> : rows.length === 0 ? <Caption className="px-1">Nothing logged.</Caption> : (
          <ul className="flex flex-col gap-2">
            {rows.map((r, i) => (
              <li key={i} className="flex items-center gap-3">
                <span className="w-14 shrink-0 text-right text-[0.8125rem] font-semibold text-ink-muted tabular">{clock(r.at)}</span>
                <div className="flex min-w-0 grow items-center gap-3 rounded-[16px] bg-surface px-3 py-2.5 shadow-card">
                  <CatTile cat={r.cat} />
                  <div className="min-w-0"><p className="truncate font-semibold">{r.title}</p><p className="t-caption">{r.text}</p></div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}
