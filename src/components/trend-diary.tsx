"use client";

import { useRef } from "react";
import * as m from "motion/react-m";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, diffDays, formatDate } from "@/lib/time";

type DiaryDay = { date: string; score: number | null; status: string };
type Props = { days: DiaryDay[]; today: string; end: string; firstAvailable: string; range: number; selected: string; select: (date: string) => void; setRange: (range: number) => void; goToRange: (end: string) => void; dateFormat: "MM/DD" | "DD/MM" };

export function TrendDiary({ days, today, end, firstAvailable, range, selected, select, setRange, goToRange, dateFormat }: Props) {
  const last = useRef(selected);
  const reduced = useReduceMotion();
  const first = addDays(end, 1 - range);
  const byDate = new Map(days.map(day => [day.date, day]));
  const chart = Array.from({ length: range }, (_, i) => {
    const date = addDays(first, i);
    const day = byDate.get(date);
    return { date, score: day && (day.status === "CONFIRMED" || day.status === "LATE") ? day.score : null };
  });
  const index = Math.max(0, Math.min(range - 1, diffDays(selected, first)));
  const current = chart[index]!;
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
    const fraction = (clientX - rect.left - 29) / (rect.width - 45);
    choose(Math.round(fraction * (range - 1)));
  }

  return <section className="diary-trend" aria-label="Bloating trend">
    <div className="diary-trend-head">
      <div><p>Daily Bloat Score</p><h2>{formatDate(current.date, dateFormat, false)}</h2></div>
      <div className="diary-range-controls">
      <button type="button" aria-label="Previous date range" disabled={first <= firstAvailable} onClick={() => goToRange(addDays(end, -range))}><ChevronLeft size={17} aria-hidden /></button>
      <label><span className="sr-only">Date range</span>
        <select aria-label="Date range" value={range} onChange={event => setRange(Number(event.target.value))}>
          <option value={7}>7 days</option><option value={14}>14 days</option><option value={30}>30 days</option>
        </select>
      </label>
      <button type="button" aria-label="Next date range" disabled={end >= today} onClick={() => goToRange(addDays(end, range))}><ChevronRight size={17} aria-hidden /></button>
      </div>
    </div>
    <div className="diary-trend-score">{current.score === null ? "No score" : <>{current.score}<small> / 10</small></>}</div>
    <div className="diary-trend-plot" role="slider" aria-label="History chart date" aria-valuemin={1} aria-valuemax={range} aria-valuenow={index + 1}
      aria-valuetext={formatDate(current.date, dateFormat, false) + ", " + valueText} tabIndex={0}
      onPointerDown={event => { last.current = selected; event.currentTarget.setPointerCapture(event.pointerId); track(event.clientX, event.currentTarget); }}
      onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) track(event.clientX, event.currentTarget); }}
      onKeyDown={event => {
        if (!["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
        event.preventDefault(); last.current = selected;
        choose(event.key === "Home" ? 0 : event.key === "End" ? range - 1 : index + (["ArrowLeft", "ArrowDown"].includes(event.key) ? -1 : 1));
      }}>
      <m.div className="diary-trend-canvas" key={range} initial={{opacity: reduced ? 1 : .4}} animate={{opacity:1}} transition={{duration:reduced?0:.18}}>
        <ResponsiveContainer width="100%" height="100%"><LineChart accessibilityLayer={false} data={chart} margin={{left:0,right:16,top:15,bottom:10}}>
          <CartesianGrid vertical={false} stroke="var(--diary-plot-grid)" />
          <XAxis dataKey="date" height={0} tick={false} axisLine={false} />
          <YAxis width={29} interval={0} ticks={[0, 5, 10]} domain={[0,10]} tick={{fill:"var(--diary-plot-ink)",fontSize:11}} axisLine={false} tickLine={false} />
          <Line dataKey="score" type="linear" connectNulls={false} isAnimationActive={false} stroke="var(--diary-plot-accent)" strokeWidth={2.5}
            dot={({ cx, cy, payload, index: dotIndex }) => payload?.score !== null && Number.isFinite(cy)
              ? <circle key={payload.date} cx={cx} cy={cy} r={dotIndex === index ? 5 : 3} fill="var(--diary-plot-accent)" stroke="var(--surface)" strokeWidth={1.1} data-day-dot={payload.date} data-value={payload.score} />
              : <g key={payload?.date ?? dotIndex} />} activeDot={false} />
        </LineChart></ResponsiveContainer>
      </m.div>
      <i className="diary-trend-cursor" style={{left:"calc(29px + (100% - 45px) * " + index / (range - 1) + ")"}} />
    </div>
    <div className="diary-trend-axis"><span>{formatDate(first, dateFormat, false)}</span><span>{formatDate(end, dateFormat, false)}</span></div>
    <details><summary>Show as a table</summary><table><caption className="sr-only">Daily Bloat Scores</caption><tbody>
      {chart.map(row => <tr key={row.date}><th scope="row">{formatDate(row.date, dateFormat, false)}</th><td>{row.score ?? "No score"}</td><td><button type="button" onClick={()=>{last.current=selected;select(row.date);}}>Open diary</button></td></tr>)}
    </tbody></table></details>
  </section>;
}
