"use client";
// Approved Today ribbon. Geometry uses real instants, including 23/25-hour days. Unknown ends
// remain unknown, and exact readings are also available as words and a table.
import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { formatClockNoted, localDate } from "@/lib/time";
import { ribbonGeometry, type RibbonEpisode } from "@/lib/day-ribbon";
import { scoreFill, scoreOutline, TableView } from "@/components/chart-kit";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { DUR, EASE_OUT } from "@/lib/motion";
export type { RibbonEpisode } from "@/lib/day-ribbon";

export function DayRibbon({ date, episodes, meals, activities, now, zone, units, noBloatingAt, label, hide = false }: {
  date: string; episodes: RibbonEpisode[]; meals: number[]; activities: number[]; now: number | null; zone: string;
  units: "us" | "metric"; noBloatingAt?: number | null; label: string; hide?: boolean;
}) {
  const box = useRef<HTMLElement>(null);
  const [cw, setCw] = useState(340);
  const reduce = useReduceMotion();
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCw(el.clientWidth || 340));
    ro.observe(el);
    setCw(el.clientWidth || 340);
    return () => ro.disconnect();
  }, []);
  const { from, to, steps, ticks } = ribbonGeometry(date, zone, now, episodes, [...meals, ...activities, ...(noBloatingAt != null ? [noBloatingAt] : [])]);
  const W = Math.max(280, cw), H = 84, pad = 2;
  const x = (at: number) => pad + ((Math.min(Math.max(at, from), to) - from) / (to - from)) * (W - pad * 2);
  const y = (v: number) => H - (v / 10) * (H - 10);
  const clock = (at: number) => `${localDate(at, zone) === date ? "" : `${localDate(at, zone)}, `}${formatClockNoted(at, zone, units)}`;
  const words = [
    noBloatingAt != null ? `No bloating noted up to ${clock(noBloatingAt)}.` : null,
    ...episodes.map((e) => `Bloating from ${clock(e.start)}${e.end != null ? ` to ${clock(e.end)}` : e.open ? ", still going" : ", end not logged"}: strength ${e.samples.map((s) => `${s.strength} at ${clock(s.at)}`).join(", then ") || "not recorded"}.`),
    meals.length ? `${meals.length} ${meals.length === 1 ? "meal" : "meals"}.` : null,
    activities.length ? `${activities.length} ${activities.length === 1 ? "activity" : "activities"}.` : null,
  ].filter(Boolean).join(" ");
  const rows: Array<[number, string, string]> = [
    ...episodes.flatMap((e): Array<[number, string, string]> => [
      [e.start, "Bloating started", e.end != null ? `Ended ${clock(e.end)}` : e.open ? "Still going" : "End not logged"],
      ...e.samples.map((s): [number, string, string] => [s.at, "Strength", String(s.strength)]),
    ]),
    ...meals.map((at): [number, string, string] => [at, "Meal", "Logged"]),
    ...activities.map((at): [number, string, string] => [at, "Activity", "Logged"]),
    ...(noBloatingAt != null ? [[noBloatingAt, "No bloating so far", "Noted"] as [number, string, string]] : []),
  ].sort((a, b) => a[0] - b[0]);
  return (
    <figure ref={box} className="flex flex-col gap-1.5">
      {!hide && <>
        <svg viewBox={`0 -18 ${W} ${H + 48}`} width={W} height={H + 48} className="max-w-full overflow-visible" role="img" aria-label={`${label}: ${words || "nothing logged yet."}`}>
          <rect x={0} y={0} width={W} height={H} rx={12} fill="var(--subtle)" />
          {[2.5, 5, 7.5].map((v) => <line key={v} x1={pad} x2={W - pad} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray="2 4" />)}
          {noBloatingAt != null && <g>
            <rect x={x(from)} y={H - 7} width={Math.max(0, x(noBloatingAt) - x(from))} height={7} rx={3.5} fill="var(--brand)" opacity={0.35} />
            <circle cx={x(noBloatingAt)} cy={H - 3.5} r={7} fill="var(--brand)" />
            <path d={`M${x(noBloatingAt) - 3} ${H - 3.5} l2 2 l4 -4`} stroke="var(--on-brand)" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>}
          {steps.map((s) => <motion.g key={s.key} initial={reduce ? false : { scaleX: 0, opacity: 0.4 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ duration: reduce ? 0 : DUR.slow, ease: EASE_OUT }} style={{ originX: `${x(s.a)}px`, transformBox: "view-box" }}>
            {s.point
              ? <circle cx={x(s.a)} cy={y(s.v)} r={3} fill={scoreFill(s.v)} stroke="var(--control)" />
              : <rect x={x(s.a)} y={y(s.v)} width={Math.max(0, x(s.b) - x(s.a))} height={H - y(s.v)} rx={4} fill={scoreFill(s.v)} stroke={scoreOutline(s.v)} strokeWidth={1} />}
            <text x={Math.min(W - 14, x(s.a) + 4)} y={y(s.v) - 4} fill="var(--ink)" fontSize={11} fontWeight={600}>{s.v}</text>
          </motion.g>)}
          {now !== null && <g>
            <line x1={x(now)} x2={x(now)} y1={0} y2={H + 4} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="3 2" />
            <rect x={Math.max(0, Math.min(W - 34, x(now) - 17))} y={-16} width={34} height={15} rx={7.5} fill="var(--ink)" />
            <text x={Math.max(17, Math.min(W - 17, x(now)))} y={-5} textAnchor="middle" fill="var(--surface)" fontSize={10} fontWeight={600}>Now</text>
          </g>}
          {meals.map((m, i) => <circle key={`m${i}`} cx={x(m)} cy={H + 11} r={4.5} fill="var(--meal)"><title>{`Meal, ${clock(m)}`}</title></circle>)}
          {activities.map((a, i) => <rect key={`a${i}`} x={x(a) - 4} y={H + 7} width={8} height={8} rx={2} fill="var(--move)"><title>{`Activity, ${clock(a)}`}</title></rect>)}
          {ticks.map((at) => <text key={at} x={x(at)} y={H + 28} textAnchor={x(at) < 24 ? "start" : "middle"} fill="var(--ink-faint)" fontSize={10.5} fontWeight={500}>{formatClockNoted(at, zone, units).replace(":00", "")}</text>)}
        </svg>
        <figcaption className="flex flex-wrap gap-x-3 gap-y-1 text-[0.75rem] text-ink-muted">
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-meal" />Meal</span>
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-[2px] bg-move" />Activity</span>
          <span>Strength 0 to 10, as logged</span>
        </figcaption>
      </>}
      {hide && words && <p className="t-caption">{words}</p>}
      <TableView caption={`${label}: logged times and strength`} head={["Time", "Entry", "Details"]} rows={rows.map(([at, kind, detail]) => [clock(at), kind, detail])} />
    </figure>
  );
}
