"use client";
import { PatternsNav } from "@/components/patterns-nav";
import Link from "next/link";
import type { ReactNode } from "react";
import { Caption, Card, Label, LinkButton } from "@/components/ui";
import { TableView } from "@/components/chart-kit";
import { CompareCard } from "@/components/silver/compare";
import { halvesState } from "@/lib/balloons";
import { HALVES_SHORT } from "@/lib/wording";
import { SFigures, SHours, STrend } from "@/components/silver/journey-charts";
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

const dp = (n: number) => Math.min(2, (String(n).split(".")[1] ?? "").length);
const score = (label: string, n: number | null, days: number) => n === null ? `${label}, ${days} days, no average` : `${label}, ${days} days, average score ${n} out of 10`;

/** The hour (0 to 23) or hours with the most starts, in words (the chart's numbers in words). */
function hourSentence(hours: number[]) {
  const label = (h: number) => `${String(h).padStart(2, "0")}:00`;
  const max = Math.max(...hours);
  const peaks = hours.map((n, h) => (n === max ? h : -1)).filter((h) => h >= 0);
  if (max <= 0) return "No starts recorded.";
  return peaks.length === 1 ? `Most often between ${label(peaks[0]!)} and ${label((peaks[0]! + 1) % 24)}.` : `Equally often in the hours starting ${peaks.map(label).join(", ")}.`;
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
              <SFigures items={[
                { key: "tracked", label: "Days tracked", value: d.since.days_tracked, note: `of ${d.since.days} days` },
                { key: "complete", label: "Complete", value: d.since.completeness, suffix: "%", note: `${d.since.confirmed_days} confirmed days` },
                { key: "bloating", label: "Bloating days", value: d.since.bloating_days_30, note: "in the last 30 days" },
                { key: "strength", label: "Typical strength", value: d.since.typical_strength, decimals: d.since.typical_strength === null ? 0 : dp(d.since.typical_strength), suffix: "/10", note: `${d.since.strength_readings} readings` },
                { key: "episode", label: "Typical episode", value: d.since.typical_episode_minutes, suffix: " min", note: `${d.since.episodes_with_length} with a known end` },
              ]} />
              {d.since.trend.length > 0 && <STrend label={`Weekly average Bloat Score, 0 to 10: ${d.since.trend.map((w) => `week of ${formatDate(w.week_start, d.date_format, false)} ${w.value === null ? "no scored days" : w.value.toFixed(1)}`).join(", ")}`}
                points={d.since.trend.map((w) => ({ label: formatDate(w.week_start, d.date_format, false), value: w.value, days: w.days }))} usual={d.your_usual.available ? d.your_usual.usual : null} />}
              {/* The trend's table twin (chart rule, choice 36; kept in the Silver Journey, choice 54). */}
              {d.since.trend.length > 0 && <div className="mt-2"><TableView caption="Weekly average Bloat Score" head={["Week of", "Average", "Days"]}
                rows={d.since.trend.map((w) => [formatDate(w.week_start, d.date_format, false), w.value === null ? "No scored days" : w.value.toFixed(1), w.days])} /></div>}
              {d.since.trend.some((w) => w.value !== null) && <p className="s-sm mt-2">Weekly average Bloat Score: {d.since.trend.map((w) => `week of ${formatDate(w.week_start, d.date_format, false)} ${w.value === null ? "no scored days" : `${w.value.toFixed(1)} (${w.days} ${w.days === 1 ? "day" : "days"})`}`).join("; ")}.{d.since.trend.some((w) => w.value === null) ? " A week with no scored days is a gap in the line instead of a guess (it is never 0)." : ""}{d.your_usual.available ? ` Dashed line: your usual daily score, ${d.your_usual.usual}.` : ""}</p>}
              {d.monthly.coverage.days > 0 && (
                <div className="mt-6"><CompareCard title="How your finished days ended" sub={range ?? undefined} rows={[
                  { key: "confirmed", text: "Confirmed", value: d.monthly.coverage.confirmed, max: d.monthly.coverage.days, label: `Confirmed: ${d.monthly.coverage.confirmed} of ${d.monthly.coverage.days} finished days` },
                  { key: "late", text: "Late review", value: d.monthly.coverage.late, max: d.monthly.coverage.days, label: `Late review: ${d.monthly.coverage.late} of ${d.monthly.coverage.days} finished days` },
                  { key: "none", text: "No score yet", value: d.monthly.coverage.days - d.monthly.coverage.confirmed - d.monthly.coverage.late, max: d.monthly.coverage.days, label: `No score yet: ${d.monthly.coverage.days - d.monthly.coverage.confirmed - d.monthly.coverage.late} of ${d.monthly.coverage.days} finished days` },
                ]} caption={`Of ${d.monthly.coverage.days} finished days. No score yet means not confirmed, needs a check, or nothing logged.`} /></div>
              )}
            </section>
          ),
          usual: (
            <section key="usual" className="flex flex-col gap-2" aria-labelledby="j-usual">
              <Label id="j-usual">Your usual</Label>
              {d.your_usual.available ? (
                <Card className="flex flex-col gap-4">
                  <SFigures items={[
                    { key: "score", label: "Typical daily score", value: d.your_usual.recent.typical_score, decimals: d.your_usual.recent.typical_score === null ? 0 : dp(d.your_usual.recent.typical_score), note: `${d.your_usual.recent.confirmed_days} confirmed days` },
                    { key: "week", label: "Episodes a week", value: d.your_usual.recent.episodes_per_week, decimals: d.your_usual.recent.episodes_per_week === null ? 0 : dp(d.your_usual.recent.episodes_per_week), note: `last ${d.your_usual.recent.days} days` },
                    { key: "episode", label: "Typical episode", value: d.your_usual.recent.typical_episode_minutes, suffix: " min", note: "median length" },
                  ]} />
                  <p className="s-sm">Got in the way: {d.your_usual.weekly_impact ? IMPACT[d.your_usual.weekly_impact] ?? "–" : "–"} (last weekly answer)</p>
                  {d.your_usual.first_30 && d.your_usual.first_30.typical_score !== null && d.your_usual.recent.typical_score !== null && (
                    <CompareCard title="Typical daily score" sub={`${d.your_usual.first_30.confirmed_days} and ${d.your_usual.recent.confirmed_days} confirmed days`} rows={[
                      { key: "first", text: "First 30 days", value: d.your_usual.first_30.typical_score, decimals: dp(d.your_usual.first_30.typical_score), label: score("First 30 days", d.your_usual.first_30.typical_score, d.your_usual.first_30.confirmed_days) },
                      { key: "recent", text: "Recent", value: d.your_usual.recent.typical_score, decimals: dp(d.your_usual.recent.typical_score), label: score("Recent", d.your_usual.recent.typical_score, d.your_usual.recent.confirmed_days) },
                    ]} />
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
                  <div className="s-gap !mt-0">{d.records.worth_watching.map((r) => (
                    <CompareCard key={r.label} title={r.label} rows={[
                      { key: "with", text: `${r.with_days} days with`, value: r.mean_with, decimals: r.mean_with === null ? 0 : dp(r.mean_with), label: score(`Days with ${r.label}`, r.mean_with, r.with_days) },
                      { key: "without", text: `${r.without_days} days without`, value: r.mean_without, decimals: r.mean_without === null ? 0 : dp(r.mean_without), label: score(`Days without ${r.label}`, r.mean_without, r.without_days) },
                    ]}><p className="s-sm mt-3">{HALVES_SHORT[halvesState(r.first_half, r.second_half)]}</p></CompareCard>
                  ))}</div>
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
                      <CompareCard title="Average Bloat Score around your recorded periods" rows={d.records.cycle.windows.map((w) => ({ key: w.key, text: `${WINDOW_LABEL[w.key]} · ${w.recorded} days`, value: w.mean, decimals: w.mean === null ? 0 : dp(w.mean), label: score(WINDOW_LABEL[w.key], w.mean, w.recorded) }))} />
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
                    <CompareCard title="Average Bloat Score" sub={`${m.before_days} and ${m.after_days} confirmed days`} rows={[
                      { key: "before", text: "14 days before", value: m.before_mean, decimals: m.before_mean === null ? 0 : dp(m.before_mean), label: score("14 days before", m.before_mean, m.before_days) },
                      { key: "after", text: "14 days after", value: m.after_mean, decimals: m.after_mean === null ? 0 : dp(m.after_mean), label: score("14 days after", m.after_mean, m.after_days) },
                    ]} /></>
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
                {d.monthly.hours.available ? <><SHours hours={d.monthly.hours.hours} clock24={d.date_format === "DD/MM"} /><p className="s-sm">{hourSentence(d.monthly.hours.hours)}</p>
                  <TableView caption="Bloating starts by hour" head={["Hour", "Starts"]}
                    rows={d.monthly.hours.hours.map((n, h) => [n, h] as const).filter(([n]) => n > 0).map(([n, h]) => [`${String(h).padStart(2, "0")}:00 to ${String((h + 1) % 24).padStart(2, "0")}:00`, n])} /><Caption>Start times of {d.monthly.hours.episodes} finished bloating records.</Caption></>
                  : <Caption>A time-of-day chart appears after 10 finished bloating records. You have {d.monthly.hours.episodes}.</Caption>}
              </Card>
            </section>
          ),
        };
        return (
          <>
            <p className="s-sm">{range ?? "No finished days yet."}</p>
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
