"use client";
import { useEffect, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Caption, Card, Label } from "@/components/ui";
import { CoverageDonut, Dumbbell, HourChart, MeterList, TrendLine, WeekColumns } from "@/components/charts";
import { HistoryOverview } from "@/components/history-overview";
import { DayTimeline } from "@/components/day-timeline";
import { formatDate } from "@/lib/time";
import { balloonWidth } from "@/lib/balloons";
import { scoreFill, scoreOutline } from "@/components/chart-kit";
import { signed } from "@/components/pro";
import { ItemIcon } from "@/components/item-icon";
import { CLOCKS_DAY, CONTEXT, DAY, DAYS, JOURNEY, SEVEN_DAY, TODAY, WEEK, WEEK_COUNTS, ZONE } from "./fixtures";

const SCREENS = ["history", "journey", "day", "report"] as const;
const WORTH = [
  { id: "ACT-01", label: "Ate quickly", w: 6.4, wd: 15, o: 2.4, od: 13 },
  { id: "TAG-09", label: "Fizzy drinks", w: 5.6, wd: 9, o: 4.1, od: 12 },
];

/** Journey and the weekly report: worth-watching items as small balloon pairs, the same fixed square-root scale as Possible triggers. */
function BalloonRows() {
  const dot = (v: number) => { const w = balloonWidth(v)! * 0.26; return <span className="rounded-full" style={{ width: w, height: w, background: scoreFill(v), border: scoreOutline(v) === "none" ? undefined : `1px solid ${scoreOutline(v)}` }} />; };
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {WORTH.map((i) => (
        <li key={i.id} className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto_auto] items-center gap-2 border-b border-line py-2.5 last:border-0 min-[360px]:grid-cols-[1.5rem_minmax(0,1fr)_auto_3.25rem] min-[360px]:gap-2.5">
          <ItemIcon id={i.id} />
          <span className="flex min-w-0 flex-col"><span className="text-[0.9375rem]">{i.label}</span><span className="t-caption tabular">{i.w.toFixed(1)} on {i.wd} days with, {i.o.toFixed(1)} on {i.od} without</span></span>
          <span aria-hidden className="hidden w-[4.5rem] items-center justify-center gap-1.5 min-[360px]:flex">{dot(i.w)}{dot(i.o)}</span>
          <span className="text-right font-display font-extrabold tabular">{signed(Math.round((i.w - i.o) * 10) / 10)}</span>
        </li>
      ))}
    </ul>
  );
}
type S = (typeof SCREENS)[number];
const fmt = (d: string) => formatDate(d, "MM/DD", false);

function Screen({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-[40rem] flex-col gap-5 px-5 pb-16 pt-8">
      <header className="flex flex-col gap-1"><p className="t-label">{eyebrow}</p><h1 className="t-headline">{title}</h1></header>
      {children}
    </main>
  );
}

function History() {
  return (
    <Screen eyebrow="Every entry, in context" title="History">
      <Card className="flex items-center justify-between gap-4">
        <div><Label>7-day average</Label><Caption>From {SEVEN_DAY.days} scored days in the last 7.</Caption></div>
        <span className="t-score text-[2.5rem] leading-10">{SEVEN_DAY.value.toFixed(1)}</span>
      </Card>
      <HistoryOverview days={DAYS} today={TODAY} dateFormat="MM/DD" context={CONTEXT} />
    </Screen>
  );
}

function Journey() {
  const j = JOURNEY;
  return (
    <Screen eyebrow="Patterns" title="Your journey">
      <section className="flex flex-col gap-2" aria-labelledby="j-trend">
        <Label id="j-trend">Week by week</Label>
        <Card className="flex flex-col gap-3">
          <p className="t-body-strong">Weekly average Bloat Score</p>
          <TrendLine points={j.trend.map((w) => ({ label: fmt(w.week_start), value: w.value, days: w.days }))} />
        </Card>
      </section>
      <section className="flex flex-col gap-2" aria-labelledby="j-cov">
        <Label id="j-cov">How your finished days ended</Label>
        <Card><CoverageDonut confirmed={j.coverage.confirmed} late={j.coverage.late} days={j.coverage.days} period={`${fmt(j.from)} to ${fmt(j.to)}`} /></Card>
      </section>
      <section className="flex flex-col gap-2" aria-labelledby="j-ww">
        <Label id="j-ww">Possible triggers so far</Label>
        <Card className="flex flex-col gap-2"><BalloonRows /><Caption>This is a difference in your records, not a medical measure.</Caption></Card>
      </section>
      <section className="flex flex-col gap-2" aria-labelledby="j-usual">
        <Label id="j-usual">Your first 30 days and now</Label>
        <Card>
          <Dumbbell fromLabel="First 30 days" toLabel="Recent" rows={[{ label: "Typical daily score", from: j.usual.first.typical_score, to: j.usual.recent.typical_score, note: `${j.usual.first.confirmed_days} and ${j.usual.recent.confirmed_days} confirmed days` }]} />
        </Card>
      </section>
      <section className="flex flex-col gap-2" aria-labelledby="j-hours">
        <Label id="j-hours">When bloating starts</Label>
        <Card className="flex flex-col gap-2"><HourChart hours={j.hours} /><Caption>Start times of {j.hours.reduce((a, b) => a + b, 0)} records with a known start.</Caption></Card>
      </section>
      <section className="flex flex-col gap-2" aria-labelledby="j-med">
        <Label id="j-med">Medicine before and after</Label>
        <Card className="flex flex-col gap-2">
          <p className="t-body-strong">{j.medicine.medicine}: started on {fmt(j.medicine.date)}</p>
          <Dumbbell fromLabel="14 days before" toLabel="14 days after" rows={[{ label: "Average Bloat Score", from: j.medicine.before_mean, to: j.medicine.after_mean, note: `${j.medicine.before_days} and ${j.medicine.after_days} confirmed days` }]} />
          <Caption>This is a difference in your records, not proof the medicine caused it.</Caption>
        </Card>
      </section>
    </Screen>
  );
}

function Day() {
  return (
    <Screen eyebrow="History" title="Thu, Nov 26">
      <Card className="flex items-center gap-3"><span className="t-score text-[2.5rem] leading-10">{DAY.score}</span><Caption>Bloat Score, confirmed</Caption></Card>
      <Card><DayTimeline date={DAY.date} today={TODAY} zone={ZONE} units="us" dateFormat="MM/DD" episodes={DAY.episodes} meals={DAY.meals} exercise={DAY.exercise} bowel={DAY.bowel} /></Card>
      <p className="t-label pt-2">A day when the clocks went back (25 hours)</p>
      <Card><DayTimeline date={CLOCKS_DAY.date} today={TODAY} zone={ZONE} units="us" dateFormat="MM/DD" episodes={CLOCKS_DAY.episodes} meals={CLOCKS_DAY.meals} exercise={CLOCKS_DAY.exercise} bowel={CLOCKS_DAY.bowel} /></Card>
    </Screen>
  );
}

function Report() {
  return (
    <Screen eyebrow="Patterns" title="Weekly report">
      <Caption>{fmt(WEEK.from)} to {fmt(WEEK.to)}</Caption>
      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between"><Label>7-day average</Label><span className="t-score text-[2.5rem] leading-10">{SEVEN_DAY.value.toFixed(1)}</span></div>
        <WeekColumns days={WEEK.days} dateFormat="MM/DD" />
        <CoverageDonut confirmed={WEEK_COUNTS.confirmed} late={WEEK_COUNTS.late} days={WEEK_COUNTS.days} period={null} label="This week's days" />
      </Card>
      <Card className="flex flex-col gap-2">
        <Label>Possible triggers</Label>
        <BalloonRows />
        <Caption>This is a difference in your records, not a medical measure.</Caption>
      </Card>
      <Card className="flex flex-col gap-3">
        <Label>Habits</Label>
        <MeterList label="Habits this week" max={WEEK.days.length} unit={(v) => `${v} of ${WEEK.days.length} days`} rows={WEEK.habits.map((h) => ({ label: h.label, value: h.days }))} />
      </Card>
    </Screen>
  );
}

export function ChartLab() {
  const q = useSearchParams();
  const s = (SCREENS as readonly string[]).includes(q.get("s") ?? "") ? (q.get("s") as S) : "history";
  const theme = q.get("t") === "dark" ? "dark" : "light";
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  return s === "history" ? <History /> : s === "journey" ? <Journey /> : s === "day" ? <Day /> : <Report />;
}
