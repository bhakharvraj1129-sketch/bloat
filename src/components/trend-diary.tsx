"use client";

import { useId, useRef, useState } from "react";
import * as m from "motion/react-m";
import { Area, Bar, CartesianGrid, ComposedChart, Line, Rectangle, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { SelectionPills } from "@/components/selection-pills";
import { SELECTION_SPRING } from "@/lib/motion";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { ChartColumn, ChevronLeft, ChevronRight, TrendingUp } from "lucide-react";
import { addDays, diffDays, formatDate } from "@/lib/time";
import { scoreFill, scoreOutline } from "@/components/chart-kit";

type DiaryDay = { date: string; score: number | null; status: string };
type Props = { days: DiaryDay[]; today: string; end: string; firstAvailable: string; range: number; selected: string; select: (date: string) => void; setRange: (range: number) => void; goToRange: (end: string) => void; dateFormat: "MM/DD" | "DD/MM" };

export function TrendDiary({ days, today, end, firstAvailable, range, selected, select, setRange, goToRange, dateFormat }: Props) {
  const last = useRef(selected);
  const gradient = useId();
  const [view, setView] = useState<"trend" | "bars">("trend");
  const reduced = useReduceMotion();
  const first = addDays(end, 1 - range);
  const byDate = new Map(days.map(day => [day.date, day]));
  const chart = Array.from({ length: range }, (_, i) => {
    const date = addDays(first, i);
    const day = byDate.get(date);
    return { date, position: i, score: day && (day.status === "CONFIRMED" || day.status === "LATE") ? day.score : null };
  });
  const index = Math.max(0, Math.min(range - 1, diffDays(selected, first)));
  const current = chart[index]!;
  const recorded = chart.filter(day => day.score !== null).length;
  const valueText = current.score === null ? "No recorded score" : current.score + " out of 10" + (byDate.get(current.date)?.status === "LATE" ? ", late review" : "");

  function choose(i: number) {
    const date = chart[Math.max(0, Math.min(range - 1, i))]?.date;
    if (date && date !== last.current) {
      last.current = date;
      select(date);
    }
  }

  function track(clientX: number, target: HTMLDivElement) {
    const rect = target.getBoundingClientRect();
    const fraction = (clientX - rect.left - 29) / Math.max(1, rect.width - 45);
    choose(view === "bars" ? Math.floor(fraction * range) : Math.round(fraction * (range - 1)));
  }

  return <section className="diary-trend" aria-label="Bloating trend">
    <div className="diary-trend-head">
      <div><p>Daily Bloat Score</p><h2>{formatDate(current.date, dateFormat, false)}</h2></div>
      <div className="diary-range-controls">
      <button type="button" aria-label="Previous date range" disabled={first <= firstAvailable} onClick={() => goToRange(addDays(end, -range))}><ChevronLeft size={17} aria-hidden /></button>
      <SelectionPills label="Date range" scope="history-range" value={range} select={setRange} appearance="range-pills"
        choices={[7, 14, 30].map(days => ({ value: days, label: `${days} days` }))} />
      <button type="button" aria-label="Next date range" disabled={end >= today} onClick={() => goToRange(addDays(end, range))}><ChevronRight size={17} aria-hidden /></button>
      </div>
    </div>
    <div className="trend-reading-row">
      <div className="diary-trend-score"><m.span key={current.date} initial={reduced ? false : { opacity: .62, y: 3 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : .15 }}>{current.score === null ? "No score" : <>{current.score}<small> / 10</small></>}</m.span></div>
      <SelectionPills label="Chart style" scope="history-style" value={view} select={setView}
        choices={[
          { value: "trend", label: "Trend", icon: <TrendingUp size={16} aria-hidden /> },
          { value: "bars", label: "Bars", icon: <ChartColumn size={16} aria-hidden /> },
        ]} />
    </div>
    <div className="diary-trend-plot" role="slider" aria-label="History chart date" aria-valuemin={1} aria-valuemax={range} aria-valuenow={index + 1}
      aria-valuetext={formatDate(current.date, dateFormat, false) + ", " + valueText} tabIndex={0}
      onPointerDown={event => { last.current = selected; event.currentTarget.setPointerCapture(event.pointerId); track(event.clientX, event.currentTarget); }}
      onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) track(event.clientX, event.currentTarget); }}
      onKeyDown={event => {
        if (!["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
        event.preventDefault(); last.current = selected;
        choose(event.key === "Home" ? 0 : event.key === "End" ? range - 1 : index + (["ArrowLeft", "ArrowDown"].includes(event.key) ? -1 : 1));
      }}>
      <m.div className="diary-trend-canvas" key={`${view}-${range}-${end}`}
        initial={reduced ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={reduced ? { duration: 0 } : SELECTION_SPRING}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart accessibilityLayer={false} data={chart} margin={{ left: 0, right: 16, top: 20, bottom: 10 }}
            barCategoryGap="35%">
            <defs><linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--diary-plot-accent)" stopOpacity={.32} />
              <stop offset="100%" stopColor="var(--diary-plot-accent)" stopOpacity={.015} />
            </linearGradient></defs>
            <CartesianGrid vertical={false} stroke="var(--diary-plot-grid)" strokeDasharray="3 5" />
            {view === "trend" ? <XAxis dataKey="position" type="number" scale="linear" domain={[0, range - 1]} height={0} hide xAxisId="position" />
              : <XAxis dataKey="date" height={0} hide xAxisId="days" />}
            <YAxis width={29} interval={0} ticks={[0, 5, 10]} domain={[0,10]} tick={{ fill: "var(--diary-plot-ink)", fontSize: 11 }} axisLine={false} tickLine={false} />
            {view === "trend" ? <>
              <Area xAxisId="position" dataKey="score" connectNulls={false} isAnimationActive={false} type="monotoneX" fill={`url(#${gradient})`} stroke="none" />
              <Line xAxisId="position" dataKey="score" type="monotoneX" connectNulls={false} isAnimationActive={false}
                stroke="var(--diary-plot-accent)" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round"
                dot={({ cx, cy, payload, index: dotIndex }) => typeof payload?.score === "number" && Number.isFinite(cy)
                  ? <g key={payload.date} data-day-dot={payload.date} data-value={payload.score}>
                    {dotIndex === index && <circle cx={cx} cy={cy} r={9} fill="var(--diary-plot-accent)" opacity={.18} />}
                    <circle cx={cx} cy={cy} r={dotIndex === index ? 5 : 3.5} fill="var(--surface)" stroke="var(--diary-plot-accent)" strokeWidth={2} />
                  </g>
                  : <g key={payload?.date ?? dotIndex} />} activeDot={false} />
            </> : <Bar xAxisId="days" dataKey="score" maxBarSize={27} radius={[5, 5, 0, 0]}
              isAnimationActive={!reduced} animationDuration={250} minPointSize={value => value === 0 ? 3 : 0}
              shape={props => {
                // Full redesign (9 Dec 2026), chart rules: each bar is in the score ramp with its number printed
                // above it (7 and 14 days; at 30 days the chosen day's number, and the table has them all). Light
                // steps keep their control-colour outline; the chosen day gets an ink outline. No score is a gap.
                const score = props.payload?.score;
                if (typeof score !== "number") return <g />;
                const picked = props.payload.date === current.date;
                const outline = scoreOutline(score);
                const cx = Number(props.x) + Number(props.width) / 2;
                return <g>
                  <Rectangle {...props} fill={scoreFill(score)} stroke={picked ? "var(--ink)" : outline === "none" ? "none" : outline}
                    strokeWidth={picked ? 1.75 : 1} data-day-bar={props.payload.date} data-value={score} />
                  {(range <= 14 || picked) && <text x={cx} y={Number(props.y) - 5} textAnchor="middle" fill="var(--ink)" fontSize={11.5}
                    fontWeight={picked ? 750 : 600} className="tabular" aria-hidden>{score}</text>}
                </g>;
              }} />}
          </ComposedChart>
        </ResponsiveContainer>
      </m.div>
      <i aria-hidden="true" className="diary-trend-cursor" style={{ left: view === "bars"
        ? `calc(29px + (100% - 45px) * ${(index + .5) / range})`
        : `calc(29px + (100% - 45px) * ${index / (range - 1)})` }} />
    </div>
    <div className="diary-trend-axis"><span>{formatDate(first, dateFormat, false)}</span><span>{formatDate(end, dateFormat, false)}</span></div>
    <p className="trend-coverage">{recorded} of {range} days scored</p>
    <details><summary>Show as a table</summary><table><caption className="sr-only">Daily Bloat Scores</caption><tbody>
      {chart.map(row => <tr key={row.date}><th scope="row">{formatDate(row.date, dateFormat, false)}</th><td>{row.score ?? "No score"}</td><td><button type="button" onClick={()=>{last.current=selected;select(row.date);}}>Open diary</button></td></tr>)}
    </tbody></table></details>
  </section>;
}
