"use client";
import { PatternsNav } from "@/components/patterns-nav";
import Link from "next/link";
import type { ReactNode } from "react";
import { Caption, Card, Label, LinkButton } from "@/components/ui";
import { CoverageDonut, Dumbbell, HourChart, TrendLine, ValueBars } from "@/components/charts";
import { BalloonPairList } from "@/components/balloon-rows";
import { ChartGate } from "@/components/chart-kit";
import { RecordsNoteBox, type RecordsNoteData } from "@/components/records-note";
import { Evidence } from "@/components/evidence";
import { PeriodsUsed } from "@/components/periods-used";
import { ProScreen } from "@/components/pro";
import { useLoad } from "@/lib/client/hooks";
import { formatDate, formatDuration, formatRange } from "@/lib/time";

type Figures = { days: number; confirmed_days: number; typical_score: number | null; episodes_per_week: number | null; typical_episode_minutes: number | null; completeness: number | null };
type Pattern = { label: string; with_days: number; without_days: number; mean_with: number | null; mean_without: number | null; difference?: number | null; first_half: number | null; second_half: number | null };
type CycleWindow = { key: "before" | "during" | "after"; recorded: number; needed: number; mean: number | null; dates?: string[] };
type Cycle = { state: string; periods?: number; needed_periods?: number; contributing?: Array<{ start: string; end: string }>; windows?: CycleWindow[] };
const WINDOW_LABEL = { before: "5 days before", during: "During a recorded period", after: "5 days after it ended" } as const;
type Med = { medicine: string; event: string; date: string; state: string; before_days: number; after_days: number; before_mean: number | null; after_mean: number | null; needed_before: number; needed_after: number };
type Data = {
  from: string; to: string; section_order: string[]; date_format: "MM/DD" | "DD/MM";
  since: { days_tracked: number; days: number; confirmed_days: number; completeness: number | null; bloating_days_30: number; typical_strength: number | null; strength_readings: number; typical_episode_minutes: number | null; episodes_with_length: number; trend: Array<{ week_start: string; value: number | null; days: number }> };
  your_usual: { available: true; usual: number; recent: Figures; first_30: Figures | null; bloating_days_30: number; weekly_impact: string | null } | { available: false; confirmed_days: number; needed: number };
  records: { worth_watching: Pattern[]; examined: number; header: string; cycle: Cycle; medicines: Med[] };
  tried: Array<{ id: string; name: string; phase: string; started_on: string; result: string | null }>;
  phase: { label: string; next: string | null }; missing: string[]; experiments_offered?: boolean;
  monthly: { hours: { available: boolean; episodes: number; hours: number[] }; coverage: { confirmed: number; late: number; days: number } };
  records_note?: RecordsNoteData | null; comparison_line: string; medicine_line: string; footer: string; doctor_report: { from: string; to: string };
};
const IMPACT: Record<string, string> = { not_at_all: "Not at all", a_little: "A little", a_lot: "A lot" };
const mins = (m: number | null) => (m === null ? "–" : formatDuration(m * 60000));

function Fig({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="journey-stat"><span className="t-caption">{label}</span><span className="t-title tabular">{value}</span><span className="t-caption">{note}</span></div>;
}

// Screen 29. The whole story on one screen; sections follow the user's goal. Every figure has its day count.
export function Journey() {
  const load = useLoad<Data>("/v1/journey");
  return (
    <ProScreen title="Your journey" load={load} tabs={<PatternsNav current="journey" />}>
      {(d) => {
        const range = formatRange(d.from, d.to, d.date_format); // null: no finished day yet
        const doctorButton = <LinkButton href={`/doctor?from=${d.doctor_report.from}&to=${d.doctor_report.to}`}>Make doctor report</LinkButton>;
        const sections: Record<string, ReactNode> = {
          doctor: (
            <section key="doctor" className="flex flex-col gap-2" aria-labelledby="j-doc">
              <Label id="j-doc">For your doctor visit</Label>
              <Card className="flex flex-col gap-3">
                <p>{range ? `${d.since.confirmed_days} confirmed days from ${range}.` : "No finished days yet."} Bloating on {d.since.bloating_days_30} of the last 30 days.</p>
                {doctorButton}
              </Card>
            </section>
          ),
          since: (
            <section key="since" className="flex flex-col gap-2" aria-labelledby="j-since">
              <Label id="j-since" heading>Since you started</Label>
              <Card className="journey-overview flex flex-col gap-4">
                <div className="@container"><div className="grid grid-cols-2 gap-2 @max-[16rem]:grid-cols-1">
                  <Fig label="Completeness" value={d.since.completeness === null ? "–" : `${d.since.completeness}%`} note={`${d.since.confirmed_days} confirmed days`} />
                  <Fig label="Bloating days" value={String(d.since.bloating_days_30)} note="in the last 30 days" />
                  <Fig label="Typical strength" value={d.since.typical_strength === null ? "–" : String(d.since.typical_strength)} note={`${d.since.strength_readings} readings`} />
                  <Fig label="Typical episode" value={mins(d.since.typical_episode_minutes)} note={`${d.since.episodes_with_length} with a known end`} />
                </div></div>
                <ChartGate fallback={<div className="flex flex-col gap-1">
                  {d.since.trend.some((w) => w.value !== null) && <Caption>Weekly average Bloat Score: {d.since.trend.map((w) => `week of ${formatDate(w.week_start, d.date_format, false)} ${w.value === null ? "no scored days" : `${w.value.toFixed(1)} (${w.days} ${w.days === 1 ? "day" : "days"})`}`).join("; ")}.</Caption>}
                  {d.monthly.coverage.days > 0 && <Caption>Of {d.monthly.coverage.days} finished days: {d.monthly.coverage.confirmed} confirmed, {d.monthly.coverage.late} late review, {d.monthly.coverage.days - d.monthly.coverage.confirmed - d.monthly.coverage.late} with no score yet (not confirmed, needs a check, or nothing logged).</Caption>}
                </div>}>
                  <div className="journey-chart flex flex-col gap-1">
                    <p className="t-body-strong">Weekly average Bloat Score</p>
                    <TrendLine points={d.since.trend.map((w) => ({ label: formatDate(w.week_start, d.date_format, false), value: w.value, days: w.days }))}
                      usual={d.your_usual.available ? d.your_usual.usual : null} />
                  </div>
                  <div className="journey-chart flex flex-col gap-1.5">
                    <p className="t-body-strong">How your finished days ended</p>
                    <CoverageDonut confirmed={d.monthly.coverage.confirmed} late={d.monthly.coverage.late} days={d.monthly.coverage.days} period={range} />
                  </div>
                </ChartGate>
              </Card>
            </section>
          ),
          usual: (
            <section key="usual" className="flex flex-col gap-2" aria-labelledby="j-usual">
              <Label id="j-usual">Your usual</Label>
              {d.your_usual.available ? (
                <Card className="flex flex-col gap-4">
                  <div className="@container"><div className="grid grid-cols-2 gap-2 @max-[16rem]:grid-cols-1">
                    <Fig label="Typical daily score" value={String(d.your_usual.recent.typical_score ?? "–")} note={`${d.your_usual.recent.confirmed_days} confirmed days`} />
                    <Fig label="Episodes a week" value={String(d.your_usual.recent.episodes_per_week ?? "–")} note={`last ${d.your_usual.recent.days} days`} />
                    <Fig label="Typical episode" value={mins(d.your_usual.recent.typical_episode_minutes)} note="median length" />
                    <Fig label="Got in the way" value={d.your_usual.weekly_impact ? IMPACT[d.your_usual.weekly_impact] ?? "–" : "–"} note="last weekly answer" />
                  </div></div>
                  {d.your_usual.first_30 && d.your_usual.first_30.typical_score !== null && d.your_usual.recent.typical_score !== null && (
                    <ChartGate>
                      <Dumbbell fromLabel="First 30 days" toLabel="Recent" rows={[{ label: "Typical daily score", from: d.your_usual.first_30.typical_score, to: d.your_usual.recent.typical_score, note: `${d.your_usual.first_30.confirmed_days} and ${d.your_usual.recent.confirmed_days} confirmed days` }]} />
                    </ChartGate>
                  )}
                  {d.your_usual.first_30 && (
                    <div className="rounded-sm border border-line p-3">
                      <p className="t-caption">Your first 30 days, side by side</p>
                      <p>Typical daily score {d.your_usual.first_30.typical_score ?? "–"} ({d.your_usual.first_30.confirmed_days} confirmed days) · {d.your_usual.first_30.episodes_per_week ?? "–"} episodes a week · typical episode {mins(d.your_usual.first_30.typical_episode_minutes)}</p>
                    </div>
                  )}
                  <Caption>{d.comparison_line}</Caption>
                </Card>
              ) : <Card><Caption>Your usual appears after 14 confirmed days. You have {d.your_usual.confirmed_days}; {d.your_usual.needed} more to go.</Caption></Card>}
            </section>
          ),
          records: (
            <section key="records" className="flex flex-col gap-2" aria-labelledby="j-rec">
              <Label id="j-rec">What your records show</Label>
              <Card className="flex flex-col gap-3">
                <p className="t-body-strong">Patterns worth watching</p>
                {d.records.worth_watching.length ? (
                  <BalloonPairList label="Patterns worth watching" rows={d.records.worth_watching} />
                ) : <Caption>None yet. {d.records.header}</Caption>}
                <Caption>{d.comparison_line}</Caption>
                <Link href="/insights" className="font-semibold">Open possible triggers</Link>
              </Card>
              {d.records.cycle.state !== "off" && (
                <Card className="flex flex-col gap-2">
                  <p className="t-body-strong">Your cycle</p>
                  <Link href="/periods" className="font-semibold">Open period records and comparisons</Link>
                  {d.records.cycle.state === "ready" && d.records.cycle.windows && (
                    <>
                      <p>{d.records.cycle.windows.map((w) => `${WINDOW_LABEL[w.key]}: ${w.mean!.toFixed(1)} (${w.recorded} days)`).join(" · ")}</p>
                      <ChartGate><ValueBars label="Average Bloat Score around your recorded periods" rows={d.records.cycle.windows.map((w) => ({ label: WINDOW_LABEL[w.key], value: w.mean!, days: w.recorded }))} /></ChartGate>
                      <Caption>Based on {d.records.cycle.periods} periods with an exact start and end date you recorded, in the last 180 days. Days without a period record are not counted as period days or as days without one. {d.comparison_line}</Caption>
                      <Evidence><PeriodsUsed periods={d.records.cycle.contributing ?? []} windows={d.records.cycle.windows} labels={WINDOW_LABEL} dateFormat={d.date_format} /></Evidence>
                    </>
                  )}
                  {d.records.cycle.state === "not_enough" && d.records.cycle.windows && (
                    <Caption>Not enough data yet. This needs 3 recorded periods with an exact start and end date (you have {d.records.cycle.periods}), and 7 days with a confirmed score in each window: {d.records.cycle.windows.map((w) => `${WINDOW_LABEL[w.key].toLowerCase()} ${w.recorded}`).join(", ")}.</Caption>
                  )}
                  {d.records.cycle.state === "not_enough" && <PeriodsUsed periods={d.records.cycle.contributing ?? []} labels={WINDOW_LABEL} dateFormat={d.date_format} />}
                  {d.records.cycle.state === "not_offered" && <Caption>Perimenopause or menopause is shaded on your charts and listed in the doctor report. A cycle comparison is not shown.</Caption>}
                </Card>
              )}
              {d.records.medicines.map((m) => (
                <Card key={`${m.medicine}-${m.event}-${m.date}`} className="flex flex-col gap-2">
                  <p className="t-body-strong">{m.medicine}: {m.event.replace(/_/g, " ")} on {formatDate(m.date, d.date_format, false)}</p>
                  {m.state === "ready" ? <><p>14 days before: {m.before_mean?.toFixed(1)} ({m.before_days} days) · 14 days after: {m.after_mean?.toFixed(1)} ({m.after_days} days)</p>
                    <ChartGate><Dumbbell fromLabel="14 days before" toLabel="14 days after" rows={[{ label: "Average Bloat Score", from: m.before_mean, to: m.after_mean, note: `${m.before_days} and ${m.after_days} confirmed days` }]} /></ChartGate></>
                    : <Caption>Not enough days yet: {m.needed_before ? `${m.needed_before} more before` : ""}{m.needed_before && m.needed_after ? " and " : ""}{m.needed_after ? `${m.needed_after} more after` : ""} needed (7 confirmed days on each side).</Caption>}
                  <Caption>{d.medicine_line}</Caption>
                </Card>
              ))}
            </section>
          ),
          // Experiments switched off: earlier ones are still listed (records are kept), without links.
          tried: d.experiments_offered === false && !d.tried.length ? null : (
            <section key="tried" className="flex flex-col gap-2" aria-labelledby="j-tried">
              <Label id="j-tried">What you have tried</Label>
              {d.tried.length ? d.tried.map((e) => (
                <Card key={e.id} className="flex flex-col gap-1">
                  <p className="t-body-strong">{e.name}</p>
                  <Caption>Started {formatDate(e.started_on, d.date_format, false)}</Caption>
                  <p>{e.result ?? "In progress."}</p>
                  {d.experiments_offered !== false && <Link href={`/experiments/${e.id}`} className="font-semibold">Open</Link>}
                </Card>
              )) : <Card><Caption>No experiments yet. <Link href="/experiments">See experiments</Link></Caption></Card>}
            </section>
          ),
          phase: (
            <section key="phase" className="flex flex-col gap-2" aria-labelledby="j-phase">
              <Label id="j-phase">Your phase</Label>
              <Card><p className="t-body-strong">{d.phase.label}</p>{d.phase.next && <Caption>{d.phase.next}</Caption>}</Card>
            </section>
          ),
          missing: (
            <section key="missing" className="flex flex-col gap-2" aria-labelledby="j-miss">
              <Label id="j-miss">What is missing</Label>
              <Card>{d.missing.length ? <ul className="list-disc pl-5">{d.missing.map((m) => <li key={m}>{m}</li>)}</ul> : <Caption>Nothing stands out as missing.</Caption>}</Card>
            </section>
          ),
          monthly: (
            <section key="monthly" className="flex flex-col gap-2" aria-labelledby="j-month">
              <Label id="j-month">When it starts</Label>
              <Card className="flex flex-col gap-2">
                {d.monthly.hours.available ? <><ChartGate><HourChart hours={d.monthly.hours.hours} /></ChartGate><Caption>Start times of {d.monthly.hours.episodes} finished bloating records.</Caption></>
                  : <Caption>A time-of-day chart appears after 10 finished bloating records. You have {d.monthly.hours.episodes}.</Caption>}
              </Card>
            </section>
          ),
        };
        return (
          <>
            <div className="journey-intro">
              <div><h2>Diary overview</h2><Caption>{range ?? "No finished days yet."}</Caption></div>
              <div><span>Days tracked</span><strong>{d.since.days_tracked}</strong><span>of {d.since.days} days</span></div>
            </div>
            {d.section_order.map((k) => sections[k])}
            {d.records_note && <RecordsNoteBox note={d.records_note} />}
            {!d.section_order.includes("doctor") && doctorButton}
            <details className="journal-evidence"><summary>About these figures</summary><p className="t-caption">{d.footer}</p></details>
          </>
        );
      }}
    </ProScreen>
  );
}
