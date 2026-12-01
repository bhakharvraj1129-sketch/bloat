"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { formatDate } from "@/lib/time";
import type { DayRow } from "@/app/(app)/history/history";
import { Caption, Label, cx } from "./ui";
import { ChartFrame, DAY_STATUS, dayText, dayValue, ScoreLegend, scoreFill, scoreInk, scoreOutline, TableView } from "./chart-kit";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

/** A month at a glance: each day coloured by its Bloat Score, with the number printed. Tap a day to open it. */
export function MonthCalendar({ days, today, dateFormat, context, bare = false }: { days: DayRow[]; today: string; dateFormat: "MM/DD" | "DD/MM"; context: Array<{ from: string; to: string; kind: string }>; bare?: boolean }) {
  const byDate = new Map(days.map((d) => [d.date, d]));
  const months = [...new Set(days.map((d) => d.date.slice(0, 7)))].sort();
  if (!months.includes(today.slice(0, 7))) months.push(today.slice(0, 7));
  const [at, setAt] = useState(months.length - 1);
  const ym = months[Math.min(at, months.length - 1)]!;
  const [y, mo] = ym.split("-").map(Number) as [number, number];
  const first = new Date(Date.UTC(y, mo - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const title = first.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const inContext = (date: string) => context.some((c) => date >= c.from && date <= c.to);
  const cells = Array.from({ length: count }, (_, i) => `${ym}-${String(i + 1).padStart(2, "0")}`);
  const logged = cells.filter((d) => byDate.has(d) && d <= today);
  // Where seven columns would be too narrow to read (200% zoom, larger text: measured in rem), the month shows as
  // a list of dated days instead, each with its full date, number and status in words.
  return (
    <ChartFrame bare={bare} className="@container flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {bare ? <h3 className="sr-only">Month at a glance</h3> : <Label>Month at a glance</Label>}
        <div className="flex min-w-0 items-center gap-1 @max-[14rem]:w-full @max-[14rem]:justify-between">
          <button type="button" aria-label="Previous month" disabled={at === 0} onClick={() => setAt((a) => Math.max(0, a - 1))}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-ink hover:bg-subtle disabled:opacity-40"><ChevronLeft size={20} aria-hidden /></button>
          <span className="min-w-0 text-center font-semibold @min-[14rem]:min-w-32" aria-live="polite">{title}</span>
          <button type="button" aria-label="Next month" disabled={at >= months.length - 1} onClick={() => setAt((a) => Math.min(months.length - 1, a + 1))}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-ink hover:bg-subtle disabled:opacity-40"><ChevronRight size={20} aria-hidden /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center @max-[14rem]:hidden" aria-hidden>
        {WEEKDAYS.map((w, i) => <span key={i} className="text-xs text-ink-muted">{w}</span>)}
      </div>
      <ol className="m-0 grid list-none grid-cols-7 gap-1.5 p-0 @max-[14rem]:hidden" aria-label={`Days in ${title}`}>
        {Array.from({ length: lead }, (_, i) => <li key={`lead-${i}`} aria-hidden />)}
        {cells.map((date) => {
          const n = Number(date.slice(8));
          const d = byDate.get(date);
          if (date > today || !d) {
            return <li key={date} aria-hidden className="flex aspect-square items-start justify-start rounded-sm p-1 text-[0.625rem] text-ink-muted/60">{n}</li>;
          }
          const v = dayValue(d);
          const solid = d.status === "CONFIRMED";
          const unknown = d.status === "UNKNOWN" || v === null;
          const style = unknown ? { background: "var(--surface)", borderColor: "var(--control)", borderStyle: "dashed" as const, color: "var(--ink-muted)" }
            : solid ? { background: scoreFill(v), borderColor: scoreOutline(v) === "none" ? scoreFill(v) : scoreOutline(v), color: scoreInk(v) }
            : { background: "var(--surface)", borderColor: scoreFill(v) === "var(--score-mild)" ? "var(--control)" : scoreFill(v), borderStyle: d.status === "LATE" ? "solid" as const : "dashed" as const, color: "var(--ink)" };
          return (
            <li key={date}>
              <Link href={`/day/${date}`} data-press title={`${formatDate(date, dateFormat)}: ${dayText(d)}`} aria-label={`${formatDate(date, dateFormat)}: ${dayText(d)}${d.status !== "CONFIRMED" && d.status !== "PROVISIONAL" && !unknown ? `, ${DAY_STATUS[d.status].toLowerCase()}` : ""}${inContext(date) ? ", context logged" : ""}`}
                className={cx("relative flex aspect-square flex-col items-center justify-center rounded-sm border-2 no-underline transition-[outline-color] hover:outline-2 hover:outline-offset-1 hover:outline-ink", date === today && "outline-2 outline-offset-1 outline-brand")}
                style={style}>
                <span className="absolute left-1 top-0.5 text-[0.625rem] leading-none opacity-80">{n}</span>
                <span className="font-display text-sm font-bold tabular leading-none">{unknown ? "?" : v}</span>
                {d.status === "LATE" && <Clock aria-hidden size={10} strokeWidth={2.4} className="absolute right-1 top-1 opacity-80" />}
                {inContext(date) && <span aria-hidden className="absolute bottom-1 h-1 w-3 rounded-pill bg-ink-muted/70" />}
              </Link>
            </li>
          );
        })}
      </ol>
      <ol className="m-0 hidden list-none flex-col p-0 @max-[14rem]:flex" aria-label={`Logged days in ${title}`}>
        {logged.length === 0 && <li className="t-caption">Nothing logged in {title}.</li>}
        {logged.map((date) => {
          const d = byDate.get(date)!;
          const v = dayValue(d);
          const unknown = d.status === "UNKNOWN" || v === null;
          return (
            <li key={date} className="border-b border-line last:border-0">
              <Link href={`/day/${date}`} className="flex min-h-11 flex-wrap items-center gap-x-2 gap-y-0.5 py-1.5 text-ink no-underline">
                <span className="font-semibold">{formatDate(date, dateFormat)}{date === today ? " · today" : ""}</span>
                <span className="text-sm">{unknown ? "No score" : `${d.score !== null ? "Score" : "Highest"} ${v}`}{d.status !== "CONFIRMED" ? ` · ${DAY_STATUS[d.status].toLowerCase()}` : ""}{inContext(date) ? " · context logged" : ""}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <ScoreLegend />
      <Caption>Filled: confirmed. Outlined with a small clock: late review. Dashed: not confirmed yet, or no score (?).{context.length ? " A short bar: context you logged that day." : ""} Today has a teal ring.</Caption>
      <TableView caption={`Bloat Scores in ${title}`} head={["Day", "Score", "Status"]} rows={logged.map((date) => { const d = byDate.get(date)!; return [formatDate(date, dateFormat), dayValue(d) ?? "?", DAY_STATUS[d.status]]; })} />
    </ChartFrame>
  );
}
