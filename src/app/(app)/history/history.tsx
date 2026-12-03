"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Lock } from "lucide-react";
import { Button, Caption, Empty, ErrorState, Field, Label, Loading, ProTag, ScoreBadge, Screen, StatTile, inputClass, useWide } from "@/components/ui";
import { DoctorLineBox, type DoctorLineData } from "@/components/doctorline";
import { ReportLinks, type ProHistoryData } from "@/components/history-pro";
import { HistoryOverview } from "@/components/history-overview";
import { HistoryDayPanel } from "@/components/history-day-panel";
import { useState } from "react";
import { useLoad } from "@/lib/client/hooks";
import { formatDate, isDate } from "@/lib/time";
import { SmoothList } from "@/components/glide";

export type DayRow = {
  date: string; status: "UNKNOWN" | "PROVISIONAL" | "CONFIRMED" | "LATE" | "CONFLICT"; score: number | null; highest_logged: number | null;
  provisional_zero: boolean; episodes: number; meals: number; baseline?: "above" | "around" | "below" | null;
};
type Data = {
  plan: "free" | "pro"; today: string; started?: string; date_format: "MM/DD" | "DD/MM"; days: DayRow[]; doctor_line: DoctorLineData | null;
  progress: { days_logged: number; confirmed_days: number; confirmed_needed: number }; pro: ProHistoryData | null;
};

export function statusText(d: DayRow): string {
  if (d.status === "CONFIRMED") return "Confirmed";
  if (d.status === "LATE") return "Late review";
  if (d.status === "CONFLICT") return "Check this day";
  if (d.status === "PROVISIONAL") return d.highest_logged !== null ? `Highest logged ${d.highest_logged} · review to confirm` : d.provisional_zero ? "No bloating so far · review to confirm" : "Review to confirm";
  return "Nothing logged";
}

const LOCKED = [
  ["Chart and 7-day average", "Your daily scores as a chart."],
  ["Possible triggers", "Foods and habits compared with your scores, with day counts."],
  ["Weekly report and Your journey", "Your records summed up, and a report for your doctor."],
];

// Screen 26, laid out as design v3 (D43): figures first, the NHS note, then one card with the days as a chart,
// a month calendar or a list. Free: the list and the figures it can have; Pro adds the chart, average and reports.
export function History() {
  const { data, error, loading, reload } = useLoad<Data>("/v1/history");
  const wide = useWide();
  const router = useRouter();
  const [day, setDay] = useState(() => typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("date") ?? "");
  const [picked, setPicked] = useState<DayRow | null>(null);
  if (loading && !data) return <Screen title="History"><Loading what="Loading history" /></Screen>;
  if (error && !data) return <Screen title="History"><ErrorState error={error} onRetry={reload} /></Screen>;
  if (!data) return null;
  const anything = data.days.some((d) => d.status !== "UNKNOWN" || d.meals > 0);
  // Counted from the account's first day (the list itself shows the last 30 days).
  const first = data.started ?? data.days[data.days.length - 1]?.date ?? data.today;
  const total = Math.round((Date.parse(`${data.today}T12:00:00Z`) - Date.parse(`${first}T12:00:00Z`)) / 86_400_000) + 1;
  const avg = data.pro?.seven_day_average;
  const usual = data.pro?.your_usual;
  const rememberDay = (date: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("date", date);
    window.history.replaceState(null, "", url);
  };
  const list = (
    <section aria-labelledby="days" className="flex flex-col gap-2">
      <Label id="days" heading>Your days</Label>
      {!anything ? (
        <Empty title="No days yet">Log bloating or a meal to start your history.</Empty>
      ) : (
        <div className="@container">
          <SmoothList>
            {data.days.map((d) => (
              <li key={d.date} className="border-b border-line last:border-0">
                <Link href={`/day/${d.date}`} onNavigate={() => rememberDay(d.date)} className="flex min-h-16 items-center gap-3 rounded-sm py-2 text-ink no-underline hover:bg-subtle @max-[22rem]:flex-wrap">
                  <ScoreBadge value={d.score ?? d.highest_logged} unknown={d.score === null} size="md" label={d.score !== null ? `Bloat Score ${d.score}` : "No confirmed score"} />
                  <span className="flex grow flex-col">
                    <span className="font-semibold">{formatDate(d.date, data.date_format)}{d.date === data.today ? " · today" : ""}</span>
                    <span className="t-caption">{statusText(d)}{d.baseline ? ` · ${d.baseline} your usual` : ""}</span>
                  </span>
                  <span className="t-caption text-right tabular @max-[22rem]:basis-full @max-[22rem]:pl-14 @max-[22rem]:text-left">{d.episodes} {d.episodes === 1 ? "episode" : "episodes"}<br />{d.meals} {d.meals === 1 ? "meal" : "meals"}</span>
                  <ChevronRight size={17} aria-hidden className="text-ink-muted" />
                </Link>
              </li>
            ))}
          </SmoothList>
        </div>
      )}
      <Caption>A morning review confirms the Bloat Score.</Caption>
    </section>
  );
  return (
    <Screen title="History" width={wide && data.pro ? "wide" : "page"} subtitle={`${total} ${total === 1 ? "day" : "days"} since ${formatDate(first, data.date_format)}`}>
      <div className={wide && data.pro && !data.pro.hide_charts ? "grid grid-cols-[minmax(0,1fr)_22rem] items-start gap-6" : "contents"}>
      <div className="flex flex-col gap-5">
      <HistoryOverview days={data.days} today={data.today} dateFormat={data.date_format} context={data.pro?.context ?? []} list={list} charts={!!data.pro && !data.pro.hide_charts} onSelect={setPicked} />
      <form className="journal-section flex flex-wrap items-end gap-3" onSubmit={(event) => {
        event.preventDefault();
        if (isDate(day) && day >= first && day <= data.today) {
          rememberDay(day);
          router.push(`/day/${day}`);
        }
      }}>
        <div className="min-w-0 flex-1">
          <Field label="Find a day"><input type="date" className={inputClass} min={first} max={data.today} value={day} onChange={(event) => setDay(event.target.value)} /></Field>
        </div>
        <Button full={false} type="submit" disabled={!isDate(day) || day < first || day > data.today}>Open day</Button>
      </form>
      {/* Three across on a phone; one under another when the words need the room (200% zoom, larger text). */}
      <div className="@container"><div className={`grid gap-3 ${data.pro ? "grid-cols-3 @max-[20rem]:grid-cols-1" : "grid-cols-2 @max-[20rem]:grid-cols-1"}`}>
        {avg && <StatTile label="7-day average" value={avg.available ? avg.value.toFixed(1) : "–"} note={avg.available ? avg.label : `Needs 4 scored days of 7. You have ${avg.days}.`} />}
        <StatTile label="Confirmed days" value={data.progress.confirmed_days} note={`of ${total}`} />
        {usual && <StatTile label="Your usual" value={usual.available ? usual.value : "–"} note={usual.available ? "typical day" : `after ${usual.needed} more confirmed ${usual.needed === 1 ? "day" : "days"}`} />}
      </div></div>
      {data.doctor_line && <DoctorLineBox line={data.doctor_line} onChanged={reload} report={!!data.pro} />}
      {data.pro && <ReportLinks />}
      </div>
      {wide && data.pro && !data.pro.hide_charts && picked && <div className="sticky top-6"><HistoryDayPanel key={picked.date} day={picked} dateFormat={data.date_format} /></div>}
      </div>
      {data.plan === "free" && (
        <section aria-labelledby="pro" className="flex flex-col gap-2">
          <Label id="pro">Part of Pro</Label>
          {LOCKED.map(([title, text]) => (
            <Link key={title} href="/upgrade" className="flex items-center gap-3 rounded-[16px] bg-surface p-4 text-ink no-underline shadow-card">
              <Lock size={20} strokeWidth={1.75} className="shrink-0 text-ink-muted" aria-hidden />
              <span className="flex grow flex-col"><span className="font-semibold">{title}<ProTag /></span><span className="t-caption">{text}</span></span>
            </Link>
          ))}
          <Caption>You have {data.progress.confirmed_days} confirmed {data.progress.confirmed_days === 1 ? "day" : "days"}. Pro compares days once there are enough of them.</Caption>
        </section>
      )}
    </Screen>
  );
}
