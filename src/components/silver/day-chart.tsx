"use client";
// The History bar chart from the Silver reference (charts.js renderDays), drawn from the server's day rows.
// Geometry: viewBox 324×205, plot from x 25 over 294 units, a bar per day at gap × .63 (week) or .68, y = 172 − 15.7n,
// grid at 0, 5 and 10. Colours by status (choice 54): confirmed solid, late lighter, not yet confirmed white with a
// dashed outline at the highest logged strength, no entry a "–" without a bar. Context days (for example a period)
// are shaded behind the bars. Motion: on first show the bars grow (450ms, 15ms apart) and the printed numbers fade in
// after them; when the range changes each bar slides and resizes from where it was (450ms); the shading fades in.
// Nothing here works out a number: every value is the server's.
import { useLayoutEffect, useRef } from "react";
import { motion as choreo } from "@/lib/silver/motion";
import { weekday } from "@/lib/time";

export type ChartDay = {
  date: string; status: "UNKNOWN" | "PROVISIONAL" | "CONFIRMED" | "LATE" | "CONFLICT";
  score: number | null; highest_logged: number | null; provisional_zero: boolean;
};

/** The value a day's bar shows: the confirmed score, else the highest logged (0 only for a noted "no bloating"). */
export function dayValue(d: ChartDay): number | null {
  if ((d.status === "CONFIRMED" || d.status === "LATE") && d.score !== null) return d.score;
  if (d.status === "PROVISIONAL" || d.status === "CONFLICT") return d.highest_logged ?? (d.provisional_zero ? 0 : null);
  return null;
}
export const isOpen = (d: ChartDay) => d.status === "PROVISIONAL" || d.status === "CONFLICT";

const LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
const Y = (n: number) => 172 - 15.7 * n;

export function DayChart<T extends ChartDay>({ days, range, selected, onSelect, describe, context = [], label }: {
  /** Oldest first, one per day of the range. */
  days: T[];
  range: 0 | 1 | 2;
  selected: string;
  onSelect: (date: string) => void;
  describe: (d: T) => string;
  context?: Array<{ from: string; to: string }>;
  label: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const shown = useRef(false);
  const before = useRef(new Map<string, [number, number]>());
  const num = Math.max(1, days.length);
  const gap = 294 / num;
  const bw = gap * (range === 0 ? .63 : .68);
  const point = (j: number) => 25 + (j + .5) * gap;
  const k = Math.ceil(num / 5);
  const index = new Map(days.map((d, j) => [d.date, j]));
  // Shaded context: one rectangle per run of context days inside the range.
  const runs: Array<[number, number]> = [];
  for (const c of context) {
    const a = days.findIndex((d) => d.date >= c.from && d.date <= c.to);
    if (a < 0) continue;
    let b = a;
    while (b + 1 < days.length && days[b + 1]!.date <= c.to) b++;
    runs.push([a, b]);
  }

  useLayoutEffect(() => {
    const root = svg.current;
    if (!root) return;
    const bars = Array.from(root.querySelectorAll<SVGRectElement>("rect[data-day]"));
    const first = !shown.current;
    shown.current = true;
    bars.forEach((bar, j) => {
      const date = bar.dataset.day!;
      const x = +bar.getAttribute("x")!, w = +bar.getAttribute("width")!;
      if (first) {
        if (bar.dataset.open) return;
        bar.style.transformOrigin = "center bottom";
        bar.style.transformBox = "fill-box";
        choreo.fx(bar, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], 450, 15 * j);
        choreo.fade(bar.parentElement?.querySelector(".s-printed") ?? null, 150, 300 + j * 15);
      } else {
        const [ox, ow] = before.current.get(date) ?? [-gap, 0];
        if (ox === x && ow === w) return;
        choreo.tween(450, (t) => { bar.setAttribute("x", String(ox + (x - ox) * t)); bar.setAttribute("width", String(ow + (w - ow) * t)); });
      }
    });
    root.querySelectorAll(".s-context").forEach((c) => choreo.fade(c, 180, first ? 450 + (num - 1) * 15 : 200));
    before.current = new Map(bars.map((b) => [b.dataset.day!, [+b.getAttribute("x")!, +b.getAttribute("width")!]]));
    // Each range keeps its own bars: the effect runs again when the set of days changes.
  }, [days.map((d) => d.date).join(","), range]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (date: string, by: number) => {
    const j = index.get(date);
    if (j === undefined) return;
    const next = days[Math.min(days.length - 1, Math.max(0, j + by))];
    if (!next) return;
    onSelect(next.date);
    svg.current?.querySelector<SVGGElement>(`g[data-date="${next.date}"]`)?.focus();
  };

  return (
    <div className="s-hchart">
      <svg ref={svg} className="s-chart s-daychart" viewBox="0 0 324 205" role="group" aria-label={label}>
        {[0, 5, 10].map((n) => <g key={n}><path d={`M24 ${Y(n)}H321`} stroke="var(--s-hgrid)" /><text x="15" y={Y(n) + 4} textAnchor="end">{n}</text></g>)}
        {runs.map(([a, b]) => <rect key={`${a}-${b}`} className="s-context" x={point(a) - gap / 2} y="11" width={gap * (b - a + 1)} height="161" rx="4" fill="var(--s-hcontext)" />)}
        {days.map((d, j) => {
          const n = dayValue(d), open = isOpen(d), x = point(j), y = Y(n ?? 0);
          const tick = range === 0 ? LETTERS[weekday(d.date)] : (j % k === 0 || j === num - 1 ? String(Number(d.date.slice(8))) : "");
          const desc = describe(d);
          return (
            <g key={d.date} data-date={d.date} role="button" tabIndex={d.date === selected ? 0 : -1} aria-label={desc} aria-pressed={d.date === selected}
              onClick={() => onSelect(d.date)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(d.date); }
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); move(d.date, e.key === "ArrowLeft" ? -1 : 1); }
              }}>
              <title>{desc}</title>
              <rect x={x - gap / 2} y="1" width={gap} height="197" fill="transparent" />
              {n !== null && <rect data-i={j} data-day={d.date} data-open={open || undefined} x={x - bw / 2} y={y} width={bw} height={172 - y} rx={range ? 1.5 : 5}
                fill={open ? "var(--surface)" : d.status === "LATE" ? "var(--s-late)" : "var(--s-hbar)"}
                {...(open ? { stroke: "var(--s-dashed)", strokeDasharray: "4 3", strokeWidth: 1.4 } : {})} />}
              {range === 0 && <text className="s-printed" x={x} y={y - 7} textAnchor="middle">{n ?? "–"}</text>}
              <text textAnchor="middle" x={x} y="194">{tick}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
