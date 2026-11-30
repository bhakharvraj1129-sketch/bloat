import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Table2, Utensils } from "lucide-react";
import { NHS_SOURCE_LABEL } from "@/lib/wording";
import { baselineMarker } from "@/lib/domain/insights";
import { config } from "../registry-lite";
import { TODAY, addDays, counts, dayNum, doctorLine, longDate, monthDay, range, sevenDay, shortDate, usual, weekdayLetter, type Day } from "../data";
import { Button, Logo, ScoreMark, Segmented, cx, scoreFill, scoreOutline, tween, useProto } from "./ui";

type Period = "week" | "month" | "all";
type View = "chart" | "calendar";

/** The app's day status words (history.tsx statusText) and the "your usual" marker (domain/insights.ts). */
function statusText(d: Day): string {
  if (d.status === "confirmed") return "Confirmed";
  if (d.status === "late") return "Late review";
  if (d.status === "unconfirmed") return d.highest !== null ? `Highest logged ${d.highest} · review to confirm` : "Review to confirm";
  return "Nothing logged";
}

function mark(d: Day | undefined, size?: "lg" | "xl") {
  if (!d || d.status === "none") return <ScoreMark value={null} kind="empty" size={size} />;
  if (d.status === "unconfirmed") return <ScoreMark value={d.highest} kind="unconfirmed" size={size} />;
  return <ScoreMark value={d.score} size={size} />;
}

export function History({ days, selected, select, info }: { days: Day[]; selected: string | null; select: (d: string) => void; info: (w: string) => void }) {
  const { desk, hideCharts } = useProto();
  const [view, setView] = useState<View>("chart");
  const [period, setPeriod] = useState<Period>("month");
  const avg = sevenDay(days);
  const line = doctorLine(days);
  const u = usual(days);
  const c = counts(days);
  const sel = days.find((d) => d.date === selected) ?? days[days.length - 1];

  if (days.length === 0) {
    return (
      <div className="page">
        <header className="head-text"><h1 className="t-title">History</h1></header>
        <section className="card stack" style={{ alignItems: "flex-start" }}>
          <h2 className="t-section">No days yet</h2>
          <p className="t-meta">Log bloating or a meal on Today and your days will appear here.</p>
        </section>
        <section className="card stack-s">
          <p className="t-label">7-day average</p>
          <p className="t-meta">Needs 4 scored days in the last 7. You have 0.</p>
        </section>
      </div>
    );
  }

  const shown = period === "week" ? days.filter((d) => d.date >= addDays(TODAY, -7)) : period === "month" ? days.filter((d) => d.date >= addDays(TODAY, -30)) : days;
  const panel = sel ? <DayPanel day={sel} days={days} u={u} confirmed={c.confirmed} select={select} info={info} /> : null;

  const main = (
    <>
      <header className="head-text"><h1 className="t-title">History</h1></header>
      {line.show && (
        <aside aria-label="A note from the NHS" className="docline">
          <p>{config.doctorSentence}</p>
          <p className="t-cap">You logged bloating on {line.days} of the last {line.window} days. {NHS_SOURCE_LABEL} · <button type="button" className="link" onClick={() => info("When to get medical help")}>When to get medical help</button></p>
          <button type="button" className="link" style={{ alignSelf: "flex-start", fontSize: 13 }} onClick={() => info("I've spoken to a doctor about this")}>I&apos;ve spoken to a doctor about this</button>
        </aside>
      )}
      <section className="card" aria-labelledby="avg" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div className="stack-s"><p className="t-label" id="avg">7-day average</p><p className="t-meta">{avg.available ? `Average of ${avg.days} days (${avg.late} late)` : `Needs 4 scored days in the last 7. You have ${avg.days}.`}</p>
          {avg.available && <p className="t-cap">{range(avg.from, avg.to)}</p>}</div>
        <span className="t-hero" style={{ fontSize: 48 }}>{avg.available ? avg.value.toFixed(1) : "–"}</span>
      </section>
      {!hideCharts && (
        <>
          <Segmented label="Show your days as" value={view} onChange={setView} options={[{ value: "chart", label: "Chart" }, { value: "calendar", label: "Calendar" }]} />
          {view === "chart"
            ? <ChartCard days={shown} all={days} period={period} setPeriod={setPeriod} selected={sel?.date ?? null} select={select} />
            : <CalendarCard days={days} selected={sel?.date ?? null} select={select} />}
        </>
      )}
      {hideCharts && <p className="t-cap">Charts are hidden in You. Every number is still here.</p>}
      {!desk && panel}
      <section className="stack" aria-labelledby="yd">
        <h2 className="t-section" id="yd">Your days</h2>
        <div className="group">
          {[...days].reverse().slice(0, desk ? 12 : 8).map((d) => {
            const b = d.status === "confirmed" ? baselineMarker(d.score, u, c.confirmed) : null;
            return (
              <button key={d.date} type="button" className={cx("rowi", sel?.date === d.date && "sel")} aria-current={sel?.date === d.date || undefined} onClick={() => select(d.date)}>
                {mark(d)}
                <span className="grow"><span className="t-strong">{shortDate(d.date)}{d.date === addDays(TODAY, -1) ? " · yesterday" : ""}</span><span className="t-cap">{statusText(d)}{b ? ` · ${b} your usual` : ""}</span></span>
                <span className="t-cap tab" style={{ textAlign: "right" }}>{d.entries.filter((e) => e.kind === "bloating").length} episode{d.entries.filter((e) => e.kind === "bloating").length === 1 ? "" : "s"}<br />{d.entries.filter((e) => e.kind === "meal").length} meals</span>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
  return desk ? (
    <div className="desk-cols"><div className="desk-main"><div className="page">{main}</div></div><aside className="panel" aria-label="Chosen day">{panel}</aside></div>
  ) : <div className="page">{main}</div>;
}

/** The chosen day: what it was, then its entries. Phones show it under the chart, computers beside it. */
function DayPanel({ day, days, u, confirmed, select, info }: { day: Day; days: Day[]; u: number | null; confirmed: number; select: (d: string) => void; info: (w: string) => void }) {
  const { reduce, desk } = useProto();
  const idx = days.findIndex((d) => d.date === day.date);
  const prev = days[idx - 1]; const next = days[idx + 1];
  const b = day.status === "confirmed" ? baselineMarker(day.score, u, confirmed) : null;
  return (
    <section className="stack" aria-labelledby="cd" aria-live="polite">
      {!desk && <h2 className="t-section" id="cd">Chosen day</h2>}
      {desk && <p className="t-label" id="cd">Chosen day</p>}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={day.date} className="card stack" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }} transition={tween(reduce, 0.15)}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {mark(day, "xl")}
            <div className="stack-s" style={{ minWidth: 0 }}>
              <p className="t-strong" style={{ fontSize: 18 }}>{longDate(day.date)}</p>
              <p className="t-meta">{day.score !== null ? `Bloat Score ${day.score} · ` : ""}{statusText(day)}{b ? ` · ${b} your usual` : ""}</p>
            </div>
          </div>
          {day.entries.length > 0 ? (
            <div className="group" style={{ background: desk ? "var(--surface)" : "var(--ground)" }}>
              {day.entries.map((e, k) => (
                <div key={k} className="rowi" style={{ minHeight: 46, padding: "10px 12px" }}>
                  <span className="t-meta tab" style={{ width: 60, flexShrink: 0 }}>{e.time}</span>
                  <span aria-hidden style={{ color: "var(--ink-muted)", display: "inline-flex" }}>{e.kind === "meal" ? <Utensils size={16} /> : <Logo size={16} />}</span>
                  <span className="grow">{e.kind === "bloating" ? `Bloating, strongest ${e.strength}` : e.text}</span>
                </div>
              ))}
            </div>
          ) : <p className="t-meta">Nothing logged this day.</p>}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Button variant="icon" aria-label="Previous day" disabled={!prev} onClick={() => prev && select(prev.date)}><ChevronLeft size={22} aria-hidden /></Button>
            <Button variant="icon" aria-label="Next day" disabled={!next} onClick={() => next && select(next.date)}><ChevronRight size={22} aria-hidden /></Button>
            <Button variant="tonal" style={{ marginLeft: "auto" }} onClick={() => info(`Open ${monthDay(day.date)}`)}>Open {monthDay(day.date)}</Button>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

/** Daily Bloat Score: fixed 0 to 10 scale, score colours, number printed for the chosen day, "?" for no score. */
function ChartCard({ days, all, period, setPeriod, selected, select }: { days: Day[]; all: Day[]; period: Period; setPeriod: (p: Period) => void; selected: string | null; select: (d: string) => void }) {
  const [table, setTable] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(340);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(260, Math.round(el.clientWidth))));
    ro.observe(el); setW(Math.max(260, Math.round(el.clientWidth)));
    return () => ro.disconnect();
  }, []);
  const H = 176, L = 22, R = 6, T = 22, B = 30;
  const pw = W - L - R, ph = H - T - B;
  const n = Math.max(1, days.length);
  const slot = pw / n;
  const bw = Math.max(3, Math.min(28, slot - 2));
  const y = (v: number) => T + ph - (v / 10) * ph;
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => { if (selected && !days.some((d) => d.date === selected)) { const last = days[days.length - 1]; if (last) select(last.date); } }, [days, selected, select]);
  const labelEvery = period === "week" ? 1 : period === "month" ? 7 : 10;
  const selIdx = days.findIndex((d) => d.date === selected);
  const minGap = Math.ceil(46 / slot); // keep date labels from touching the chosen day's label
  return (
    <section className="card stack" aria-labelledby="dbs">
      <div className="row-between" style={{ alignItems: "center", flexWrap: "wrap" }}>
        <div className="stack-s"><h2 className="t-label" id="dbs">Daily Bloat Score</h2><p className="t-cap">{range(days[0]?.date ?? null, days[days.length - 1]?.date ?? null)}</p></div>
        <div style={{ minWidth: 200 }}><Segmented small label="Period" value={period} onChange={setPeriod} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "all", label: "All" }]} /></div>
      </div>
      <div ref={box}>
      <svg ref={ref} className="chart" viewBox={`0 0 ${W} ${H}`} role="img" tabIndex={0}
        aria-label={`Daily Bloat Score, ${range(days[0]?.date ?? null, days[days.length - 1]?.date ?? null)}. Use the arrow keys to choose a day.`}
        onKeyDown={(e) => {
          const i = days.findIndex((d) => d.date === selected);
          const k = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
          if (k === null) return; e.preventDefault();
          const d = days[Math.max(0, Math.min(days.length - 1, k))]; if (d) select(d.date);
        }}>
        {[0, 5, 10].map((v) => (
          <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth={1} />
            <text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize={11} fill="var(--ink-muted)">{v}</text></g>
        ))}
        {days.map((d, i) => {
          const cxp = L + slot * i + slot / 2;
          const x = cxp - bw / 2;
          const isSel = d.date === selected;
          const v = d.status === "unconfirmed" ? d.highest : d.score;
          const top = v === null ? null : y(Math.max(v, 0.15));
          const r = Math.min(4, bw / 2);
          const path = top === null ? null : `M${x},${y(0)} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${y(0)} Z`;
          return (
            <g key={d.date} className="bar" onClick={() => select(d.date)} aria-hidden>
              <rect x={L + slot * i} y={T - 18} width={slot} height={ph + 18 + B - 6} fill="transparent" />
              {isSel && <rect x={L + slot * i + 0.5} y={T - 18} width={slot - 1} height={ph + 18} rx={6} fill="var(--brand-tint)" />}
              {path && d.status === "confirmed" && <path d={path} fill={scoreFill(v)} stroke={scoreOutline(v) === "none" ? "none" : "var(--control)"} strokeWidth={1} />}
              {path && d.status === "late" && <path d={path} fill="var(--surface)" stroke={scoreOutline(v) === "none" ? scoreFill(v) : "var(--control)"} strokeWidth={1.75} />}
              {path && d.status === "unconfirmed" && <path d={path} fill="none" stroke="var(--control)" strokeWidth={1.5} strokeDasharray="3 2" />}
              {d.status === "none" && (slot >= 9 ? <text x={cxp} y={y(0) - 4} textAnchor="middle" fontSize={10} fill="var(--control)">?</text> : <circle cx={cxp} cy={y(0) - 3} r={1.5} fill="var(--control)" />)}
              {isSel && (
                <g>
                  <rect x={cxp - 13} y={T - 18} width={26} height={17} rx={8.5} fill="var(--ink)" />
                  <text x={cxp} y={T - 6} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--surface)">{v === null ? "?" : v}</text>
                </g>
              )}
              {(isSel || (i % labelEvery === 0 && (selIdx < 0 || Math.abs(i - selIdx) >= minGap))) && (
                <text x={cxp} y={H - 12} textAnchor="middle" fontSize={10.5} fontWeight={isSel ? 700 : 400} fill={isSel ? "var(--ink)" : "var(--ink-muted)"}>
                  {period === "week" ? `${weekdayLetter(d.date)} ${dayNum(d.date)}` : monthDay(d.date)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      </div>
      <div className="legend">
        <span><i className="sw" style={{ background: "var(--score-mild)", border: "1px solid var(--control)" }} />1–3</span>
        <span><i className="sw" style={{ background: "var(--score-moderate)" }} />4–6</span>
        <span><i className="sw" style={{ background: "var(--score-strong)" }} />7–8</span>
        <span><i className="sw" style={{ background: "var(--score-severe)" }} />9–10</span>
        <span><i className="sw" style={{ border: "1.75px solid var(--score-moderate)" }} />Late review</span>
        <span><i className="sw" style={{ border: "1.5px dashed var(--control)" }} />Not yet confirmed</span>
        <span>? No score</span>
      </div>
      <button type="button" className="link t-meta" style={{ display: "inline-flex", alignItems: "center", gap: 6, alignSelf: "flex-start" }} onClick={() => setTable((x) => !x)} aria-expanded={table}>
        <Table2 size={16} aria-hidden />{table ? "Hide the table" : "Show as a table"}
      </button>
      {table && (
        <div style={{ overflowX: "auto" }}>
          <table className="tbl"><caption className="sr-only">Daily Bloat Score</caption>
            <thead><tr><th>Day</th><th>Score</th><th>Status</th></tr></thead>
            <tbody>{[...days].reverse().map((d) => <tr key={d.date}><td>{shortDate(d.date)}</td><td>{d.score ?? (d.status === "unconfirmed" ? `${d.highest} (highest logged)` : "No score")}</td><td>{statusText(d)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <p className="sr-only">{all.length} days in your diary.</p>
    </section>
  );
}

function CalendarCard({ days, selected, select }: { days: Day[]; selected: string | null; select: (d: string) => void }) {
  const months = [...new Set(days.map((d) => d.date.slice(0, 7)))];
  const [m, setM] = useState(months[months.length - 1] ?? TODAY.slice(0, 7));
  const first = `${m}-01`;
  const lead = (new Date(`${first}T12:00:00Z`).getUTCDay() + 6) % 7; // Monday first
  const len = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0)).getUTCDate();
  const mi = months.indexOf(m);
  const title = new Date(`${first}T12:00:00Z`).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <section className="card stack" aria-labelledby="cal">
      <div className="row-between" style={{ alignItems: "center" }}>
        <h2 className="t-label" id="cal">{title}</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="icon" aria-label="Previous month" disabled={mi <= 0} onClick={() => setM(months[mi - 1] ?? m)}><ChevronLeft size={20} aria-hidden /></Button>
          <Button variant="icon" aria-label="Next month" disabled={mi >= months.length - 1} onClick={() => setM(months[mi + 1] ?? m)}><ChevronRight size={20} aria-hidden /></Button>
        </div>
      </div>
      <div className="cal">
        {["M", "T", "W", "T", "F", "S", "S"].map((h, k) => <span key={k} className="h" aria-hidden>{h}</span>)}
        {Array.from({ length: lead }, (_, k) => <span key={`l${k}`} />)}
        {Array.from({ length: len }, (_, k) => {
          const date = `${m}-${String(k + 1).padStart(2, "0")}`;
          const d = days.find((x) => x.date === date);
          if (!d) return <span key={date} className="n" style={{ padding: "6px 0", opacity: 0.5 }}>{k + 1}</span>;
          return (
            <button key={date} type="button" aria-pressed={selected === date} onClick={() => select(date)} aria-label={`${longDate(date)}: ${statusText(d)}`}>
              <span className="n">{k + 1}</span>{mark(d)}
            </button>
          );
        })}
      </div>
    </section>
  );
}
