"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { Caption, Empty, ErrorState, IconButton, Label, Loading, ProTag, ScoreBadge, Screen, inputClass } from "@/components/ui";
import { DoctorLineBox, type DoctorLineData } from "@/components/doctorline";
import { ReportLinks, type ProHistoryData } from "@/components/history-pro";
import { HistoryOverview } from "@/components/history-overview";
import { useEffect, useState } from "react";
import { useLoad } from "@/lib/client/hooks";
import { addDays, formatDate, isDate } from "@/lib/time";
import type { DayData } from "../day/[date]/day";

const DayDetailContent = dynamic(() => import("../day/[date]/day").then((module) => module.DayDetailContent), { loading: () => <Loading what="Loading diary entries" /> });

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

function HistoryDiary({ date }: { date: string }) {
  const load = useLoad<DayData>(`/v1/days/${date}`);
  const ready = load.data?.date === date;
  useEffect(() => {
    if (!ready) return;
    const position = window.history.state?.diaryPosition as { date: string; top: number } | undefined;
    if (position?.date !== date) return;
    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top: position.top, behavior: "instant" });
      window.history.replaceState({ ...window.history.state, diaryPosition: null }, "");
    });
    return () => cancelAnimationFrame(frame);
  }, [date, ready]);
  return <DayDetailContent date={date} load={load} embedded compact onView={() => {
    window.history.replaceState({ ...window.history.state, diaryPosition: { date, top: window.scrollY } }, "");
  }} />;
}

export function History() {
  const { data, error, loading, reload } = useLoad<Data>("/v1/history");
  const [day, setDay] = useState(() => typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("date") ?? "");
  if (loading && !data) return <Screen title="History"><Loading what="Loading history" /></Screen>;
  if (error && !data) return <Screen title="History"><ErrorState error={error} onRetry={reload} /></Screen>;
  if (!data) return null;
  const first = data.started ?? data.days.at(-1)?.date ?? data.today;
  const selected = isDate(day) && day >= first && day <= data.today ? day : data.today;
  const logged = data.days.filter((d) => d.status !== "UNKNOWN" || d.meals > 0 || d.episodes > 0);
  const rememberDay = (date: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("date", date);
    window.history.replaceState(null, "", url);
  };
  const select = (date: string) => {
    if (!isDate(date) || date < first || date > data.today) return;
    rememberDay(date);
    setDay(date);
  };
  const diary = <div className="workspace-history-grid">
    <section aria-label="Select a diary day" className="workspace-date-desk">
      <div className="workspace-date-controls">
        <IconButton aria-label="Previous day" disabled={selected <= first} onClick={() => select(addDays(selected, -1))}><ChevronLeft size={19} aria-hidden /></IconButton>
        <label className="min-w-0 grow">
          <span className="sr-only">Find a day</span>
          <input type="date" className={`${inputClass} workspace-date-input`} min={first} max={data.today} value={selected} onChange={(event) => select(event.target.value)} />
        </label>
        <IconButton aria-label="Next day" disabled={selected >= data.today} onClick={() => select(addDays(selected, 1))}><ChevronRight size={19} aria-hidden /></IconButton>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <Link href="/today" className="workspace-link">Back to Today</Link>
        {selected !== data.today && <button type="button" className="workspace-link" onClick={() => select(data.today)}>Go to today’s diary</button>}
      </div>
      {logged.length > 0 && <div>
        <p className="t-label">Dates with entries</p>
        <ul className="workspace-date-chips" aria-label="Dates with entries">
          {logged.slice(0, 7).map((entry) => <li key={entry.date}><button type="button" aria-current={entry.date === selected ? "date" : undefined} className="workspace-date-chip" onClick={() => select(entry.date)}>{formatDate(entry.date, data.date_format, false)}</button></li>)}
        </ul>
      </div>}
    </section>
    <HistoryDiary key={selected} date={selected} />
  </div>;
  const list = <section aria-labelledby="days" className="workspace-ledger">
    <Label id="days" heading>Your days</Label>
    {!logged.length ? <Empty title="No days yet">Log bloating or a meal to start your history.</Empty> : <ul>
      {logged.map((d) => <li key={d.date} className="border-b border-line last:border-0">
        <Link href={`/day/${d.date}`} onNavigate={() => rememberDay(d.date)} className="flex min-h-16 min-w-0 items-center gap-3 py-2 text-ink no-underline hover:bg-subtle">
          <ScoreBadge value={d.score ?? d.highest_logged} unknown={d.score === null} size="md" label={d.score !== null ? `Bloat Score ${d.score}` : "No confirmed score"} />
          <span className="min-w-0 grow [overflow-wrap:anywhere]"><span className="block font-semibold">{formatDate(d.date, data.date_format)}</span><span className="t-caption">{statusText(d)}</span></span>
          <ChevronRight size={17} aria-hidden className="shrink-0 text-ink-muted" />
        </Link>
      </li>)}
    </ul>}
  </section>;
  const avg = data.pro?.seven_day_average;
  return <Screen title="History" width="wide">
    <HistoryOverview diary={diary} days={data.days} today={data.today} dateFormat={data.date_format} context={data.pro?.context ?? []} list={list} charts={!!data.pro && !data.pro.hide_charts} />
    {data.doctor_line && <DoctorLineBox line={data.doctor_line} onChanged={reload} report={!!data.pro} />}
    {data.pro ? <>
      <details className="journal-evidence">
        <summary>History summary</summary>
        {avg && <Caption>7-day average · {avg.available ? avg.value.toFixed(1) : `${avg.days} of 4 scored days needed`}</Caption>}
        <Caption>{data.progress.confirmed_days} confirmed days</Caption>
        {data.pro.your_usual?.available && <Caption>Your usual · {data.pro.your_usual.value}</Caption>}
      </details>
      <ReportLinks />
    </> : <Link href="/upgrade" className="workspace-link self-start"><Lock aria-hidden size={16} />Chart and 7-day average<ProTag /></Link>}
  </Screen>;
}
