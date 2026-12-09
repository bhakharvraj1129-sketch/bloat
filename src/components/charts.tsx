"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ReferenceArea, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { LazyMotion, domAnimation, m } from "motion/react";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { Caption, Card, Label, Segmented, cx } from "./ui";
import { AXIS_TICK, Key, ScoreLegend, TableView, TipCard, scoreFill, scoreInk, scoreOutline } from "./chart-kit";
import { formatDate } from "@/lib/time";
import { DUR, DUR_MS, EASE_OUT } from "@/lib/motion";
import { useSessionChoice } from "@/lib/client/session-choice";
import type { DayRow } from "@/app/(app)/history/history";

// Charts (Recharts and plain SVG/CSS; owner's toolkit of 27 Nov, chart system of 28 Nov 2026, DECISIONS.md
// choice 36). Every chart shows only figures the app already works out on the server; nothing new is
// calculated here except where a value sits on the page. Marks are thin, bars have a 4px rounded end and a
// square base, gridlines are hairlines, colours are tokens. Each chart has its numbers in text or a table
// twin, and grows in over 400ms (once, and again when its data changes); with reduce motion it just appears.

function useChartMotion() {
  const reduce = useReduceMotion();
  return { isAnimationActive: !reduce, animationDuration: DUR_MS.slow, animationEasing: "ease-out" as const };
}

const STATUS: Record<DayRow["status"], string> = { CONFIRMED: "Confirmed", LATE: "Late review", PROVISIONAL: "Not yet confirmed", CONFLICT: "Check this day", UNKNOWN: "No score" };
type DayReading = Pick<DayRow, "score" | "highest_logged"> & { provisional_zero?: boolean };
const dayValue = (d: DayReading) => d.score ?? d.highest_logged ?? (d.provisional_zero ? 0 : null);
const dayText = (d: DayReading) => {
  const v = dayValue(d);
  if (d.score !== null) return `Bloat Score ${d.score}`;
  if (d.provisional_zero && v === 0) return "No bloating recorded so far, not confirmed";
  if (v !== null) return `Highest logged ${v}, not confirmed`;
  return "No score";
};

/** Whole percentages of a total that add up to exactly 100 (largest remainder), so a legend never shows 99 or 101. */
export function sharesOf100(values: number[], total: number): number[] {
  if (total <= 0) return values.map(() => 0);
  const raw = values.map((v) => (v / total) * 100);
  const out = raw.map(Math.floor);
  const order = raw.map((r, i) => ({ i, rest: r - Math.floor(r) })).sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (let k = 0; k < 100 - out.reduce((a, b) => a + b, 0); k++) out[order[k % order.length]!.i]! += 1;
  return out;
}

/** A bar path with a 4px rounded top and a square base. */
function barPath(x: number, y: number, w: number, h: number) {
  const r = Math.max(0, Math.min(4, w / 2, h));
  return `M${x},${y + h} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h} Z`;
}

// ===================================================================================== Daily Bloat Score

type DayPoint = { date: string; value: number | null; row: DayRow };

/** One day's mark. Solid = confirmed, hollow = late, dashed = not yet confirmed (highest logged), "?" = no score. */
function DayDot({ cx: x, cy: y, payload, picked, choose }: { cx?: number; cy?: number; payload?: DayPoint; picked?: string | null; choose: (day: DayRow) => void }) {
  if (x === undefined || y === undefined || payload?.value == null) return null;
  const solid = payload.row.status === "CONFIRMED";
  return (
    <g data-day-dot={payload.date} data-value={payload.value} onClick={() => choose(payload.row)} style={{ cursor: "pointer" }}>
      <circle cx={x} cy={y} r={11} fill="transparent" />
      <circle cx={x} cy={y} r={4.5} fill={solid ? "var(--brand)" : "var(--surface)"} stroke="var(--brand)" strokeWidth={1.5}
        strokeDasharray={payload.row.status === "PROVISIONAL" || payload.row.status === "CONFLICT" ? "2 2" : undefined} />
      {picked === payload.date && <circle data-selected-dot cx={x} cy={y} r={8} fill="none" stroke="var(--ink)" strokeWidth={1.25} />}
    </g>
  );
}

function DayTip({ active, payload, dateFormat }: { active?: boolean; payload?: Array<{ payload: DayPoint }>; dateFormat: "MM/DD" | "DD/MM" }) {
  const p = active ? payload?.[0]?.payload : undefined;
  if (!p) return null;
  const v = dayValue(p.row);
  return <TipCard title={formatDate(p.date, dateFormat)} rows={[{ value: v === null ? "?" : String(v), label: p.row.score !== null ? STATUS[p.row.status] : dayText(p.row) }]} />;
}

function keepHistoryChoice(key: "date" | "month", value: string) {
  if (window.location.pathname !== "/history") return;
  const url = new URL(window.location.href);
  url.searchParams.set(key, value);
  window.history.replaceState(null, "", url);
}

/** A card, or (inside a card that already frames it) a plain block. */
function Frame({ bare, className, children }: { bare: boolean; className?: string; children: React.ReactNode }) {
  return bare ? <div className={className}>{children}</div> : <Card className={className}>{children}</Card>;
}

/** Daily Bloat Score for a week, a month or everything, with context shading. Tap or point at a day for its details. */
export function DayChart({ days, dateFormat, context, bare = false, onSelect }: { days: DayRow[]; dateFormat: "MM/DD" | "DD/MM"; context: Array<{ from: string; to: string; kind: string }>; bare?: boolean; onSelect?: (d: DayRow | null) => void }) {
  const [range, setRange] = useSessionChoice("bb-history-range", "month", ["week", "month", "all"] as const);
  const [picked, setPicked] = useState(() => typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("date"));
  const choose = (d: DayRow | null) => {
    setPicked(d?.date ?? null);
    if (d) keepHistoryChoice("date", d.date);
  };
  const shown = range === "week" ? days.slice(-7) : range === "month" ? days.slice(-30) : days;
  const data: DayPoint[] = shown.map((d) => ({ date: d.date, value: d.status === "UNKNOWN" ? null : dayValue(d), row: d }));
  const labelEvery = Math.max(1, Math.ceil(shown.length / 6));
  // The chosen day: the one tapped, else the latest day with a record. Details never depend on hovering.
  const sel = shown.find((d) => d.date === picked) ?? shown.findLast((d) => d.status !== "UNKNOWN") ?? shown[shown.length - 1] ?? null;
  const selAt = sel ? shown.findIndex((d) => d.date === sel.date) : -1;
  // The chosen day is also shown beside the chart on a computer (History's day panel).
  const selDate = sel?.date ?? null;
  const tell = useRef(onSelect);
  useEffect(() => { tell.current = onSelect; });
  useEffect(() => { tell.current?.(selDate ? shown.find((d) => d.date === selDate) ?? null : null); }, [selDate]); // eslint-disable-line react-hooks/exhaustive-deps
  const areas = context.map((c) => {
    const a = shown.find((d) => d.date >= c.from)?.date;
    const b = [...shown].reverse().find((d) => d.date <= c.to)?.date;
    return a && b && a <= b ? { ...c, a, b } : null;
  }).filter((c): c is NonNullable<typeof c> => c !== null);
  return (
    <Frame bare={bare} className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {bare ? <h3 className="sr-only">Daily Bloat Score</h3> : <Label>Daily Bloat Score</Label>}
        <div className="w-full max-w-[16rem]"><Segmented label="Range" value={range} onChange={setRange} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "all", label: "All" }]} /></div>
      </div>
      <div role="img" aria-label={`Daily Bloat Score for ${shown.length} days. Details are in the table and in the list of days below.`} className="h-[180px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 12, right: 6, left: 0, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            {areas.map((c, i) => <ReferenceArea key={i} x1={c.a} x2={c.b} fill="var(--brand-tint)" fillOpacity={0.7} ifOverflow="extendDomain" />)}
            <XAxis dataKey="date" padding={{ left: 12, right: 12 }} tickLine={false} axisLine={{ stroke: "var(--line)" }} ticks={shown.filter((_, i) => (shown.length - 1 - i) % labelEvery === 0).map((d) => d.date)} interval="preserveStartEnd" minTickGap={10} tick={AXIS_TICK} tickFormatter={(d: string) => formatDate(d, dateFormat, false)} />
            <YAxis domain={[0, 10]} ticks={[0, 5, 10]} tickLine={false} axisLine={false} width={26} tick={AXIS_TICK} />
            <Tooltip cursor={{ stroke: "var(--edge)" }} content={<DayTip dateFormat={dateFormat} />} isAnimationActive={false} />
            <Line dataKey="value" stroke="none" isAnimationActive={false} activeDot={false} dot={<DayDot picked={sel?.date ?? null} choose={choose} />} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <Caption>Solid: confirmed. Hollow: late review. Dashed: highest logged, not yet confirmed. Gaps: no score.{context.length ? " Shaded: context you logged, such as a period or a medicine change." : ""}</Caption>
      {sel && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-sm bg-subtle px-3 py-2">
          <SelectedMark d={sel} />
          <p role="status" aria-live="polite" className="flex min-w-[min(9rem,100%)] flex-1 flex-col text-sm">
            <span className="font-semibold text-ink">{formatDate(sel.date, dateFormat)}</span>
            <span className="text-ink">{dayText(sel)}{sel.status === "LATE" || sel.status === "CONFLICT" ? ` (${STATUS[sel.status].toLowerCase()})` : ""}</span>
            {(sel.episodes > 0 || sel.meals > 0) && <span className="text-ink-muted">{sel.episodes} bloating, {sel.meals} {sel.meals === 1 ? "meal" : "meals"}</span>}
          </p>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <button type="button" aria-label="Previous day" disabled={selAt <= 0} onClick={() => choose(shown[selAt - 1] ?? null)} className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-ink hover:bg-surface disabled:opacity-35"><ChevronLeft size={20} aria-hidden /></button>
            <button type="button" aria-label="Next day" disabled={selAt >= shown.length - 1} onClick={() => choose(shown[selAt + 1] ?? null)} className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-ink hover:bg-surface disabled:opacity-35"><ChevronRight size={20} aria-hidden /></button>
          </div>
        </div>
      )}
      {sel && <Link href={`/day/${sel.date}`} className="-my-2 inline-flex min-h-11 items-center self-start text-sm font-semibold">Open {formatDate(sel.date, dateFormat, false)}</Link>}
      <TableView caption="Daily Bloat Score" head={["Day", "Score", "Status"]}
        rows={[...shown].reverse().map((d) => [formatDate(d.date, dateFormat), dayValue(d) ?? "?", STATUS[d.status]])} />
    </Frame>
  );
}

/** The chosen day's number in the score ramp (a "?" when it has no score), the same marks as the bars. */
function SelectedMark({ d }: { d: DayRow }) {
  const v = dayValue(d);
  const unknown = d.status === "UNKNOWN" || v === null;
  const solid = d.status === "CONFIRMED";
  const style = unknown ? { background: "var(--surface)", borderColor: "var(--control)", borderStyle: "dashed" as const, color: "var(--ink-muted)" }
    : solid ? { background: scoreFill(v), borderColor: scoreOutline(v) === "none" ? scoreFill(v) : scoreOutline(v), color: scoreInk(v) }
    : { background: "var(--surface)", borderColor: scoreFill(v) === "var(--score-mild)" ? "var(--control)" : scoreFill(v), borderStyle: d.status === "LATE" ? "solid" as const : "dashed" as const, color: "var(--ink)" };
  return <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 font-display text-lg font-extrabold tabular" style={style}>{unknown ? "?" : v}</span>;
}

// ===================================================================================== Month calendar

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

/** A month at a glance: each day coloured by its Bloat Score, with the number printed. Tap a day to open it. */
/** `onPick`: History's own selection. A day then opens in place (the link still works with a modifier key or a new tab). */
export function MonthCalendar({ days, today, dateFormat, context, bare = false, onPick, picked }: { days: DayRow[]; today: string; dateFormat: "MM/DD" | "DD/MM"; context: Array<{ from: string; to: string; kind: string }>; bare?: boolean; onPick?: (date: string) => void; picked?: string }) {
  const byDate = new Map(days.map((d) => [d.date, d]));
  const months = [...new Set(days.map((d) => d.date.slice(0, 7)))].sort();
  if (!months.includes(today.slice(0, 7))) months.push(today.slice(0, 7));
  const [at, setAt] = useState(() => {
    const month = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("month");
    const pickedMonth = picked?.slice(0, 7);
    return month && months.includes(month) ? months.indexOf(month) : pickedMonth && months.includes(pickedMonth) ? months.indexOf(pickedMonth) : months.length - 1;
  });
  const [chosen, setSelectedDate] = useState(() => typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("date"));
  const selectedDate = picked ?? chosen;
  const openDay = (date: string) => { setSelectedDate(date); keepHistoryChoice("date", date); };
  const navigate = (date: string) => (event: { preventDefault: () => void }) => {
    if (onPick) { event.preventDefault(); onPick(date); } else openDay(date);
  };
  const selectMonth = (index: number) => {
    setAt(index);
    keepHistoryChoice("month", months[index]!);
  };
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
    <Frame bare={bare} className="@container flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {bare ? <h3 className="sr-only">Month at a glance</h3> : <Label>Month at a glance</Label>}
        <div className="flex min-w-0 items-center gap-1 @max-[14rem]:w-full @max-[14rem]:justify-between">
          <button type="button" aria-label="Previous month" disabled={at === 0} onClick={() => selectMonth(at - 1)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-ink hover:bg-subtle disabled:opacity-40"><ChevronLeft size={20} aria-hidden /></button>
          <span className="min-w-0 text-center font-semibold @min-[14rem]:min-w-32" aria-live="polite">{title}</span>
          <button type="button" aria-label="Next month" disabled={at >= months.length - 1} onClick={() => selectMonth(at + 1)}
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
              <Link href={`/day/${date}`} onNavigate={navigate(date)} aria-current={date === selectedDate ? "date" : undefined} data-press title={`${formatDate(date, dateFormat)}: ${dayText(d)}`} aria-label={`${formatDate(date, dateFormat)}: ${dayText(d)}${d.status !== "CONFIRMED" && d.status !== "PROVISIONAL" && !unknown ? `, ${STATUS[d.status].toLowerCase()}` : ""}${inContext(date) ? ", context logged" : ""}`}
                className={cx("relative flex aspect-square flex-col items-center justify-center rounded-sm border-2 no-underline transition-[outline-color] hover:outline-2 hover:outline-offset-1 hover:outline-ink", (date === today || date === selectedDate) && "outline-2 outline-offset-1 outline-brand")}
                style={style}>
                <span className="absolute left-1 top-0.5 text-[0.625rem] leading-none opacity-80">{n}</span>
                <span className="font-display text-sm font-bold tabular leading-none">{unknown ? d.meals || d.episodes ? "•" : "?" : v}</span>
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
              <Link href={`/day/${date}`} onNavigate={navigate(date)} aria-current={date === selectedDate ? "date" : undefined} className="flex min-h-11 flex-wrap items-center gap-x-2 gap-y-0.5 py-1.5 text-ink no-underline">
                <span className="font-semibold">{formatDate(date, dateFormat)}{date === today ? " · today" : ""}</span>
                <span className="text-sm">{unknown ? "No score" : `${d.score !== null ? "Score" : "Highest"} ${v}`}{d.status !== "CONFIRMED" ? ` · ${STATUS[d.status].toLowerCase()}` : ""}{inContext(date) ? " · context logged" : ""}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <ScoreLegend />
      <Caption>Filled: confirmed. Clock: late review. Dot: entries without a score. ?: no score or entries.{context.length ? " A short bar: context you logged that day." : ""} A teal ring marks today or the selected date.</Caption>
      <TableView caption={`Bloat Scores in ${title}`} head={["Day", "Score", "Status"]} rows={logged.map((date) => { const d = byDate.get(date)!; return [formatDate(date, dateFormat), dayValue(d) ?? "?", STATUS[d.status]]; })} />
    </Frame>
  );
}

// ===================================================================================== Comparisons

/** Labelled bars on the 0 to 10 Bloat Score scale, for comparing averages. One measure, so one colour;
 *  each bar is named in text and its average and day count are printed at its end. */
export function ValueBars({ rows, label, emphasis }: { rows: Array<{ label: string; value: number; days: number }>; label: string; emphasis?: number }) {
  const reduce = useReduceMotion();
  return (
    <LazyMotion features={domAnimation} strict>
      <div className="flex flex-col gap-1.5">
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0" aria-label={label}>
          {rows.map((r, i) => (
            <li key={r.label} className="grid grid-cols-[6.5rem_1fr_6.5rem] items-center gap-3">
              <span className="text-sm text-ink">{r.label}</span>
              <span className="relative h-3 rounded-r-sm bg-subtle" aria-hidden>
                <span className="absolute inset-y-0 left-1/2 w-px bg-line" />
                <m.span className="absolute inset-y-0 left-0 origin-left rounded-r-[4px]" style={{ width: `${Math.max(1.5, (Math.min(10, r.value) / 10) * 100)}%`, background: emphasis === undefined || emphasis === i ? "var(--brand)" : "var(--control)" }}
                  initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: DUR.slow, ease: EASE_OUT, delay: i * 0.06 }} />
              </span>
              <span className="text-sm tabular text-ink"><strong className="font-display">{r.value.toFixed(1)}</strong> <span className="text-ink-muted">· {r.days} {r.days === 1 ? "day" : "days"}</span></span>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-[6.5rem_1fr_6.5rem] gap-3" aria-hidden>
          <span />
          <span className="relative h-4 text-[0.6875rem] text-ink-muted"><span className="absolute left-0">0</span><span className="absolute left-1/2 -translate-x-1/2">5</span><span className="absolute right-0">10</span></span>
          <span />
        </div>
      </div>
    </LazyMotion>
  );
}

/** Before and after on the 0 to 10 scale: a ring for the earlier value, a dot for the later one. */
export function Dumbbell({ rows, fromLabel, toLabel }: { rows: Array<{ label: string; from: number | null; to: number | null; note?: string }>; fromLabel: string; toLabel: string }) {
  const pos = (v: number) => `${(Math.min(10, Math.max(0, v)) / 10) * 100}%`;
  return (
    <div className="flex flex-col gap-2">
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {rows.map((r) => (
          <li key={r.label} className="flex flex-col gap-1">
            <span className="flex items-baseline justify-between gap-2 text-sm"><span className="text-ink">{r.label}</span>
              <span className="tabular text-ink">{r.from === null ? "–" : r.from.toFixed(1)} <span className="text-ink-muted">→</span> <strong className="font-display">{r.to === null ? "–" : r.to.toFixed(1)}</strong></span></span>
            <span className="relative mx-1.5 h-4" aria-hidden>
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-line" />
              {r.from !== null && r.to !== null && <span className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-brand" style={{ left: pos(Math.min(r.from, r.to)), width: `calc(${pos(Math.max(r.from, r.to))} - ${pos(Math.min(r.from, r.to))})` }} />}
              {r.from !== null && <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand bg-surface" style={{ left: pos(r.from) }} />}
              {r.to !== null && <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand outline-2 outline-surface" style={{ left: pos(r.to) }} />}
            </span>
            {r.note && <span className="t-caption">{r.note}</span>}
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3">
        <Key items={[{ label: fromLabel, color: "var(--brand)", kind: "ring" }, { label: toLabel, color: "var(--brand)" }]} />
        <span className="text-[0.6875rem] text-ink-muted" aria-hidden>scale 0 to 10</span>
      </div>
    </div>
  );
}

// ===================================================================================== Parts and counts

/** Rows of a name, a thin meter and a figure (for example "4 of 7 days"). */
export function MeterList({ rows, max, unit, label }: { rows: Array<{ label: string; value: number }>; max: number; unit: (v: number) => string; label: string }) {
  const reduce = useReduceMotion();
  return (
    <LazyMotion features={domAnimation} strict>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0" aria-label={label}>
        {rows.map((r, i) => (
          <li key={r.label} className="flex flex-col gap-1">
            <span className="flex items-baseline justify-between gap-3 text-sm"><span className="text-ink">{r.label}</span><span className="tabular text-ink-muted">{unit(r.value)}</span></span>
            <span className="relative h-2 rounded-pill bg-brand-tint" aria-hidden>
              <m.span className="absolute inset-y-0 left-0 origin-left rounded-pill bg-brand" style={{ width: `${Math.min(100, (r.value / max) * 100)}%` }}
                initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: DUR.slow, ease: EASE_OUT, delay: i * 0.05 }} />
            </span>
          </li>
        ))}
      </ul>
    </LazyMotion>
  );
}

// ===================================================================================== Time

/** Hour-of-day pattern (after 10 ended episodes with a known start). The busiest hour stands out. */
export function HourChart({ hours }: { hours: number[] }) {
  const motion = useChartMotion();
  const max = Math.max(1, ...hours);
  const data = hours.map((n, h) => ({ h, n }));
  const label = (h: number) => `${String(h).padStart(2, "0")}:00`;
  const peaks = hours.map((n, h) => (n === max ? h : -1)).filter((h) => h >= 0);
  const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
  const sentence = peaks.length === 1 ? `Most often between ${label(peaks[0]!)} and ${label((peaks[0]! + 1) % 24)}.` : `Equally often in the hours starting ${list(peaks.map(label))}.`;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold text-ink">{sentence}</p>
      <div role="img" aria-label={`Bloating starts by hour of day. ${sentence}`} className="h-[120px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 18, right: 18, left: 18, bottom: 0 }} accessibilityLayer={false} barCategoryGap="20%">
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="h" tickLine={false} axisLine={{ stroke: "var(--line)" }} ticks={[0, 6, 12, 18, 23]} interval="preserveStartEnd" minTickGap={6} tick={AXIS_TICK} tickFormatter={(h: number) => label(h)} />
            <YAxis hide domain={[0, max]} />
            <Tooltip cursor={{ fill: "var(--subtle)" }} isAnimationActive={false}
              content={({ active, payload }) => { const p = active ? (payload?.[0]?.payload as { h: number; n: number } | undefined) : undefined; return p ? <TipCard title={`${label(p.h)} to ${label((p.h + 1) % 24)}`} rows={[{ value: String(p.n), label: p.n === 1 ? "start" : "starts" }]} /> : null; }} />
            <Bar dataKey="n" maxBarSize={12} radius={[4, 4, 0, 0]} {...motion}>
              <LabelList dataKey="n" position="top" offset={4} content={(p) => Number(p.value) === max ? <text x={Number(p.x ?? 0) + Number(p.width ?? 0) / 2} y={Number(p.y ?? 0) - 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)">{String(p.value)}</text> : <g />} />
              {data.map((d) => <Cell key={d.h} fill={d.n === max ? "var(--brand)" : "var(--control)"} fillOpacity={d.n ? 1 : 0.25} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <TableView caption="Bloating starts by hour" head={["Hour", "Starts"]} rows={data.filter((d) => d.n > 0).map((d) => [`${label(d.h)} to ${label((d.h + 1) % 24)}`, d.n])} />
    </div>
  );
}

/** Weekly average Bloat Score as a line. A week without scores is a real gap (the line stops), marked "?", never a zero. */
/** `usual`: the server's "your usual" score, drawn as a dashed level line with its name and number (prototype D43). */
export function TrendLine({ points, usual = null }: { points: Array<{ label: string; value: number | null; days?: number }>; usual?: number | null }) {
  const motion = useChartMotion();
  const known = points.filter((p) => p.value !== null);
  if (known.length < 2) return <Caption>A trend line appears once two weeks have scored days.</Caption>;
  const data = points.map((p, i) => ({ i, value: p.value, label: p.label, days: p.days ?? null }));
  const last = [...data].reverse().find((d) => d.value !== null)!;
  // Evenly spaced week labels, counted back from the latest week so it is always named (at most 4 fit a phone).
  const step = Math.max(1, Math.ceil(data.length / 4));
  const ticks = data.filter((d) => (data.length - 1 - d.i) % step === 0).map((d) => d.i);
  return (
    <div className="flex flex-col gap-2">
      <div role="img" aria-label={`Weekly average Bloat Score: ${known.map((p) => `${p.label} ${p.value!.toFixed(1)}`).join(", ")}.${usual !== null ? ` Your usual: ${usual}.` : ""}`} className="h-[180px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 16, right: 28, left: 0, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <YAxis domain={[0, 10]} ticks={[0, 5, 10]} tickLine={false} axisLine={false} width={26} tick={AXIS_TICK} />
            <XAxis dataKey="i" tickLine={false} axisLine={{ stroke: "var(--line)" }} ticks={ticks} interval="preserveStartEnd" minTickGap={8} tick={AXIS_TICK} tickFormatter={(i: number) => data[i]?.label ?? ""} />
            <Tooltip cursor={{ stroke: "var(--control)", strokeWidth: 1 }} isAnimationActive={false}
              content={({ active, payload }) => { const p = active ? (payload?.[0]?.payload as (typeof data)[number] | undefined) : undefined; return p ? <TipCard title={`Week of ${p.label}`} rows={[{ value: p.value === null ? "–" : p.value.toFixed(1), label: p.value === null ? "no scored days" : `average${p.days ? ` · ${p.days} ${p.days === 1 ? "day" : "days"}` : ""}`, mark: "var(--brand)" }]} /> : null; }} />
            {usual !== null && <ReferenceLine y={usual} stroke="var(--ink-muted)" strokeDasharray="4 4" strokeWidth={1.25} ifOverflow="extendDomain"
              label={{ value: `Your usual ${usual}`, position: "insideTopLeft", offset: 6, fill: "var(--ink-muted)", fontSize: 11, fontWeight: 600 }} />}
            {data.filter((d) => d.value === null).map((d) => <ReferenceDot key={`gap-${d.i}`} x={d.i} y={0} r={0} ifOverflow="visible" label={{ value: "?", position: "top", offset: 6, fill: "var(--ink-muted)", fontSize: 12 }} />)}
            <Line type="linear" dataKey="value" stroke="var(--brand)" strokeWidth={2.5} strokeLinecap="round" connectNulls={false}
              dot={{ r: 4.5, fill: "var(--brand)", stroke: "var(--surface)", strokeWidth: 2 }} activeDot={{ r: 5, fill: "var(--brand)", stroke: "var(--surface)", strokeWidth: 2 }}
              label={(p: { x?: number | string; y?: number | string; index?: number }) => p.index === last.i ? <text x={Number(p.x ?? 0) + 8} y={Number(p.y ?? 0) + 4} fontSize={12} fontWeight={700} fill="var(--ink)">{last.value!.toFixed(1)}</text> : <g />} {...motion} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      {(data.some((d) => d.value === null) || usual !== null) && <Caption>{data.some((d) => d.value === null) ? "?: a week with no scored days. The line stops there instead of guessing (it is never 0). " : ""}{usual !== null ? "Dashed line: your usual daily score." : ""}</Caption>}
      <TableView caption="Weekly average Bloat Score" head={["Week of", "Average", "Days"]} rows={data.map((d) => [d.label, d.value === null ? "No scored days" : d.value.toFixed(1), d.days ?? "–"])} />
    </div>
  );
}

// ===================================================================================== Parts of a whole

/**
 * How finished days ended, as a doughnut: confirmed, late review, and no score yet. The three groups are
 * the server's own counts: they do not overlap and together make every finished day of the stated period.
 * "No score yet" covers days not confirmed, days that need a check and days with nothing logged, so it is
 * never called "not logged". Each count is shown "of" the total (no percentages); with no finished day there is no ring.
 */
export function CoverageDonut({ confirmed, late, days, period, label = "Your finished days" }: { confirmed: number; late: number; days: number; period: string | null; label?: string }) {
  const reduce = useReduceMotion();
  if (!days) return <Caption>No finished days yet, so there is nothing to divide.</Caption>;
  // The three groups must fit the total exactly; if the counts ever disagree, show no ring rather than a wrong one.
  if (confirmed < 0 || late < 0 || confirmed + late > days) return null;
  const none = days - confirmed - late;
  const parts = [
    { key: "confirmed", label: "Confirmed", note: "", value: confirmed, fill: "var(--brand)", stroke: "var(--brand)", dash: undefined as string | undefined },
    { key: "late", label: "Late review", note: "", value: late, fill: "var(--brand-tint)", stroke: "var(--brand)", dash: undefined },
    { key: "none", label: "No score yet", note: "not confirmed, needs a check, or nothing logged", value: none, fill: "var(--surface)", stroke: "var(--control)", dash: "3 2.5" },
  ];
  // Full redesign (9 Dec 2026), after the Marmo UI donut (MIT, ideas only; SOURCES.md): a thinner ring, a 2 px
  // surface gap between slices, the total in the centre, and legend rows that give each count "of" the total.
  // No percentage is shown: the server gives counts, and a count of days reads plainly.
  const R = 46, r = 35, C = 60, GAP = parts.filter((p) => p.value > 0).length > 1 ? 2 / R : 0; // radians of space between slices
  let a0 = -Math.PI / 2;
  const arcs = parts.filter((p) => p.value > 0).map((p) => {
    const sweep = (p.value / days) * Math.PI * 2;
    const s = a0 + GAP / 2, e = a0 + sweep - GAP / 2;
    a0 += sweep;
    if (p.value === days) return { ...p, d: `M ${C} ${C - R} A ${R} ${R} 0 1 1 ${C - 0.01} ${C - R} Z M ${C} ${C - r} A ${r} ${r} 0 1 0 ${C - 0.01} ${C - r} Z` };
    const big = e - s > Math.PI ? 1 : 0;
    const pt = (rad: number, a: number) => `${(C + rad * Math.cos(a)).toFixed(2)} ${(C + rad * Math.sin(a)).toFixed(2)}`;
    return { ...p, d: `M ${pt(R, s)} A ${R} ${R} 0 ${big} 1 ${pt(R, e)} L ${pt(r, e)} A ${r} ${r} 0 ${big} 0 ${pt(r, s)} Z` };
  });
  return (
    <LazyMotion features={domAnimation} strict>
      <div className="donut-wrap flex flex-wrap items-center gap-x-6 gap-y-3">
        <m.svg width={120} height={120} viewBox="0 0 120 120" role="img" aria-label={`${label}${period ? `, ${period}` : ""}: ${days} days. ${parts.map((p) => `${p.label} ${p.value}`).join(", ")}.`}
          initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduce ? 0 : DUR.fast, ease: EASE_OUT }} className="shrink-0">
          {arcs.map((a) => <path key={a.key} d={a.d} fillRule="evenodd" fill={a.fill} stroke={a.stroke} strokeWidth={a.key === "confirmed" ? 0 : 1.25} strokeDasharray={a.dash} />)}
          <text x={C} y={C + 2} textAnchor="middle" className="font-display" fontSize={22} fontWeight={800} fill="var(--ink)">{days}</text>
          <text x={C} y={C + 17} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">days</text>
        </m.svg>
        <div className="flex min-w-0 grow basis-48 flex-col gap-2">
          {period && <p className="t-caption">{period}</p>}
          <ul className="donut-legend m-0 flex list-none flex-col p-0 text-sm">
            {parts.map((p) => (
              <li key={p.key} className="flex items-start gap-2">
                <span aria-hidden className="mt-[3px] h-3 w-3 shrink-0 rounded-[3px] border" style={{ background: p.fill, borderColor: p.stroke, borderStyle: p.dash ? "dashed" : "solid" }} />
                <span className="min-w-0 grow text-ink">{p.label}{p.note && <span className="block text-xs text-ink-muted">{p.note}</span>}</span>
                <span className="shrink-0 text-ink-muted tabular"><strong className="font-semibold text-ink">{p.value}</strong> of {days}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </LazyMotion>
  );
}

/** A week of days for the weekly report: columns on the fixed 0 to 10 scale with the number printed. Static, so it prints. */
export type WeekDay = Pick<DayRow, "date" | "status" | "score" | "highest_logged">;
export function WeekColumns({ days, dateFormat }: { days: WeekDay[]; dateFormat: "MM/DD" | "DD/MM" }) {
  const H = 96, top = 18, colW = 26, W = days.length * 44;
  return (
    <div className="flex flex-col gap-1.5">
      <svg width="100%" viewBox={`0 0 ${W} ${H + top + 30}`} style={{ maxWidth: W * 1.25 }} role="img" aria-label={`This week's days: ${days.map((d) => `${formatDate(d.date, dateFormat, false)} ${dayText(d)}`).join("; ")}.`}>
        <line x1={0} x2={days.length * 44} y1={top + H} y2={top + H} stroke="var(--line)" />
        {days.map((d, i) => {
          const v = dayValue(d);
          const unknown = d.status === "UNKNOWN" || v === null;
          const x = i * 44 + (44 - colW) / 2;
          const h = unknown ? 0 : Math.max(3, (v! / 10) * H);
          const solid = d.status === "CONFIRMED";
          return (
            <g key={d.date}>
              {unknown ? <text x={x + colW / 2} y={top + H - 6} textAnchor="middle" fontSize={13} fill="var(--ink-muted)">?</text> : (
                <>
                  <path d={barPath(x, top + H - h, colW, h)} fill={solid ? scoreFill(v) : "var(--surface)"} stroke={solid ? (scoreOutline(v) === "none" ? scoreFill(v) : scoreOutline(v)) : scoreFill(v) === "var(--score-mild)" ? "var(--control)" : scoreFill(v)}
                    strokeWidth={solid ? 1 : 2} strokeDasharray={d.status === "PROVISIONAL" || d.status === "CONFLICT" ? "3 3" : undefined} />
                  <text x={x + colW / 2} y={top + H - h - 5} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink)">{v}</text>
                </>
              )}
              <text x={x + colW / 2} y={top + H + 16} textAnchor="middle" fontSize={11} fill="var(--ink-muted)">{new Date(`${d.date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "narrow", timeZone: "UTC" })}</text>
              <text x={x + colW / 2} y={top + H + 28} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">{Number(d.date.slice(8))}</text>
            </g>
          );
        })}
      </svg>
      <Caption>Solid: confirmed. Hollow: late review. Dashed: not confirmed yet. ?: no score.</Caption>
      <TableView caption="This week's days" head={["Day", "Score", "Status"]}
        rows={days.map((d) => [formatDate(d.date, dateFormat), dayValue(d) ?? "?", STATUS[d.status]])} />
    </div>
  );
}
