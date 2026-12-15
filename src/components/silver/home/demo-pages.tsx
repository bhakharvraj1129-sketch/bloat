"use client";
// The sample phone's screens (reference demo.js and scenes.js page() calls), drawn by React from the sample state.
// Buttons carry the reference's data-act / data-go / data-v so the player can press them during the motion tour;
// the player owns every enter animation, the pieces here only animate their own small changes (slider, ticks).
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { BrandMark, OfflineBalloon, Orb, Ring, SIcon } from "@/components/silver/art";
import type { IconName } from "@/lib/silver/art";
import type { Choreographer } from "@/lib/silver/motion";
import {
  DURATIONS, FIGURES, HOURS, PATTERNS, SHEET_ASK, SHEET_CHOICES, STEPS, TOPICS, TREND,
  dayOfMonth, sampleRows, shortDay, type Entry, type Offered, type SamplePrices,
} from "./demo-data";
import { dayStatus, type Model, type Sheet } from "./demo-model";

/** `pro`: the Pro rows of the start page's real plan table, so the sample upgrade screen never lists a feature that
 * is free (charts) or that this deployment does not offer (choice 54 (20)). */
export type Ctx = { m: Model; choreo: Choreographer; offered: Offered; prices: SamplePrices; pro: string[] };

const many = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));

function Head({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return <div className="s-phead"><div><h3>{title}</h3>{sub ? <small>{sub}</small> : null}</div>{action}</div>;
}
function Round({ icon, act, title }: { icon: IconName; act: string; title: string }) {
  return <button type="button" className="s-round" data-act={act} aria-label={title} title={title}><SIcon name={icon} /></button>;
}
export function MainBtn({ act, kind = "black", children, className = "" }: { act: string; kind?: "black" | "white"; children: ReactNode; className?: string }) {
  return <button type="button" className={`s-mainbtn s-${kind} ${className}`} data-act={act}>{children}</button>;
}
function MenuItem({ icon, name, s = "", go }: { icon: IconName; name: string; s?: string; go: string }) {
  return (
    <button type="button" className="s-menuitem" data-go={go}>
      <span className="s-row"><SIcon name={icon} />{name}</span>
      <span className="s-row"><small>{s}</small><SIcon name="right" size={16} /></span>
    </button>
  );
}

/** Segmented control or strength scale with the sliding selection (reference seg / scaleInput / slideSelect). */
export function Seg({ labels, sel, act, choreo, scale = false, base = 0 }: { labels: string[]; sel: number; act: string; choreo: Choreographer; scale?: boolean; base?: number }) {
  const slider = useRef<HTMLDivElement>(null);
  const prev = useRef(sel);
  useLayoutEffect(() => {
    const old = prev.current;
    prev.current = sel;
    if (old !== sel) choreo.fx(slider.current, [{ transform: `translateX(${old * 100}%)` }, { transform: `translateX(${sel * 100}%)` }], 180);
  }, [sel, choreo]);
  return (
    <div className={scale ? "s-scale" : "s-seg"}>
      <div ref={slider} className="s-slider" style={{ width: `calc((100% - 6px)/${labels.length})`, transform: `translateX(${sel * 100}%)` }} />
      {labels.map((n, i) => <button type="button" key={i} data-act={act} data-v={i + base} aria-pressed={i === sel}>{n}</button>)}
    </div>
  );
}

/** Chips; a newly ticked chip draws its tick in 150ms (reference toggleChip). */
export function Chips({ labels, selected, act, choreo }: { labels: string[]; selected: number[]; act: string; choreo: Choreographer }) {
  const box = useRef<HTMLDivElement>(null);
  const prev = useRef<number[] | null>(null);
  const key = selected.join(",");
  useLayoutEffect(() => {
    const old = prev.current;
    prev.current = selected;
    if (!old) return;
    selected.filter((i) => !old.includes(i)).forEach((i) => choreo.trace(box.current?.children[i]?.querySelector("svg")));
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="s-chips" ref={box}>
      {labels.map((s, i) => (
        <button type="button" key={i} className="s-chip" data-act={act} data-v={i} aria-pressed={selected.includes(i)}>
          {selected.includes(i) ? <SIcon name="check" /> : null}<span>{s}</span>
        </button>
      ))}
    </div>
  );
}

export function EntryRow({ e }: { e: Entry }) {
  return (
    <button type="button" className="s-trow" data-act="entry" data-v={e.id}>
      <span className="s-row"><SIcon name={e.type} /><span>{e.text}{e.n ? ` · ${e.n}/10` : ""}</span></span>
      <small>{e.time}</small>
    </button>
  );
}
function SampleRows({ d }: { d: number }) {
  return <>{sampleRows(d).map(([ic, t, dt]) => <div key={t + dt} className="s-trow"><div className="s-row"><SIcon name={ic} />{t}</div><small>{dt}</small></div>)}</>;
}

export function TodayPage({ m, choreo, offered }: Ctx) {
  const val = m.ongoing ? m.ongoing.n ?? 0 : m.high();
  const live = !!m.ongoing;
  return (
    <div className="s-page s-today">
      <Head title="Today" sub="Saturday, December 12" action={<Round icon="history" act="calendar" title="Review yesterday" />} />
      <div className="s-heroscore">
        <Orb value={val} label={`Strength ${val} out of 10`} choreo={choreo} />
        <div className="s-scaption" data-caption>{live ? "Current strength" : "Highest logged so far"}</div>
      </div>
      <button type="button" data-act="episode" data-episode className={"s-mainbtn " + (live ? "s-live" : "s-black")}>
        {live ? <><span className="s-row"><SIcon name="balloon" />Bloating ongoing</span><SIcon name="right" /></> : <><SIcon name="plus" />I feel bloated</>}
      </button>
      <div className="s-quick">
        {(["Meal", "Activity", "Exercise", "Bowel"] as const).map((s) => {
          const id = s.toLowerCase() as IconName;
          return <button type="button" key={s} data-act={id}><i><SIcon name={id} /></i>{s}</button>;
        })}
      </div>
      <div className="s-between"><h4>Today so far</h4><div role="status" className="s-status" data-saved>
        {m.saved === "saving" ? "Saving…" : m.saved === "saved" ? <><SIcon name="check" />Saved</> : null}
      </div></div>
      <div className="s-entrylist">{m.entries.map((e) => <EntryRow key={e.id} e={e} />)}</div>
      <div className="s-gap">
        <div className="s-card">
          {m.confirmed
            ? <><h4>Yesterday confirmed</h4><p>8 confirmed days in December</p></>
            : <><h4>Review yesterday</h4><p>Confirm Friday’s score when you’re ready.</p><button type="button" className="s-mainbtn s-white" data-go="review">Review your day</button></>}
        </div>
        {offered.experiments ? (
          <div className="s-card"><h4>Lunch break</h4><p>Did you take a walk after lunch?</p><Answer m={m} choreo={choreo} /></div>
        ) : null}
        {offered.experiments ? <MenuItem icon="experiment" name="View experiment" go="experiments" /> : null}
        {offered.cards ? <MenuItem icon="card" name="Today’s card" go="card" /> : null}
        {offered.learn ? <MenuItem icon="learn" name="Learn" go="learn" /> : null}
      </div>
    </div>
  );
}

/** The check-in answer: chips, then "Saving…", then the saved line (reference answer()). */
function Answer({ m, choreo, spaced = false }: { m: Model; choreo: Choreographer; spaced?: boolean }) {
  if (m.answerState === "saving") return <div data-answer><p className="mt-4">Saving…</p></div>;
  if (m.answerState === "saved") return <div data-answer><span className="s-row mt-4"><SIcon name="check" size={18} />Today’s answer is saved</span></div>;
  if (m.answered && !m.answerState) return <div data-answer><p className={spaced ? "mt-4" : ""}>Today’s answer is saved</p></div>;
  return <div data-answer><Chips labels={["Yes", "Partly", "No"]} selected={m.answerPick >= 0 ? [m.answerPick] : []} act="answer" choreo={choreo} /></div>;
}

export function ReviewPage({ m, choreo }: Ctx) {
  return (
    <div className="s-page">
      <Head title="Morning review" sub="Friday, December 11" />
      {m.confirmed ? (
        <div className="s-center" data-review>
          <p className="s-lead">Confirmed Bloat Score</p>
          <Ring value={5} label="Bloat Score 5 out of 10" choreo={choreo} />
          <h4>Yesterday is confirmed</h4>
          <div className="s-row s-status mt-2" style={{ justifyContent: "center" }}><SIcon name="check" />Saved</div>
          <div className="s-card mt-6"><p><b data-days aria-label="8"><span aria-hidden="true">8</span></b> confirmed days in December</p></div>
          <button type="button" className="s-mainbtn s-black mt-6" data-go="today">Back to Today</button>
        </div>
      ) : (
        <div data-review>
          <p className="s-lead">Here’s what you logged yesterday.</p>
          <div className="mt-5"><SampleRows d={5} /></div>
          <div className="s-card mt-6"><div className="s-between"><h4>Highest reading</h4><div className="s-numtag">5</div></div><p className="mt-2">Do these entries look right?</p></div>
          <button type="button" className="s-mainbtn s-black" data-act="confirm" disabled={m.reviewSaving}>{m.reviewSaving ? "Saving…" : "Confirm yesterday"}</button>
        </div>
      )}
    </div>
  );
}

const Y = (n: number) => 172 - 15.7 * n;
export function chartGeometry(range: number) {
  const num = [7, 30, 42][range] ?? 42, start = 42 - num, gap = 294 / num, bw = gap * (range === 0 ? .63 : .68);
  const point = (i: number) => 25 + (i - start + .5) * gap;
  return { num, start, gap, bw, point };
}

export function HistoryPage({ m, choreo }: Ctx) {
  const { num, start, gap, bw, point } = chartGeometry(m.range);
  const k = Math.ceil(num / 5);
  return (
    <div className="s-page">
      <Head title="History" sub="Daily Bloat Score" />
      <Seg labels={["Week", "Month", "All"]} sel={m.range} act="range" choreo={choreo} />
      <div className="s-hchart">
        <svg className="s-chart s-daychart" viewBox="0 0 324 205" role="group" aria-label="Daily Bloat Score" data-daychart>
          {[0, 5, 10].map((n) => <g key={n}><path d={`M24 ${Y(n)}H321`} stroke="var(--s-hgrid)" /><text x="15" y={Y(n) + 4} textAnchor="end">{n}</text></g>)}
          <rect className="s-context" x={point(36) - gap / 2} y="11" width={gap * 2} height="161" rx="4" fill="var(--s-hcontext)" />
          {many(num, (j) => {
            const i = j + start, n = m.scoreAt(i), p = m.provisional(i), x = point(i), y = Y(n ?? 0);
            const label = m.range === 0 ? ["S", "M", "T", "W", "T", "F", "S"][j] : (j % k === 0 || j === num - 1 ? String(dayOfMonth(i)) : "");
            const desc = [shortDay(i), n === null ? "" : n + " out of 10", dayStatus(m, i)].join(" · ");
            return (
              <g key={i} data-act="bar" data-v={i} role="button" tabIndex={0} aria-label={desc} aria-pressed={m.day === i}>
                <title>{desc}</title>
                <rect x={x - gap / 2} y="1" width={gap} height="197" fill="transparent" />
                <rect data-i={i} x={x - bw / 2} y={y} width={bw} height={172 - y} rx={m.range ? 1.5 : 5}
                  fill={p ? "var(--surface)" : dayStatus(m, i) === "Confirmed late" ? "var(--s-late)" : "var(--s-hbar)"}
                  {...(p ? { stroke: "var(--s-dashed)", strokeDasharray: "4 3", strokeWidth: 1.4 } : {})} />
                {m.range ? null : <text className="s-printed" x={x} y={y - 7} textAnchor="middle">{n ?? "–"}</text>}
                <text textAnchor="middle" x={x} y="194">{label}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="s-daystatus" data-daystatus><span>{shortDay(m.day)} · <b>{m.scoreAt(m.day) ?? "–"}</b></span><span className="s-sm">{dayStatus(m, m.day)}</span></div>
      <div className="s-key"><span><i />Confirmed</span><span className="s-key-open"><i />Unconfirmed</span><span className="s-key-context"><i />Period</span></div>
      <h4 className="mt-6">Daily entries</h4>
      <div data-historyrows>
        {many(num, (j) => {
          const i = 41 - j;
          return (
            <button type="button" key={i} className="s-histrow" data-act="day" data-v={i}>
              <span className={"s-numtag" + (m.provisional(i) ? " s-dashed" : "")}>{m.scoreAt(i) ?? "–"}</span>
              <span>{shortDay(i)}<small>{dayStatus(m, i)}</small></span>
              <SIcon name="right" size={17} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DetailPage({ m }: Ctx) {
  const i = m.detail, d = m.scoreAt(i);
  return (
    <div className="s-page">
      <button type="button" className="s-back" data-act="backHistory"><SIcon name="left" />History</button>
      <div className="s-center">
        <h3 className="s-midtitle">{shortDay(i)}</h3>
        <div className={"s-numtag s-lg" + (m.provisional(i) ? " s-dashed" : "")} data-bignum>{d ?? "–"}</div>
        <p className="s-sm">{dayStatus(m, i)}</p>
      </div>
      <h4 className="mt-6">Day timeline</h4>
      {i === 41 ? m.entries.map((e) => <EntryRow key={e.id} e={e} />) : d === null ? <p className="s-lead mt-4">There are no entries for this day.</p> : <SampleRows d={d} />}
      {i === 40 && !m.confirmed ? <button type="button" className="s-mainbtn s-black mt-6" data-go="review">Review yesterday</button> : null}
    </div>
  );
}

export function PatternsPage(_: Ctx) {
  return (
    <div className="s-page">
      <Head title="Patterns" sub="28 confirmed days" />
      <div className="s-gap">
        {PATTERNS.map(([name, a, b, x, y]) => (
          <div key={name} className="s-card s-compare">
            <div className="s-between"><h4>{name}</h4><button type="button" className="s-mini" aria-label={`Replay ${name} chart`} data-act="repeatBar"><SIcon name="replay" size={17} /></button></div>
            {([[a, x, "with"], [b, y, "without"]] as const).map(([n, c, label]) => (
              <div key={label} className="s-barline">
                <div className="s-between"><span>{c} days {label}</span><b data-n={n}>{n}</b></div>
                <svg viewBox="0 0 284 9" role="img" aria-label={`${c} days ${label} ${name}, average score ${n} out of 10`}>
                  <rect width="284" height="9" rx="4.5" fill="var(--s-compare-track)" />
                  <rect className="s-fillbar" data-width={28.4 * n} width={28.4 * n} height="9" rx="4.5" fill="var(--s-compare-bar)" />
                </svg>
              </div>
            ))}
            <p className="s-caption">This is a difference in your records, not a medical measure.</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function JourneyPage(_: Ctx) {
  const points = TREND.map((v, i) => [20 + 55 * i, 149 - v * 19.3] as const);
  return (
    <div className="s-page">
      <Head title="Your journey" sub="Last 30 days" />
      <div className="s-figures">
        {FIGURES.map(([v, s, u]) => <div key={s} className="s-fig"><b data-n={v} data-suffix={u}>{v + u}</b><span>{s}</span></div>)}
      </div>
      <div className="s-between mt-6"><h4>Weekly averages</h4><button type="button" className="s-mini" data-act="trendAgain" aria-label="Replay trend line"><SIcon name="replay" size={17} /></button></div>
      <svg className="s-trend s-chart" viewBox="0 0 315 162" role="img" aria-label={`Weekly average scores, ${TREND.join(", ")}`}>
        {many(3, (i) => <line key={i} x1="7" x2="308" y1={42 + i * 46} y2={42 + i * 46} stroke="var(--s-trend-grid)" />)}
        <path d={"M" + points.map((x) => x.join(" ")).join("L")} fill="none" stroke="var(--s-trend)" strokeWidth="2.3" strokeLinejoin="round" />
        {points.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="4" fill="var(--s-trend-dot)" />
            <text className="s-v" x={x} y={y - 13} textAnchor="middle">{TREND[i]}</text>
            <text x={x} y="154" textAnchor="middle">W{i + 1}</text>
          </g>
        ))}
      </svg>
      <div className="s-between mt-4"><h4>Episode start times</h4><button type="button" className="s-mini" data-act="hourAgain" aria-label="Replay hourly bars"><SIcon name="replay" size={17} /></button></div>
      <svg viewBox="0 0 315 126" className="s-hours s-chart" role="img" aria-label={`Episodes starting from midnight, by hour, ${HOURS.join(", ")}`}>
        <line x1="2" x2="313" y1="102" y2="102" stroke="var(--s-hours-base)" />
        {HOURS.map((v, i) => <rect key={i} x={3 + 13 * i} y={102 - v * 12} width="9" height={v * 12} rx="2.5" fill="var(--s-hours)"><title>{`${i}:00 · ${v} starts`}</title></rect>)}
        {["12am", "6am", "12pm", "6pm"].map((s, i) => <text key={s} x={3 + i * 78} y="121">{s}</text>)}
      </svg>
    </div>
  );
}

const EXP_STEPS: Array<[string, string, string, string]> = [
  ["During the experiment", "Record how the afternoon feels, with or without a walk.", "Preview add-back step", "addback"],
  ["Add-back step", "In this sample, the usual routine resumes for the last few days.", "Preview result", "result"],
  ["Sample result", "The average score was 3.2 on days with a walk and 4.9 on days without one.", "Back to day 3", "expReset"],
];
export function ExperimentsPage({ m, choreo }: Ctx) {
  const [h, p, b, act] = EXP_STEPS[m.expStep]!;
  return (
    <div className="s-page">
      <Head title="Experiments" sub="A walk after lunch" />
      <div className="s-center"><Ring value={3} percent={3 / 14} small="of 14 days" label="Day 3 of 14" choreo={choreo} /></div>
      <div className="s-card"><h4>Today’s check-in</h4><p>Did you walk after lunch?</p><Answer m={m} choreo={choreo} spaced /></div>
      <div className="mt-6" data-exp key={m.expStep}><h4>{h}</h4><p className="s-lead mt-2">{p}</p><MainBtn act={act} kind="white">{b}</MainBtn></div>
    </div>
  );
}

export function SetupPage({ m, choreo }: Ctx) {
  const i = m.step, [title, text, options] = STEPS[i]!;
  return (
    <div className="s-page">
      <div className="s-stepbar"><i data-stepbar style={{ transform: `scaleX(${(i + 1) / STEPS.length})` }} /></div>
      <div className="s-step" data-step key={i}>
        <span className="s-label2">Step {i + 1} of {STEPS.length}</span>
        <h3 className="s-midtitle" tabIndex={-1}>{title}</h3>
        <p className="s-lead mt-4">{text}</p>
        {i ? <div className="s-optionlist"><Chips labels={options} selected={[m.picks[i] ?? 0]} act="pick" choreo={choreo} /></div>
          : <p className="s-lead mt-4">This is a sample consent screen. Continuing creates no account and submits no consent.</p>}
        <div className="mt-6">
          <MainBtn act="nextStep">{i === 0 ? "Continue demo" : i === 5 ? "Finish setup" : "Continue"}</MainBtn>
          {i ? <MainBtn act="prevStep" kind="white">Back</MainBtn> : null}
        </div>
      </div>
    </div>
  );
}

export function StartPage(_: Ctx) {
  return (
    <div className="s-page">
      <div className="s-startlogo"><BrandMark width={54} height={57} /></div>
      <Head title="Welcome to Bloat Buddy" />
      <p className="s-lead">Explore the setup flow or open a sample journal. No account is needed.</p>
      <div className="mt-6"><MainBtn act="begin">Get started</MainBtn><button type="button" className="s-mainbtn s-white mt-2" data-go="today">Sign in as demo user</button></div>
    </div>
  );
}

export function CardPage({ m, choreo }: Ctx) {
  return (
    <div className="s-page">
      <Head title="Today’s card" sub="Saturday, December 12" />
      <article className="s-paper" data-paper><div className="s-sketch"><SIcon name="coffee" size={52} /></div><h3 className="s-midtitle">What was in your cup?</h3><p className="s-lead mt-4">A quick note about drinks can add context to a meal. A cup of coffee with breakfast is one example.</p></article>
      <div className="mt-6" data-feedback key={String(m.feedbackDone)}>
        {m.feedbackDone
          ? <><h4>Thanks for your feedback</h4><button type="button" className="s-mainbtn s-white mt-4" data-go="learn">Browse Learn</button></>
          : <><h4>Was this useful?</h4><div className="mt-4"><Chips labels={["Yes", "Not today"]} selected={m.feedbackPick >= 0 ? [m.feedbackPick] : []} act="feedback" choreo={choreo} /></div></>}
      </div>
    </div>
  );
}

export function LearnPage({ m }: Ctx) {
  return (
    <div className="s-page">
      <Head title="Learn" sub="Using your journal" />
      {TOPICS.map(([a, b], i) => (
        <div key={a} className="s-article">
          <button type="button" className="s-menuitem" data-act="article" data-v={i} aria-expanded={m.open.has(i)}>{a}<SIcon name="down" /></button>
          <p className="s-lead" hidden={!m.open.has(i)}>{b}</p>
        </div>
      ))}
    </div>
  );
}

export function UpgradePage({ m, choreo, prices, pro, offered }: Ctx) {
  return (
    <div className="s-page">
      <Head title="Bloat Buddy Pro" sub="Sample pricing for India" />
      <Seg labels={["Monthly", "Yearly"]} sel={m.priceIdx} act="price" choreo={choreo} />
      <div className="s-center s-price" data-price>{m.priceIdx ? <>{prices.yearly} <small>/ year</small></> : <>{prices.monthly} <small>/ month</small></>}</div>
      {pro.length ? <div className="s-card"><h4>Included with Pro</h4>{pro.map((x) => <div key={x} className="s-row mt-4"><SIcon name="check" size={17} />{x}</div>)}</div> : null}
      <p className="s-sm mt-6">This demo has no checkout.</p>
      {offered.journey ? <button type="button" className="s-mainbtn s-black mt-4" data-go="journey">Explore your journey</button> : null}
    </div>
  );
}

export function ReportPage({ m, choreo }: Ctx) {
  const doctor = m.doctor;
  return (
    <div className="s-page">
      <Head title={doctor ? "Doctor report" : "Weekly report"} sub="November 30 – December 6" />
      <Seg labels={["Weekly", "Doctor"]} sel={doctor ? 1 : 0} act="reportType" choreo={choreo} />
      <div className="s-textbody mt-6">
        <h4>{doctor ? "Symptom summary" : "Your week"}</h4>
        <p className="mt-2">Seven confirmed days with a mean score of 4.1 out of 10.</p>
        {[["Confirmed days", "7 of 7"], ["Highest score", "6 / 10"], ["Lowest score", "3 / 10"], ["Recorded episodes", "9"]].map(([a, b]) => <div key={a} className="s-trow"><span>{a}</span><span>{b}</span></div>)}
        <h4 className="mt-6">{doctor ? "Notes for the visit" : "Journal notes"}</h4>
        <p className="mt-2">{doctor ? "Four of the nine recorded episodes began in the afternoon. The sample diary includes meals and activity." : "A walk after lunch was logged on Tuesday and Friday. The longest recorded episode lasted 50 minutes."}</p>
        <p className="mt-6">Sample report · For preview only</p>
      </div>
    </div>
  );
}

export function OfflinePage({ choreo }: Ctx) {
  return (
    <div className="s-page">
      <div className="s-center s-offline">
        <OfflineBalloon choreo={choreo} />
        <h3 className="s-midtitle">You’re offline</h3>
        <p className="s-lead mt-4">Your journal will be here when you’re back online.</p>
        <button type="button" className="s-mainbtn s-black mt-6" data-go="today">Reconnect demo</button>
      </div>
    </div>
  );
}

export function LoadingPage(_: Ctx) {
  return (
    <div className="s-page">
      <Head title="Today" sub="Saturday, December 12" />
      {many(4, (i) => <div key={i} className="s-loadcard"><div /></div>)}
    </div>
  );
}

export function YouPage({ offered }: Ctx) {
  const rows: Array<[IconName, string, string, boolean]> = [
    ["review", "Morning review", "review", true], ["experiment", "Experiments", "experiments", offered.experiments],
    ["card", "Today’s card", "card", offered.cards], ["learn", "Learn", "learn", offered.learn], ["report", "Reports", "report", offered.reports],
    ["upgrade", "Bloat Buddy Pro", "upgrade", true], ["setup", "Setup", "setup", true],
  ];
  return (
    <div className="s-page">
      <Head title="You" sub="Sample journal" />
      {rows.filter((r) => r[3]).map(([icon, name, go]) => <MenuItem key={go} icon={icon} name={name} go={go} />)}
    </div>
  );
}

/** The sheet's contents by kind (reference sheetFor). */
export function SheetBody({ sheet, m, choreo, onMeal }: { sheet: Sheet; m: Model; choreo: Choreographer; onMeal: (v: string) => void }) {
  const busy = sheet.busy;
  const save = (label: string) => <button type="button" className="s-mainbtn s-black" data-act="save" data-main>{busy ?? label}</button>;
  switch (sheet.kind) {
    case "ongoing":
      return (
        <>
          <div className="s-between"><p>Started at {m.ongoing?.time}<br />Current strength</p><div className="s-numtag">{m.ongoing?.n}</div></div>
          <MainBtn act="still">Still happening</MainBtn><MainBtn act="end" kind="white">End episode</MainBtn>
        </>
      );
    case "log":
      return (
        <>
          <h4>How strong does it feel?</h4>
          <Seg labels={many(10, (i) => String(i + 1))} sel={m.strength - 1} act="strength" base={1} scale choreo={choreo} />
          <div className="s-scalelabel"><span>Mild</span><span>Strong</span></div>
          <span className="s-label">Where do you feel it?</span>
          <Chips labels={["Upper", "Lower", "All over"]} selected={sheet.location >= 0 ? [sheet.location] : []} act="location" choreo={choreo} />
          <div className="mt-6"><button type="button" className="s-plainlink" data-act="safety">Warning signs and help</button></div>
          {save("Save entry")}
        </>
      );
    case "still":
      return (
        <>
          <h4>How strong is it now?</h4>
          <Seg labels={many(10, (i) => String(i + 1))} sel={m.strength - 1} act="strength" base={1} scale choreo={choreo} />
          <div className="s-scalelabel"><span>Mild</span><span>Strong</span></div>
          {save("Save update")}
        </>
      );
    case "end":
      return (
        <>
          <div className="s-center" data-endorb>
            <Orb value={m.ongoing?.peak ?? 0} label={`Strongest reading ${m.ongoing?.peak ?? 0} out of 10`} scale={.74} choreo={choreo} />
            <p>Strongest reading · {m.ongoing?.peak}/10</p><p className="mt-2">Episode duration · 24 min</p>
          </div>
          {save("End episode")}
        </>
      );
    case "meal":
      return (
        <>
          <label className="s-label" htmlFor="h-mealtext">What did you have?</label>
          <input className="s-field" id="h-mealtext" data-meal placeholder={sheet.placeholder} maxLength={64} autoComplete="off" value={sheet.meal} disabled={!!busy} onChange={(e) => onMeal(e.target.value)} />
          <div data-suggestions>{sheet.tags.length ? <><p className="s-label">Ingredients in your note</p><Chips labels={sheet.tags} selected={[]} act="chip" choreo={choreo} /></> : null}</div>
          {save("Save meal")}
        </>
      );
    case "activity": case "exercise": case "bowel": {
      const what = sheet.kind;
      return (
        <>
          <h4>{SHEET_ASK[what]}</h4>
          <Chips labels={[...SHEET_CHOICES[what]]} selected={[sheet.choice]} act="choice" choreo={choreo} />
          {what === "bowel" ? null : <><span className="s-label">Duration</span><Chips labels={DURATIONS} selected={[sheet.duration]} act="duration" choreo={choreo} /></>}
          {save("Save entry")}
        </>
      );
    }
    case "entry": {
      const e = sheet.entry!;
      return (
        <>
          <h4>{e.text}</h4>
          <p>{e.time}{e.peak || e.n ? ` · Highest strength ${e.peak || e.n}/10` : ""}</p>
          <button type="button" className="s-mainbtn s-white" data-act="remove" data-main>{busy ?? <><SIcon name="trash" />Remove entry</>}</button>
        </>
      );
    }
    case "safety":
      return <><p>This preview shows how safety information opens. It contains no medical guidance.</p><MainBtn act="backlog" kind="white">Back to entry</MainBtn></>;
  }
}

export const SHEET_TITLE: Record<Sheet["kind"], string> = {
  log: "Log bloating", ongoing: "Bloating ongoing", still: "Still happening", end: "End episode", meal: "Log a meal",
  activity: "Log activity", exercise: "Log exercise", bowel: "Log bowel movement", entry: "Entry details", safety: "Warning signs and help",
};
