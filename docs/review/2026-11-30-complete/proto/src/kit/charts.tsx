// Charts for the prototype. Rules from the app's chart kit (DECISIONS choice 36): Bloat Score always on a fixed
// 0 to 10 scale in the score ramp with its number printed; unknown is "?" or a gap, never 0; every chart has a
// table twin and words; Hide charts hides the drawing and keeps the numbers.
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bar, BarChart, Cell, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { cn } from "cn";
import { balloonWidth, BALLOON_LABEL_INSIDE } from "@/lib/balloons";
import { DUR } from "@/lib/motion";
import { clock, type DayLog } from "../data/store";
import { scoreFill, scoreInk, scoreRing, tween, useUi } from "./kit";

export function ChartGate({ children, words }: { children: ReactNode; words: ReactNode }) {
  const { hideCharts } = useUi();
  return hideCharts ? <div className="rounded-[14px] bg-inset px-3.5 py-3 text-[14px] leading-5"><p className="mb-1 text-[12.5px] font-semibold text-ink-2">Charts are hidden in You. Every number is still here.</p>{words}</div> : <>{children}</>;
}
export function Table({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <details className="group rounded-[14px] bg-inset px-3.5 py-2.5 text-[14px]">
      <summary className="cursor-pointer select-none font-semibold text-ink-2 marker:text-ink-3">Show as a table</summary>
      <div className="mt-2 max-h-64 overflow-auto">
        <table className="w-full text-left tnum"><caption className="sr-only">{caption}</caption>
          <thead><tr>{head.map((h) => <th key={h} className="py-1 pr-3 text-[12.5px] font-semibold text-ink-2">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-hair">{r.map((c, j) => <td key={j} className="py-1.5 pr-3">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}
export function ScoreKey() {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-ink-2" aria-label="Bloat Score colours">
      {[[1, "1 to 3"], [5, "4 to 6"], [7, "7 to 8"], [9, "9 to 10"]].map(([n, l]) => <span key={l} className="inline-flex items-center gap-1.5"><span className="size-3 rounded-[4px]" style={{ background: scoreFill(n as number), boxShadow: scoreRing(n as number) }} />{l}</span>)}
      <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-[4px] border border-dashed border-ink-3" />Not confirmed</span>
      <span className="inline-flex items-center gap-1.5"><span className="text-[11px] font-bold">?</span>No score</span>
    </div>
  );
}

// ---------- Today's ribbon: the day from early morning to midnight; strength steps on a fixed 0 to 10 scale ----------
export function DayRibbon({ log, now, ghost, label = "Today" }: { log: DayLog; now: number | null; ghost?: { at: number; strength: number } | null; label?: string }) {
  const { reduce } = useUi();
  const box = useRef<HTMLElement>(null);
  const [cw, setCw] = useState(340);
  useLayoutEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setCw(el.clientWidth || 340)); ro.observe(el); setCw(el.clientWidth || 340); return () => ro.disconnect(); }, []);
  const events = [...log.episodes.map((e) => e.start), ...log.meals.map((m) => m.at), ...log.taps.map((t) => t.at), ...log.bowels.map((b) => b.at)];
  const from = Math.min(6 * 60, ...events.map((m) => Math.floor((m - 30) / 60) * 60));
  const to = now !== null ? Math.min(24 * 60, Math.max(now + 150, 15 * 60)) : 24 * 60;
  const W = Math.max(280, cw), H = 84, pad = 2;
  const x = (m: number) => pad + ((m - from) / (to - from)) * (W - pad * 2);
  const y = (v: number) => H - (v / 10) * (H - 10);
  const ticks = [3, 6, 9, 12, 15, 18, 21].map((h) => h * 60).filter((m) => m >= from && m <= to - 30);
  const steps = log.episodes.flatMap((e) => e.samples.map((p, i) => ({ id: `${e.id}-${i}`, a: p.at, b: e.samples[i + 1]?.at ?? e.end ?? now ?? p.at + 30, v: p.strength, open: e.end === null && i === e.samples.length - 1 })));
  const words = [
    log.noBloatingAt !== null ? `No bloating noted up to ${clock(log.noBloatingAt)}.` : null,
    ...log.episodes.map((e) => `Bloating from ${clock(e.start)}${e.end ? ` to ${clock(e.end)}` : ", still going"}: strength ${e.samples.map((s) => `${s.strength} at ${clock(s.at)}`).join(", then ")}.`),
    log.meals.length ? `${log.meals.length} ${log.meals.length === 1 ? "meal" : "meals"}.` : null,
  ].filter(Boolean).join(" ");
  return (
    <figure ref={box} className="flex flex-col gap-1.5">
      <svg viewBox={`0 -18 ${W} ${H + 48}`} width={W} height={H + 48} className="max-w-full overflow-visible" role="img" aria-label={`${label}: ${words || "nothing logged yet."}`}>
        <rect x={0} y={0} width={W} height={H} rx={12} className="fill-inset" />
        {[2.5, 5, 7.5].map((v) => <line key={v} x1={pad} x2={W - pad} y1={y(v)} y2={y(v)} className="stroke-hair" strokeDasharray="2 4" />)}
        {log.noBloatingAt !== null && (
          <motion.g initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={tween(reduce)}>
            <rect x={x(from)} y={H - 7} width={Math.max(0, x(log.noBloatingAt) - x(from))} height={7} rx={3.5} className="fill-brand/35" />
            <circle cx={x(log.noBloatingAt)} cy={H - 3.5} r={7} className="fill-brand" />
            <path d={`M${x(log.noBloatingAt) - 3} ${H - 3.5} l2 2 l4 -4`} className="stroke-on-brand" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        )}
        <AnimatePresence initial={false}>
          {steps.map((s) => (
            <motion.g key={s.id} initial={reduce ? false : { scaleX: 0, opacity: 0.4 }} animate={{ scaleX: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={tween(reduce, DUR.slow)} style={{ originX: `${x(s.a)}px`, transformBox: "view-box" }}>
              <rect x={x(s.a)} y={y(s.v)} width={Math.max(16, x(s.b) - x(s.a))} height={H - y(s.v)} rx={4} style={{ fill: scoreFill(s.v), boxShadow: scoreRing(s.v) }} className={s.v <= 3 ? "stroke-[var(--s-ring)]" : ""} strokeWidth={s.v <= 3 ? 1 : 0} />
              <text x={x(s.a) + 4} y={y(s.v) - 4} className="fill-ink text-[11px] font-semibold tnum">{s.v}</text>
            </motion.g>
          ))}
        </AnimatePresence>
        {ghost && (
          <g aria-hidden>
            <rect x={x(ghost.at)} y={y(ghost.strength)} width={Math.max(10, x(now ?? ghost.at + 20) - x(ghost.at)) || 10} height={H - y(ghost.strength)} rx={4} className="fill-transparent stroke-ink-2" strokeDasharray="4 3" strokeWidth={1.5} />
            <text x={x(ghost.at) + 4} y={y(ghost.strength) - 4} className="fill-ink-2 text-[11px] font-semibold">{ghost.strength}?</text>
          </g>
        )}
        {now !== null && (
          <g>
            <line x1={x(now)} x2={x(now)} y1={0} y2={H + 4} className="stroke-ink" strokeWidth={1.5} strokeDasharray="3 2" />
            <rect x={x(now) - 17} y={-16} width={34} height={15} rx={7.5} className="fill-ink" />
            <text x={x(now)} y={-5} textAnchor="middle" className="fill-card text-[10px] font-semibold">Now</text>
          </g>
        )}
        {log.meals.map((m) => <g key={m.id}><title>{`${m.text}, ${clock(m.at)}`}</title><circle cx={x(m.at)} cy={H + 11} r={4.5} className="fill-meal" /></g>)}
        {log.taps.map((t) => <g key={t.id}><title>{`Habit, ${clock(t.at)}`}</title><rect x={x(t.at) - 4} y={H + 7} width={8} height={8} rx={2} className="fill-move" /></g>)}
        {log.bowels.map((b) => <g key={b.id}><title>{`Bowel movement, ${clock(b.at)}`}</title><path d={`M${x(b.at)} ${H + 6} l4.5 8 h-9 z`} className="fill-bowel" /></g>)}
        {ticks.map((m) => <text key={m} x={x(m)} y={H + 28} textAnchor="middle" className="fill-ink-3 text-[10.5px] font-medium">{clock(m).replace(":00", "")}</text>)}
      </svg>
      <figcaption className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-ink-2">
        <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-full bg-meal" />Meal</span>
        <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-[2px] bg-move" />Habit</span>
        <span className="inline-flex items-center gap-1"><span className="size-0 border-x-[5px] border-b-[9px] border-x-transparent border-b-bowel" />Bowel movement</span>
      </figcaption>
    </figure>
  );
}

// ---------- History: daily Bloat Scores on the fixed 0 to 10 scale (Recharts), with a selected-day callout ----------
export type BarDay = { date: string; label: string; score: number | null; highest: number | null; status: string };
export function ScoreBars({ days, selected, onSelect, height = 180 }: { days: BarDay[]; selected: string | null; onSelect: (d: string) => void; height?: number }) {
  const { reduce } = useUi();
  const data = days.map((d) => ({ ...d, v: d.score ?? (d.status === "unconfirmed" ? d.highest : null), q: d.score === null && d.status !== "unconfirmed" ? 0.35 : null }));
  const idx = days.findIndex((d) => d.date === selected);
  return (
    <div tabIndex={0} role="group" aria-label="Daily Bloat Scores. Use the left and right arrow keys to choose a day."
      onKeyDown={(e) => { if (e.key === "ArrowLeft" && idx > 0) onSelect(days[idx - 1]!.date); if (e.key === "ArrowRight" && idx < days.length - 1) onSelect(days[idx + 1]!.date); }}
      className="rounded-[12px] outline-none focus-visible:ring-2 focus-visible:ring-brand">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 2, bottom: 0, left: -22 }} barCategoryGap="18%">
          <YAxis domain={[0, 10]} ticks={[0, 5, 10]} tick={{ fontSize: 11, fill: "var(--ink-3)" }} axisLine={false} tickLine={false} />
          <XAxis dataKey="label" tick={{ fontSize: 10.5, fill: "var(--ink-3)" }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={8} />
          <ReferenceLine y={5} stroke="var(--hair)" strokeDasharray="3 4" />
          <Bar dataKey="v" stackId="d" radius={[5, 5, 2, 2]} isAnimationActive={!reduce} animationDuration={250} onClick={(_, i) => onSelect(days[i]!.date)} cursor="pointer">
            {data.map((d) => <Cell key={d.date} fill={d.status === "unconfirmed" ? "transparent" : scoreFill(d.v ?? 0)} stroke={d.status === "unconfirmed" ? "var(--ink-3)" : d.date === selected ? "var(--ink)" : (d.v ?? 0) <= 3 ? "var(--s-ring)" : "none"} strokeDasharray={d.status === "unconfirmed" ? "3 3" : undefined} strokeWidth={d.date === selected ? 2 : 1} />)}
          </Bar>
          <Bar dataKey="q" stackId="d" radius={[3, 3, 3, 3]} isAnimationActive={false} onClick={(_, i) => onSelect(days[i]!.date)} cursor="pointer">
            {data.map((d) => <Cell key={d.date} fill="transparent" stroke={d.date === selected ? "var(--ink)" : "var(--ink-3)"} strokeDasharray="2 2" />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ---------- Month calendar (heat map in the score ramp) ----------
export function MonthCalendar({ month, days, selected, onSelect }: { month: string; days: Map<string, BarDay>; selected: string | null; onSelect: (d: string) => void }) {
  const first = new Date(`${month}-01T12:00:00Z`);
  const lead = (first.getUTCDay() + 6) % 7;
  const n = new Date(first.getUTCFullYear(), first.getUTCMonth() + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: n }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
  return (
    <div>
      <div className="mb-1 grid grid-cols-7 text-center text-[11.5px] font-semibold text-ink-3">{["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} aria-hidden>{d}</span>)}</div>
      <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label="Month calendar of Bloat Scores">
        {cells.map((c, i) => {
          if (!c) return <span key={`x${i}`} />;
          const d = days.get(c);
          const v = d?.score ?? null;
          const on = c === selected;
          return (
            <button key={c} type="button" role="gridcell" aria-selected={on} onClick={() => onSelect(c)} disabled={!d}
              aria-label={`${c}: ${!d ? "no record" : v !== null ? `Bloat Score ${v}` : d.status === "unconfirmed" ? `highest logged ${d.highest}, not confirmed` : "no score"}`}
              className={cn("press relative flex aspect-square flex-col items-center justify-center rounded-[10px] text-[12px] font-semibold tnum disabled:opacity-40", on && "ring-2 ring-ink")}
              style={d && v !== null ? { background: scoreFill(v), color: scoreInk(v), boxShadow: on ? undefined : scoreRing(v) } : undefined}>
              {d && v === null && <span className={cn("absolute inset-0 rounded-[10px] border border-dashed", d.status === "unconfirmed" ? "border-ink-3" : "border-hair")} />}
              <span className="relative text-[10px] font-medium opacity-75">{Number(c.slice(8))}</span>
              <span className="relative leading-none">{d ? (v ?? (d.status === "unconfirmed" ? d.highest : "?")) : ""}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Your journey: a line with genuine gaps for missing data ----------
export function TrendLine({ points, usual, height = 170 }: { points: { label: string; v: number | null }[]; usual: number | null; height?: number }) {
  const { reduce } = useUi();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={points} margin={{ top: 10, right: 6, bottom: 0, left: -22 }}>
        <YAxis domain={[0, 10]} ticks={[0, 5, 10]} tick={{ fontSize: 11, fill: "var(--ink-3)" }} axisLine={false} tickLine={false} />
        <XAxis dataKey="label" tick={{ fontSize: 10.5, fill: "var(--ink-3)" }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={14} />
        {usual !== null && <ReferenceLine y={usual} stroke="var(--pattern)" strokeDasharray="5 4" label={{ value: `Your usual ${usual}`, position: "insideTopRight", fontSize: 11, fill: "var(--pattern)" }} />}
        <Line dataKey="v" stroke="var(--brand)" strokeWidth={2.5} dot={{ r: 2.5, fill: "var(--brand)" }} connectNulls={false} isAnimationActive={!reduce} animationDuration={300} />
      </LineChart>
    </ResponsiveContainer>
  );
}

// ---------- Doughnut: only for parts of one stated total ----------
export function Doughnut({ parts, total, center }: { parts: { label: string; n: number; color: string; dashed?: boolean }[]; total: number; center: ReactNode }) {
  const { reduce } = useUi();
  return (
    <div className="flex items-center gap-4">
      <div className="relative size-[132px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={parts.filter((p) => p.n > 0)} dataKey="n" innerRadius={44} outerRadius={64} paddingAngle={2} stroke="var(--card)" strokeWidth={2} startAngle={90} endAngle={-270} isAnimationActive={!reduce} animationDuration={300}>
              {parts.filter((p) => p.n > 0).map((p) => <Cell key={p.label} fill={p.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>
      </div>
      <ul className="flex flex-1 flex-col gap-1.5 text-[13.5px]">
        {parts.map((p) => <li key={p.label} className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-2"><span className="size-3 rounded-[4px]" style={{ background: p.color }} />{p.label}</span><span className="font-semibold tnum">{p.n} of {total}</span></li>)}
      </ul>
    </div>
  );
}

// ---------- Balloons: the approved comparison; area is honest, the scale fixed, the numbers exact ----------
export function Balloon({ value, label, days, flip }: { value: number | null; label: string; days: number; flip?: boolean }) {
  const { reduce } = useUi();
  const w = balloonWidth(value);
  const text = value === null ? "No average" : value.toFixed(1);
  const inside = w !== null && w >= BALLOON_LABEL_INSIDE;
  return (
    <div className="flex flex-col items-center">
      {!inside && <span className="mb-1.5 text-[17px] font-semibold tnum">{text}</span>}
      {w === null ? null : w === 0 ? <span aria-hidden className="block size-5 rounded-full border-2 border-dashed border-ink-3" /> : (
        <motion.span aria-hidden initial={false} animate={{ width: w, height: w }} transition={tween(reduce, 0.18)}
          className="flex items-center justify-center rounded-full font-semibold tnum"
          style={{ background: `radial-gradient(circle at 34% 28%, rgb(255 255 255 / 0.28), transparent 46%), ${scoreFill(value ?? 0)}`, color: scoreInk(value ?? 0), boxShadow: `${scoreRing(value ?? 0)}, 0 6px 14px rgb(16 24 40 / 0.10)`, fontSize: Math.min(30, Math.max(15, Math.round(w * 0.24))) }}>
          {inside ? text : null}
        </motion.span>
      )}
      {w !== null && w > 0 && <svg width="20" height="30" viewBox="0 0 20 30" aria-hidden><path d={flip ? "M10 0 C 16 9, 4 18, 10 30" : "M10 0 C 4 9, 16 18, 10 30"} fill="none" stroke="var(--s-ring)" strokeWidth={1.25} /></svg>}
      <span className="mt-1.5 text-[14px] font-semibold">{label}</span>
      <span className="text-[13px] text-ink-2 tnum">{days} {days === 1 ? "day" : "days"}</span>
    </div>
  );
}
export function useGradId() { return useId().replace(/:/g, ""); }
export function HourBars({ bands }: { bands: { label: string; n: number }[] }) {
  const max = Math.max(1, ...bands.map((b) => b.n));
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="flex h-[120px] items-end gap-2" role="list" aria-label="Bloating start times by part of the day">
      {bands.map((b, i) => (
        <button key={b.label} type="button" role="listitem" onClick={() => setSel(i === sel ? null : i)} aria-label={`${b.label}: ${b.n} episodes`} className="press flex flex-1 flex-col items-center gap-1.5">
          <span className="text-[12.5px] font-semibold tnum">{b.n}</span>
          <span className={cn("w-full rounded-t-[6px] rounded-b-[2px] bg-brand", sel === i && "ring-2 ring-ink ring-offset-2 ring-offset-card")} style={{ height: `${Math.max(4, (b.n / max) * 76)}px` }} />
          <span className="text-[11.5px] text-ink-2">{b.label}</span>
        </button>
      ))}
    </div>
  );
}
