"use client";
// Today's day ribbon (design v3, D43): the day from early morning to a little after now. Each bloating record
// is drawn as strength steps on the fixed 0 to 10 scale, with the number printed; meals and activities are
// marks below. It shows what was logged and when; it never measures or suggests a body size.
import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { formatClock, localParts } from "@/lib/time";

export type RibbonEpisode = { start: number; end: number | null; samples: Array<{ at: number; strength: number }> };
const fill = (n: number) => (n <= 3 ? "var(--score-mild)" : n <= 6 ? "var(--score-moderate)" : n <= 8 ? "var(--score-strong)" : "var(--score-severe)");

export function DayRibbon({ episodes, meals, activities, now, zone, units, noBloatingAt, label, height = 84 }: {
  episodes: RibbonEpisode[]; meals: number[]; activities: number[]; now: number | null; zone: string; units: "us" | "metric"; noBloatingAt?: number | null; label: string; height?: number;
}) {
  const box = useRef<HTMLElement>(null);
  const [cw, setCw] = useState(340);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCw(el.clientWidth || 340));
    ro.observe(el);
    setCw(el.clientWidth || 340);
    return () => ro.disconnect();
  }, []);
  const min = (ms: number) => { const p = localParts(ms, zone); return p.h * 60 + p.mi; };
  const nowM = now === null ? null : min(now);
  const marks = [...episodes.map((e) => min(e.start)), ...meals.map(min), ...activities.map(min)];
  const from = Math.min(6 * 60, ...marks.map((m) => Math.floor((m - 30) / 60) * 60));
  const to = nowM !== null ? Math.min(24 * 60, Math.max(nowM + 150, 15 * 60)) : 24 * 60;
  const W = Math.max(280, cw), H = height, pad = 2;
  const x = (m: number) => pad + ((Math.min(Math.max(m, from), to) - from) / (to - from)) * (W - pad * 2);
  const y = (v: number) => H - (v / 10) * (H - 10);
  const ticks = [3, 6, 9, 12, 15, 18, 21].map((h) => h * 60).filter((m) => m >= from && m <= to - 30);
  const tickLabel = (m: number) => {
    const h = Math.floor(m / 60);
    return units === "us" ? `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "am" : "pm"}` : `${String(h).padStart(2, "0")}:00`;
  };
  // A step lasts until the next reading, the end, or now (an open record); a day already over ends at its last mark.
  const steps = episodes.flatMap((e, ei) => e.samples.map((s, i) => {
    const next = e.samples[i + 1]?.at ?? e.end ?? now ?? s.at + 30 * 60000;
    const a = min(s.at);
    // Past midnight the step runs to the end of the ribbon.
    const b = next > s.at ? (next - s.at > 24 * 3600000 || min(next) < a ? 24 * 60 : min(next)) : a + 30;
    return { key: `${ei}-${i}`, a, b, v: s.strength };
  }));
  const words = [
    noBloatingAt ? `No bloating noted up to ${formatClock(noBloatingAt, zone, units)}.` : null,
    ...episodes.map((e) => `Bloating from ${formatClock(e.start, zone, units)}${e.end ? ` to ${formatClock(e.end, zone, units)}` : ", still going"}: strength ${e.samples.map((s) => `${s.strength} at ${formatClock(s.at, zone, units)}`).join(", then ")}.`),
    meals.length ? `${meals.length} ${meals.length === 1 ? "meal" : "meals"}.` : null,
    activities.length ? `${activities.length} ${activities.length === 1 ? "activity" : "activities"}.` : null,
  ].filter(Boolean).join(" ");
  return (
    <figure ref={box} className="flex flex-col gap-1.5">
      <svg viewBox={`0 -18 ${W} ${H + 48}`} width={W} height={H + 48} className="max-w-full overflow-visible" role="img" aria-label={`${label}: ${words || "nothing logged yet."}`}>
        <rect x={0} y={0} width={W} height={H} rx={12} fill="var(--subtle)" />
        {[2.5, 5, 7.5].map((v) => <line key={v} x1={pad} x2={W - pad} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray="2 4" />)}
        {noBloatingAt && (
          <g>
            <rect x={x(from)} y={H - 7} width={Math.max(0, x(min(noBloatingAt)) - x(from))} height={7} rx={3.5} fill="var(--brand)" opacity={0.35} />
            <circle cx={x(min(noBloatingAt))} cy={H - 3.5} r={7} fill="var(--brand)" />
            <path d={`M${x(min(noBloatingAt)) - 3} ${H - 3.5} l2 2 l4 -4`} stroke="var(--on-brand)" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {steps.map((s) => (
          <motion.g key={s.key} initial={{ scaleX: 0, opacity: 0.4 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }} style={{ originX: `${x(s.a)}px`, transformBox: "view-box" }}>
            <rect x={x(s.a)} y={y(s.v)} width={Math.max(16, x(s.b) - x(s.a))} height={H - y(s.v)} rx={4} fill={fill(s.v)} stroke={s.v <= 3 ? "var(--control)" : "none"} strokeWidth={s.v <= 3 ? 1 : 0} />
            <text x={x(s.a) + 4} y={y(s.v) - 4} fill="var(--ink)" fontSize={11} fontWeight={600}>{s.v}</text>
          </motion.g>
        ))}
        {nowM !== null && (
          <g>
            <line x1={x(nowM)} x2={x(nowM)} y1={0} y2={H + 4} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="3 2" />
            <rect x={x(nowM) - 17} y={-16} width={34} height={15} rx={7.5} fill="var(--ink)" />
            <text x={x(nowM)} y={-5} textAnchor="middle" fill="var(--surface)" fontSize={10} fontWeight={600}>Now</text>
          </g>
        )}
        {meals.map((m, i) => <circle key={`m${i}`} cx={x(min(m))} cy={H + 11} r={4.5} fill="var(--meal)"><title>{`Meal, ${formatClock(m, zone, units)}`}</title></circle>)}
        {activities.map((a, i) => <rect key={`a${i}`} x={x(min(a)) - 4} y={H + 7} width={8} height={8} rx={2} fill="var(--move)"><title>{`Activity, ${formatClock(a, zone, units)}`}</title></rect>)}
        {ticks.map((m) => <text key={m} x={x(m)} y={H + 28} textAnchor="middle" fill="var(--ink-faint)" fontSize={10.5} fontWeight={500}>{tickLabel(m)}</text>)}
      </svg>
      <figcaption className="flex flex-wrap gap-x-3 gap-y-1 text-[0.75rem] text-ink-muted">
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-meal" />Meal</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-[2px] bg-move" />Activity</span>
        <span>Strength 0 to 10, as logged</span>
      </figcaption>
    </figure>
  );
}
