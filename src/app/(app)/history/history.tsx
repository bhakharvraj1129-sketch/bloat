"use client";
import dynamic from "next/dynamic";
import { Caption, ErrorState, Loading, Screen } from "@/components/ui";
import { DoctorLineBox, type DoctorLineData } from "@/components/doctorline";
import { ReportLinks, type ProHistoryData } from "@/components/history-pro";
import { TrendDiary } from "@/components/trend-diary";
import { useEffect, useState } from "react";
import { highlightDiaryEntry, useDiarySave } from "@/lib/client/diary-log";
import { useLoad } from "@/lib/client/hooks";
import { addDays, formatDate, isDate } from "@/lib/time";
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

export function History() {
  const [day, setDay] = useState(() => typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("date") ?? "");
  const [range, setRange] = useState(7);
  const [anchor, setAnchor] = useState(() => day);
  const defaultHistory = useLoad<Data>("/v1/history");
  const data = defaultHistory.data;
  const { error, loading, reload } = defaultHistory;
  const lastDay = data?.today;
  const minDay = data?.started ?? lastDay;
  const end = lastDay && minDay ? (isDate(anchor) && anchor < addDays(lastDay, 1 - range) && anchor >= minDay ? anchor : lastDay) : null;
  const older = useLoad<Data>(end && lastDay && end !== lastDay ? `/v1/history?from=${addDays(end, 1 - range)}&to=${end}` : null);
  useDiarySave(() => { reload(); older.reload(); });
  if (loading && !data) return <Screen title="History"><Loading what="Loading history" /></Screen>;
  if (error && !data) return <Screen title="History"><ErrorState error={error} onRetry={reload} /></Screen>;
  if (!data || !end) return null;
  const first = data.started ?? data.days.at(-1)?.date ?? data.today;
  const chartStart = addDays(end, 1 - range);
  const selected = isDate(day) && day >= chartStart && day <= end ? day : end;
  const rememberDay = (date: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("date", date);
    window.history.replaceState(window.history.state, "", url);
  };
  const select = (date: string) => {
    if (!isDate(date) || date < chartStart || date > data.today) return;
    rememberDay(date);
    setDay(date);
  };
  const goToRange = (date: string) => {
    const target = date > data.today ? data.today : date < first ? first : date;
    setAnchor(target);
    rememberDay(target);
    setDay(target);
  };
  const avg = data.pro?.seven_day_average;
  return <Screen title="History" width="wide">
    {older.error && end !== data.today && <ErrorState error={older.error} onRetry={older.reload} />}
    {older.loading && <Loading what="Loading scores" />}
    <TrendDiary days={end === data.today ? data.days : older.data?.to === end ? older.data.days : []} today={data.today} end={end}
      firstAvailable={first} range={range} setRange={setRange} goToRange={goToRange} selected={selected} select={select} dateFormat={data.date_format} />
    <section className="diary-trend-records" aria-label="Selected diary">
      <h2>{formatDate(selected, data.date_format)} diary</h2>
      <HistoryDiary date={selected} />
    </section>
    {data.doctor_line && <DoctorLineBox line={data.doctor_line} onChanged={reload} report={!!data.pro} />}
    {data.pro ? <>
      <details className="journal-evidence">
        <summary>History summary</summary>
        {avg && <Caption>7-day average · {avg.available ? avg.value.toFixed(1) : `${avg.days} of 4 scored days needed`}</Caption>}
        <Caption>{data.progress.confirmed_days} confirmed days</Caption>
        {data.pro.your_usual?.available && <Caption>Your usual · {data.pro.your_usual.value}</Caption>}
      </details>
      <ReportLinks />
    </> : null}
  </Screen>;
}
