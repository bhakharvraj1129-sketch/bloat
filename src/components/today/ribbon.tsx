"use client";
// Approved Today ribbon. Geometry uses real instants, including 23/25-hour days. Unknown ends
// remain unknown, and exact readings are also available as words and a table.
import { useLayoutEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { formatClockNoted, localDate } from "@/lib/time";
import { ribbonGeometry, type RibbonEpisode } from "@/lib/day-ribbon";
import { scoreFill, scoreOutline, TableView } from "@/components/chart-kit";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { DUR, EASE_OUT } from "@/lib/motion";
export type { RibbonEpisode } from "@/lib/day-ribbon";

/**
 * `inCard`: drawn inside Today's card. The key line then counts what is marked (2 meals, 1 activity) and gives the
 * strength readings in order, and the table button sits at the end of that line, so the day reads in words too.
 */
export function DayRibbon({ date, episodes, meals, activities, now, zone, units, noBloatingAt, label, hide = false, inCard = false }: {
  date: string; episodes: RibbonEpisode[]; meals: number[]; activities: number[]; now: number | null; zone: string;
  units: "us" | "metric"; noBloatingAt?: number | null; label: string; hide?: boolean; inCard?: boolean;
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
  const W = Math.max(280, cw), H = 76, pad = 2;
  const x = (at: number) => pad + ((Math.min(Math.max(at, from), to) - from) / (to - from)) * (W - pad * 2);
  // Meals and activities logged close together would cover each other. Each mark keeps its real time (its x);
  // one that would touch the mark before it moves down a lane instead. Every event is also in words and the table.
  const marks = [...meals.map((at) => ({ at, kind: "meal" as const })), ...activities.map((at) => ({ at, kind: "activity" as const }))]
    .sort((a, b) => a.at - b.at);
  const laneEnds: number[] = [];
  const placed = marks.map((mk) => {
    const cx = x(mk.at);
    let lane = laneEnds.findIndex((end) => cx - end >= 11);
    if (lane === -1) { lane = laneEnds.length; laneEnds.push(cx); } else laneEnds[lane] = cx;
    return { ...mk, cx, lane };
  });
  const lanes = Math.max(1, laneEnds.length);
  const below = 48 + (lanes - 1) * 11;
  const y = (v: number) => H - (v / 10) * (H - 10);
  const clock = (at: number) => `${localDate(at, zone) === date ? "" : `${localDate(at, zone)}, `}${formatClockNoted(at, zone, units)}`;
  const words = [
    noBloatingAt != null ? `No bloating noted up to ${clock(noBloatingAt)}.` : null,
    ...episodes.map((e) => `Bloating from ${clock(e.start)}${e.end != null ? ` to ${clock(e.end)}` : e.open ? ", still going" : ", end not logged"}: strength ${e.samples.map((s) => `${s.strength} at ${clock(s.at)}`).join(", then ") || "not recorded"}.`),
    meals.length ? `${meals.length} ${meals.length === 1 ? "meal" : "meals"}.` : null,
    activities.length ? `${activities.length} ${activities.length === 1 ? "activity" : "activities"}.` : null,
  ].filter(Boolean).join(" ");
  // The readings of the day in order (a second episode starts a new run): "5 → 7", or "5 → 7, then 3".
  const readings = episodes.map((e) => [...e.samples].sort((a, b) => a.at - b.at).map((s) => s.strength).join(" → ")).filter(Boolean).join(", then ");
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
        <svg viewBox={`0 -18 ${W} ${H + below}`} width={W} height={H + below} className="max-w-full overflow-visible" role="img" aria-label={`${label}: ${words || "nothing logged yet."}`}>
          <rect x={0} y={0} width={W} height={H} rx={12} fill="var(--subtle)" />
          {[2.5, 5, 7.5].map((v) => <line key={v} x1={pad} x2={W - pad} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray="2 4" />)}
          {noBloatingAt != null && <g>
            <rect x={x(from)} y={H - 7} width={Math.max(0, x(noBloatingAt) - x(from))} height={7} rx={3.5} fill="var(--brand)" opacity={0.35} />
            <circle cx={x(noBloatingAt)} cy={H - 3.5} r={7} fill="var(--brand)" />
            <path d={`M${x(noBloatingAt) - 3} ${H - 3.5} l2 2 l4 -4`} stroke="var(--on-brand)" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>}
          {/* Now first, so a reading's number that sits on the line is drawn over it (with a halo in the plot colour). */}
          {now !== null && <g>
            <line x1={x(now)} x2={x(now)} y1={0} y2={H + 4} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="3 2" />
            <rect x={Math.max(0, Math.min(W - 34, x(now) - 17))} y={-16} width={34} height={15} rx={7.5} fill="var(--ink)" />
            <text x={Math.max(17, Math.min(W - 17, x(now)))} y={-5} textAnchor="middle" fill="var(--surface)" fontSize={10} fontWeight={600}>Now</text>
          </g>}
          {steps.map((s) => <m.g key={s.key} initial={reduce ? false : { scaleX: 0, opacity: 0.4 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ duration: reduce ? 0 : DUR.slow, ease: EASE_OUT }} style={{ originX: `${x(s.a)}px`, transformBox: "view-box" }}>
            {s.point
              ? <circle cx={x(s.a)} cy={y(s.v)} r={3} fill={scoreFill(s.v)} stroke="var(--control)" />
              : <rect x={x(s.a)} y={y(s.v)} width={Math.max(0, x(s.b) - x(s.a))} height={H - y(s.v)} rx={4} fill={scoreFill(s.v)} stroke={scoreOutline(s.v)} strokeWidth={1} />}
            <text x={Math.min(W - 14, x(s.a) + 4)} y={y(s.v) - 4} fill="var(--ink)" fontSize={11} fontWeight={600} stroke="var(--subtle)" strokeWidth={3} paintOrder="stroke" strokeLinejoin="round">{s.v}</text>
          </m.g>)}
          {placed.map((mk, i) => mk.kind === "meal"
            ? <circle key={`m${i}`} data-mark="meal" data-lane={mk.lane} cx={mk.cx} cy={H + 11 + mk.lane * 11} r={4.5} fill="var(--meal)" stroke="var(--surface)" strokeWidth={1.5}><title>{`Meal, ${clock(mk.at)}`}</title></circle>
            : <rect key={`a${i}`} data-mark="activity" data-lane={mk.lane} x={mk.cx - 4.5} y={H + 6.5 + mk.lane * 11} width={9} height={9} rx={2} fill="var(--move)" stroke="var(--surface)" strokeWidth={1.5}><title>{`Activity, ${clock(mk.at)}`}</title></rect>)}
          {ticks.map((at) => <text key={at} x={x(at)} y={H + 28 + (lanes - 1) * 11} textAnchor={x(at) < 24 ? "start" : "middle"} fill="var(--ink-faint)" fontSize={10.5} fontWeight={500}>{formatClockNoted(at, zone, units).replace(":00", "")}</text>)}
        </svg>
        {inCard ? <div className="flex flex-wrap items-center justify-between gap-x-3">
          <figcaption className="flex min-w-0 flex-wrap gap-x-3 gap-y-1 text-[0.8125rem] text-ink-muted">
            {/* Only what is there: a count of zero is not drawn as a key. */}
            {meals.length > 0 && <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full bg-meal" />{meals.length} {meals.length === 1 ? "meal" : "meals"}</span>}
            {activities.length > 0 && <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-[2px] bg-move" />{activities.length} {activities.length === 1 ? "activity" : "activities"}</span>}
            {readings && <span className="tabular">Strength {readings}</span>}
          </figcaption>
          <TableView inline caption={`${label}: logged times and strength`} head={["Time", "Entry", "Details"]} rows={rows.map(([at, kind, detail]) => [clock(at), kind, detail])} />
        </div> : <figcaption className="flex flex-wrap gap-x-3 gap-y-1 text-[0.75rem] text-ink-muted">
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-meal" />Meal</span>
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-[2px] bg-move" />Activity</span>
          <span>Strength 0 to 10, as logged</span>
        </figcaption>}
      </>}
      {hide && words && <p className="t-caption">{words}</p>}
      {(!inCard || hide) && <TableView caption={`${label}: logged times and strength`} head={["Time", "Entry", "Details"]} rows={rows.map(([at, kind, detail]) => [clock(at), kind, detail])} />}
    </figure>
  );
}
