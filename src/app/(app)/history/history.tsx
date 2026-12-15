"use client";
// History in the Silver design (choice 54): Week, Month and All over the reference bar chart, the chosen day's status
// in a line under it, the key, then every day as a row. A row opens that day in place: its badge grows from the
// row into the large badge (320ms), and the day's own entries follow, editable as before. "History" goes back.
// Kept from the previous History: the records note, the figures (Pro adds the 7-day average and your usual), the
// month calendar (behind "Show calendar"), the chart's table twin ("Show as a table"), Pro report links, and
// /history?date=… opening that day.
import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ErrorState, Loading, Segmented, StatTile } from "@/components/ui";
import { RecordsNoteBox, type RecordsNoteData } from "@/components/records-note";
import { ReportLinks, type ProHistoryData } from "@/components/history-pro";
import { MonthCalendar } from "@/components/charts";
import { TableView } from "@/components/chart-kit";
import { DayChart, dayValue, isOpen } from "@/components/silver/day-chart";
import { SIcon } from "@/components/silver/art";
import { highlightDiaryEntry, useDiarySave } from "@/lib/client/diary-log";
import { useLoad } from "@/lib/client/hooks";
import { motion as choreo } from "@/lib/silver/motion";
import { addDays, diffDays, formatDate, formatLongDate, isDate } from "@/lib/time";
import type { DayData } from "../day/[date]/day";

const DayDetailContent = dynamic(() => import("../day/[date]/day").then((module) => module.DayDetailContent), { loading: () => <Loading what="Loading diary entries" /> });

export type DayRow = {
  date: string; status: "UNKNOWN" | "PROVISIONAL" | "CONFIRMED" | "LATE" | "CONFLICT"; score: number | null; highest_logged: number | null;
  provisional_zero: boolean; episodes: number; meals: number; baseline?: "above" | "around" | "below" | null;
};
type Data = {
  plan: "free" | "pro"; to: string; today: string; started?: string; date_format: "MM/DD" | "DD/MM"; days: DayRow[]; records_note?: RecordsNoteData | null;
  progress: { days_logged: number; confirmed_days: number; confirmed_needed: number }; pro: ProHistoryData | null;
};
type Range = 0 | 1 | 2;

/** A day's status in words. A score is only a Bloat Score once the morning review confirms it. */
export function statusText(d: DayRow): string {
  if (d.status === "CONFIRMED") return "Confirmed";
  if (d.status === "LATE") return "Confirmed late";
  if (d.status === "CONFLICT") return "Check this day";
  if (d.status === "PROVISIONAL") return d.highest_logged !== null ? "Not yet confirmed" : d.provisional_zero ? "No bloating so far · not yet confirmed" : "Not yet confirmed";
  return d.episodes || d.meals ? "No score" : "No entry";
}

function HistoryDiary({ date }: { date: string }) {
  const load = useLoad<DayData>(`/v1/days/${date}`);
  const ready = load.data?.date === date;
  useDiarySave(useCallback(({ date: savedDate, id }: { date: string; id?: string }) => {
    if (savedDate !== date) return;
    load.reload();
    if (id) highlightDiaryEntry(id);
  }, [date, load]));
  // Kept from the previous History: "View" remembers the reading position, and Back from the full day returns to it
  // once the day's entries have loaded (the browser alone restores too early, before the page is tall enough).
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

const urlDate = () => typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("date");

export function History() {
  const [range, setRange] = useState<Range>(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [detail, setDetail] = useState<string | null>(urlDate);
  const [calendar, setCalendar] = useState(false);
  const base = useLoad<Data>("/v1/history");
  const data = base.data;
  const longFrom = data ? (diffDays(data.today, data.started ?? data.today) > 91 ? addDays(data.today, -91) : data.started ?? data.today) : null;
  const all = useLoad<Data>((range === 2 || calendar) && data && longFrom ? `/v1/history?from=${longFrom}&to=${data.today}` : null);
  useDiarySave(useCallback(() => { base.reload(); all.reload(); }, [base, all]));

  // The day view follows the address, so Back in the browser returns to the list.
  useEffect(() => {
    const sync = () => setDetail(urlDate());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const from = useRef<DOMRect | null>(null);
  const scroll = useRef(0);
  const opening = useRef(false);
  const open = (date: string, badge: HTMLElement | null) => {
    opening.current = true;
    from.current = badge?.getBoundingClientRect() ?? null;
    scroll.current = window.scrollY;
    const url = new URL(window.location.href);
    url.searchParams.set("date", date);
    window.history.pushState(window.history.state, "", url);
    setDetail(date);
  };
  const back = () => {
    if (urlDate()) {
      const url = new URL(window.location.href);
      url.searchParams.delete("date");
      window.history.pushState(window.history.state, "", url);
    }
    setDetail(null);
  };

  const page = useRef<HTMLElement>(null);
  const wasDetail = useRef<string | null>(null);
  useLayoutEffect(() => {
    const el = page.current;
    if (!el || !data) return;
    const previous = wasDetail.current;
    wasDetail.current = detail;
    if (detail && detail !== previous) {
      // Opened from a row (or another day): start at the top. On a page load (a link, or Back from the full day) the
      // browser keeps its own scroll position.
      if (opening.current || previous) window.scrollTo({ top: 0, behavior: "instant" });
      opening.current = false;
      const to = el.querySelector<HTMLElement>(".s-numtag.s-lg"), rect = from.current;
      from.current = null;
      if (to && rect) {
        const t = to.getBoundingClientRect();
        const x = rect.left + rect.width / 2 - t.left - t.width / 2, y = rect.top + rect.height / 2 - t.top - t.height / 2;
        choreo.fx(to, [{ transform: `translate(${x}px,${y}px) scale(${rect.width / t.width})` }, { transform: "none" }], 320);
        el.querySelectorAll(":scope > :not(.s-center), .s-midtitle, .s-center > .s-sm").forEach((e) => choreo.fade(e));
      } else choreo.rise(el);
      el.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    } else if (!detail && previous) {
      window.scrollTo({ top: scroll.current, behavior: "instant" });
      choreo.fade(el);
    } else if (!detail && previous === null && !el.dataset.entered) {
      el.dataset.entered = "1";
      choreo.rise(el);
      choreo.stagger(Array.from(el.querySelectorAll(".s-histrow")));
    }
  }, [detail, data]);

  const statusLine = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { choreo.fade(statusLine.current, 150); }, [picked]);

  if (base.loading && !data) return <main className="s-page"><header className="s-phead"><div><h1>History</h1></div></header><Loading what="Loading history" /></main>;
  if (base.error && !data) return <main className="s-page"><header className="s-phead"><div><h1>History</h1></div></header><ErrorState error={base.error} onRetry={base.reload} /></main>;
  if (!data) return null;

  const first = data.started ?? data.days.at(-1)?.date ?? data.today;
  const rows = new Map<string, DayRow>();
  for (const list of [all.data?.days, data.days]) for (const d of list ?? []) rows.set(d.date, d);
  // Week and Month always show their full span (as the old diary did); All runs from the earliest record, up to 92 days.
  const earliest = [first, ...rows.keys()].sort()[0];
  const span = range === 0 ? 7 : range === 1 ? 30 : 92;
  const start = range === 2 ? [addDays(data.today, 1 - span), earliest].sort().at(-1)! : addDays(data.today, 1 - span);
  const shown: DayRow[] = [];
  for (let d = start; d <= data.today; d = addDays(d, 1)) {
    const row = rows.get(d);
    if (row) shown.push(row);
    else if (range !== 2 || !all.loading) shown.push({ date: d, status: "UNKNOWN", score: null, highest_logged: null, provisional_zero: false, episodes: 0, meals: 0 });
  }
  const selected = picked && picked >= start && picked <= data.today ? picked : data.today;
  const sel = rows.get(selected);
  const fmt = data.date_format;
  const describe = (d: DayRow) => [formatDate(d.date, fmt), dayValue(d) === null ? "" : `${dayValue(d)} out of 10`, statusText(d)].filter(Boolean).join(" · ");
  const context = data.pro?.context ?? [];
  const contextKind = context[0]?.kind;
  const total = diffDays(data.today, first) + 1;
  const avg = data.pro?.seven_day_average;
  const usual = data.pro?.your_usual;

  if (detail && isDate(detail) && detail <= data.today) {
    const d = rows.get(detail);
    const value = d ? dayValue(d) : null;
    return (
      <main ref={page} className="s-page">
        <button type="button" className="s-back" onClick={back}><SIcon name="left" />History</button>
        <div className="s-center">
          <h1 className="s-midtitle" tabIndex={-1}>{formatLongDate(detail, fmt)}</h1>
          <div className={"s-numtag s-lg" + (d && isOpen(d) ? " s-dashed" : "")} role="img" aria-label={value === null ? "No score" : `${value} out of 10`}>{value ?? "–"}</div>
          <p className="s-sm">{d ? statusText(d) : "Loading this day"}</p>
        </div>
        <h2 className="s-h4 mt-6">Day timeline</h2>
        <HistoryDiary key={detail} date={detail} />
      </main>
    );
  }

  return (
    <main ref={page} className="s-page">
      <header className="s-phead"><div><h1>History</h1><small>Daily Bloat Score</small></div></header>
      <Segmented label="Range" value={String(range) as "0" | "1" | "2"} onChange={(v) => setRange(Number(v) as Range)}
        options={[{ value: "0", label: "Week" }, { value: "1", label: "Month" }, { value: "2", label: "All" }]} />
      {calendar
        ? <div className="mt-4"><MonthCalendar bare days={all.data?.days ?? data.days} today={data.today} dateFormat={fmt} context={context} picked={selected} onPick={(date) => open(date, null)} /></div>
        : <DayChart days={shown} range={range} selected={selected} onSelect={setPicked} describe={describe} context={context} label="Daily Bloat Score" />}
      <div ref={statusLine} className="s-daystatus" role="status">
        <span>{formatDate(selected, fmt)} · <b>{sel ? dayValue(sel) ?? "–" : "–"}</b></span><span className="s-sm">{sel ? statusText(sel) : "No entry"}</span>
      </div>
      <div className="s-key">
        <span><i />Confirmed</span>
        {shown.some((d) => d.status === "LATE") && <span className="s-key-late"><i />Confirmed late</span>}
        <span className="s-key-open"><i />Unconfirmed</span>
        {!!context.length && <span className="s-key-context"><i />{contextKind === "period" ? "Period" : "Context"}</span>}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4">
        <button type="button" className="s-plainlink" onClick={() => setCalendar((c) => !c)}>{calendar ? "Show chart" : "Show calendar"}</button>
        {/* The chart's table twin (chart rule, choice 36; kept in the Silver History, choice 54). */}
        <TableView inline caption="Daily Bloat Scores" head={["Day", "Bloat Score", "Status"]}
          rows={[...shown].reverse().map((d) => [formatDate(d.date, fmt), dayValue(d) ?? "No score", statusText(d)])} />
      </div>
      {data.records_note && <div className="mt-5"><RecordsNoteBox note={data.records_note} report={!!data.pro} /></div>}
      <div className="s-figures mt-6">
        {avg ? <StatTile label="7-day average" value={avg.available ? avg.value.toFixed(1) : "–"} note={avg.available ? avg.label : `Needs 4 scored days of 7. You have ${avg.days}.`} />
          : <StatTile label="Days logged" value={data.progress.days_logged} note={`of ${total}`} />}
        <StatTile label="Confirmed days" value={data.progress.confirmed_days} note={`of ${total}`} />
        {usual && <StatTile label="Your usual" value={usual.available ? usual.value : "–"} note={usual.available ? "typical day" : `after ${usual.needed} more confirmed ${usual.needed === 1 ? "day" : "days"}`} />}
      </div>
      <h2 className="s-h4 mt-6">Daily entries</h2>
      <div>
        {[...shown].reverse().map((d) => {
          const value = dayValue(d);
          return (
            <button key={d.date} type="button" className="s-histrow" onClick={(e) => open(d.date, e.currentTarget.querySelector(".s-numtag"))}
              aria-label={`${describe(d)}. Open this day`}>
              <span className={"s-numtag" + (isOpen(d) ? " s-dashed" : "")} aria-hidden="true">{value ?? "–"}</span>
              <span>{formatDate(d.date, fmt)}{d.date === data.today ? " · today" : ""}<small>{statusText(d)}</small></span>
              <SIcon name="right" size={17} />
            </button>
          );
        })}
      </div>
      {data.pro && <div className="mt-6"><ReportLinks /></div>}
    </main>
  );
}
