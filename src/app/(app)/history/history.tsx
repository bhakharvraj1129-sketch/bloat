"use client";
import dynamic from "next/dynamic";
import { CalendarDays, ChartColumn, ChevronLeft, ChevronRight, List } from "lucide-react";
import { Card, ErrorState, Loading, ScoreBadge, Screen, StatTile } from "@/components/ui";
import { DoctorLineBox, type DoctorLineData } from "@/components/doctorline";
import { ReportLinks, type ProHistoryData } from "@/components/history-pro";
import { TrendDiary } from "@/components/trend-diary";
import { MonthCalendar } from "@/components/charts";
import { SelectionPills } from "@/components/selection-pills";
import { useEffect, useRef, useState } from "react";
import { highlightDiaryEntry, useDiarySave } from "@/lib/client/diary-log";
import { useLoad } from "@/lib/client/hooks";
import { reducedMotion } from "@/lib/motion";
import { addDays, diffDays, formatDate, isDate } from "@/lib/time";
import type { DayData } from "../day/[date]/day";

const DayDetailContent = dynamic(() => import("../day/[date]/day").then((module) => module.DayDetailContent), { loading: () => <Loading what="Loading diary entries" /> });

export type DayRow = {
  date: string; status: "UNKNOWN" | "PROVISIONAL" | "CONFIRMED" | "LATE" | "CONFLICT"; score: number | null; highest_logged: number | null;
  provisional_zero: boolean; episodes: number; meals: number; baseline?: "above" | "around" | "below" | null;
};
type Data = {
  plan: "free" | "pro"; to: string; today: string; started?: string; date_format: "MM/DD" | "DD/MM"; days: DayRow[]; doctor_line: DoctorLineData | null;
  progress: { days_logged: number; confirmed_days: number; confirmed_needed: number }; pro: ProHistoryData | null;
};
type View = "chart" | "calendar" | "list";

/** A day's status in words. A score is only a Bloat Score once the morning review confirms it. */
export function statusText(d: DayRow): string {
  if (d.status === "CONFIRMED") return "Confirmed";
  if (d.status === "LATE") return "Late review";
  if (d.status === "CONFLICT") return "Check this day";
  if (d.status === "PROVISIONAL") return d.highest_logged !== null ? `Highest logged ${d.highest_logged} · review to confirm` : d.provisional_zero ? "No bloating so far · review to confirm" : "Review to confirm";
  return d.episodes || d.meals ? "No score" : "Nothing logged";
}
const counts = (d: DayRow) => `${d.episodes} ${d.episodes === 1 ? "episode" : "episodes"} · ${d.meals} ${d.meals === 1 ? "meal" : "meals"}`;

function HistoryDiary({ date }: { date: string }) {
  const load = useLoad<DayData>(`/v1/days/${date}`);
  const ready = load.data?.date === date;
  useDiarySave(({ date: savedDate, id }) => {
    if (savedDate !== date) return;
    load.reload();
    if (id) highlightDiaryEntry(id);
  });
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

/**
 * The chosen day, easy to find (full redesign, 9 Dec 2026): its date with the previous and next day beside it,
 * its score and status in words, what was logged, and then the day's own entries, which can be edited in place.
 */
function SelectedDay({ date, row, dateFormat, today, first, step }: { date: string; row: DayRow | undefined; dateFormat: "MM/DD" | "DD/MM"; today: string; first: string; step: (by: number) => void }) {
  const scored = row && (row.status === "CONFIRMED" || row.status === "LATE") && row.score !== null;
  return <section className="diary-trend-records history-day" aria-label="Selected diary" id="selected-day">
    <div className="history-day-head">
      <button type="button" className="history-day-step" aria-label="Previous day" disabled={date <= first} onClick={() => step(-1)}><ChevronLeft size={20} aria-hidden /></button>
      <h2 tabIndex={-1}>{formatDate(date, dateFormat)}{date === today ? " (today)" : ""} diary</h2>
      <button type="button" className="history-day-step" aria-label="Next day" disabled={date >= today} onClick={() => step(1)}><ChevronRight size={20} aria-hidden /></button>
    </div>
    <div className="history-day-summary">
      <ScoreBadge value={scored ? row.score : null} unknown={!scored} size="md" label={scored ? `Bloat Score ${row.score}` : "No confirmed score"} />
      <div className="min-w-0">
        <p className="history-day-score">{scored ? <>Bloat Score <b className="tabular">{row.score}</b> / 10</> : "No Bloat Score"}</p>
        <p className="t-caption">{row ? <>{statusText(row)}{row.status !== "UNKNOWN" || row.episodes || row.meals ? ` · ${counts(row)}` : ""}</> : "Loading this day’s figures"}</p>
      </div>
    </div>
    <HistoryDiary date={date} />
  </section>;
}

/** Every loaded day as a row, newest first. A row selects its day here; the day's own page is one tap further. */
function DayList({ days, today, dateFormat, picked, pick }: { days: DayRow[]; today: string; dateFormat: "MM/DD" | "DD/MM"; picked: string; pick: (date: string) => void }) {
  const shown = days.filter((d) => d.date <= today);
  if (!shown.length) return <p className="t-caption">Nothing logged yet. Log bloating or a meal on Today and your days will appear here.</p>;
  return <>
    <ol className="history-list" aria-label="Days">
      {shown.map((d) => {
        const scored = (d.status === "CONFIRMED" || d.status === "LATE") && d.score !== null;
        return <li key={d.date}>
          <button type="button" aria-current={d.date === picked ? "date" : undefined} onClick={() => pick(d.date)}>
            <ScoreBadge value={scored ? d.score : null} unknown={!scored} size="sm" label={scored ? `Bloat Score ${d.score}` : "No confirmed score"} />
            <span className="history-list-text">
              <span className="font-semibold">{formatDate(d.date, dateFormat)}{d.date === today ? " · today" : ""}</span>
              <span className="t-caption">{statusText(d)}{d.baseline ? ` · ${d.baseline} your usual` : ""}</span>
            </span>
            <span className="history-list-counts t-caption tabular">{counts(d)}</span>
          </button>
        </li>;
      })}
    </ol>
    <p className="t-caption">? means no confirmed score. A score is confirmed by the morning review.</p>
  </>;
}

function rememberChoice(key: "date" | "view", value: string) {
  const url = new URL(window.location.href);
  url.searchParams.set(key, value);
  window.history.replaceState(window.history.state, "", url);
}

export function History() {
  const [day, setDay] = useState(() => typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("date") ?? "");
  const [view, setViewState] = useState<View>(() => {
    const v = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("view");
    return v === "calendar" || v === "list" ? v : "chart";
  });
  const [range, setRange] = useState(7);
  const [anchor, setAnchor] = useState(() => day);
  const selectedRef = useRef<HTMLDivElement>(null);
  const defaultHistory = useLoad<Data>("/v1/history");
  const data = defaultHistory.data;
  const { error, loading, reload } = defaultHistory;
  const lastDay = data?.today;
  const minDay = data?.started ?? lastDay;
  const end = lastDay && minDay ? (isDate(anchor) && anchor < addDays(lastDay, 1 - range) && anchor >= minDay ? anchor : lastDay) : null;
  const older = useLoad<Data>(end && lastDay && end !== lastDay ? `/v1/history?from=${addDays(end, 1 - range)}&to=${end}` : null);
  // Calendar and List show up to 92 days (the API's window), from the account's first day.
  const longFrom = lastDay && minDay ? (diffDays(lastDay, minDay) > 91 ? addDays(lastDay, -91) : minDay) : null;
  const long = useLoad<Data>(view !== "chart" && longFrom && lastDay ? `/v1/history?from=${longFrom}&to=${lastDay}` : null);
  useDiarySave(() => { reload(); older.reload(); long.reload(); });
  if (loading && !data) return <Screen title="History"><Loading what="Loading history" /></Screen>;
  if (error && !data) return <Screen title="History"><ErrorState error={error} onRetry={reload} /></Screen>;
  if (!data || !end) return null;
  const first = data.started ?? data.days.at(-1)?.date ?? data.today;
  const total = diffDays(data.today, first) + 1;
  const chartStart = addDays(end, 1 - range);
  const selected = isDate(day) && day >= first && day <= data.today && (view !== "chart" || (day >= chartStart && day <= end)) ? day : end;
  const rows = new Map<string, DayRow>();
  for (const list of [long.data?.days, older.data?.days, data.days]) for (const d of list ?? []) rows.set(d.date, d);
  const select = (date: string) => {
    if (!isDate(date) || date < chartStart || date > data.today) return;
    rememberChoice("date", date);
    setDay(date);
  };
  const goToRange = (date: string) => {
    const target = date > data.today ? data.today : date < first ? first : date;
    setAnchor(target);
    rememberChoice("date", target);
    setDay(target);
  };
  // Any day from the first to today: inside the chart's range it is selected, outside it the range moves to it.
  const pick = (date: string, reveal = false) => {
    if (!isDate(date) || date < first || date > data.today) return;
    if (date >= chartStart && date <= end) select(date); else goToRange(date);
    if (reveal) requestAnimationFrame(() => {
      selectedRef.current?.scrollIntoView({ behavior: reducedMotion() ? "instant" : "smooth", block: "start" });
      selectedRef.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    });
  };
  const setView = (next: View) => { setViewState(next); rememberChoice("view", next); };
  const avg = data.pro?.seven_day_average;
  const usual = data.pro?.your_usual;
  const longDays = long.data?.days ?? data.days;
  return <Screen title="History" width="wide" subtitle={`${total} ${total === 1 ? "day" : "days"} since ${formatDate(first, data.date_format)}`}>
    {/* Figures first (prototype D43): three across on a phone, one under another when the words need the room. */}
    <div className="@container"><div className="history-stats">
      {avg ? <StatTile label="7-day average" value={avg.available ? avg.value.toFixed(1) : "–"} note={avg.available ? avg.label : `Needs 4 scored days of 7. You have ${avg.days}.`} />
        : <StatTile label="Days logged" value={data.progress.days_logged} note={`of ${total}`} />}
      <StatTile label="Confirmed days" value={data.progress.confirmed_days} note={`of ${total}`} />
      {usual && <StatTile label="Your usual" value={usual.available ? usual.value : "–"} note={usual.available ? "typical day" : `after ${usual.needed} more confirmed ${usual.needed === 1 ? "day" : "days"}`} />}
    </div></div>
    {/* The NHS note stays near the top whenever it applies, before any chart. */}
    {data.doctor_line && <DoctorLineBox line={data.doctor_line} onChanged={reload} report={!!data.pro} />}
    <div className="history-views">
      <SelectionPills label="History view" scope="history-view" value={view} select={setView} appearance="history-view-pills"
        choices={[
          { value: "chart", label: "Chart", icon: <ChartColumn size={16} aria-hidden /> },
          { value: "calendar", label: "Calendar", icon: <CalendarDays size={16} aria-hidden /> },
          { value: "list", label: "List", icon: <List size={16} aria-hidden /> },
        ]} />
    </div>
    {view === "chart" && <>
      {older.error && end !== data.today && <ErrorState error={older.error} onRetry={older.reload} />}
      {older.loading && <Loading what="Loading scores" />}
      <TrendDiary days={end === data.today ? data.days : older.data?.to === end ? older.data.days : []} today={data.today} end={end}
        firstAvailable={first} range={range} setRange={setRange} goToRange={goToRange} selected={selected} select={select} dateFormat={data.date_format} />
    </>}
    {view !== "chart" && <Card className="history-view-card">
      {long.error && <ErrorState error={long.error} onRetry={long.reload} />}
      {long.loading && !long.data && <Loading what="Loading your days" />}
      {view === "calendar" && (long.data || !long.loading) && <MonthCalendar bare days={longDays} today={data.today} dateFormat={data.date_format}
        context={data.pro?.context ?? []} picked={selected} onPick={(date) => pick(date, true)} />}
      {view === "list" && (long.data || !long.loading) && <DayList days={longDays} today={data.today} dateFormat={data.date_format} picked={selected} pick={(date) => pick(date, true)} />}
    </Card>}
    <div ref={selectedRef} className="history-selected">
      <SelectedDay date={selected} row={rows.get(selected)} dateFormat={data.date_format} today={data.today} first={first}
        step={(by) => pick(addDays(selected, by))} />
    </div>
    {data.pro && <ReportLinks />}
  </Screen>;
}
