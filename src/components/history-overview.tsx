"use client";
import type { ReactNode } from "react";
import { Segmented } from "./ui";
import { DayChart, MonthCalendar } from "./charts";
import type { DayRow } from "@/app/(app)/history/history";
import { useSessionChoice } from "@/lib/client/session-choice";

// History's one picture (approved 29 Nov 2026, laid out as design v3, D43): the daily chart, the month calendar or
// the list of days, chosen with one switch in one card. All three show the same days from the server. The
// choice is kept for this tab, so Back from a day comes back to the same view.
export function HistoryOverview({ days, today, dateFormat, context, list, charts = true, onSelect }: {
  days: DayRow[]; today: string; dateFormat: "MM/DD" | "DD/MM"; context: Array<{ from: string; to: string; kind: string }>; list: ReactNode; charts?: boolean; onSelect?: (d: DayRow | null) => void;
}) {
  const [chosen, setView] = useSessionChoice("bb-history-view", "chart", ["chart", "calendar", "list"] as const);
  // "Hide charts" leaves the numbers: the list of days stays.
  const view = charts ? chosen : "list";
  return (
    <section className="journal-focus-area" aria-label="Diary views">
      {charts && (
        <div className="flex flex-col gap-2 border-b border-line pb-3">
          <h2 className="t-title">{view === "chart" ? "Bloat Score over time" : view === "calendar" ? "Month at a glance" : "Diary entries"}</h2>
          <Segmented label="Show your days as" value={view} onChange={setView} options={[{ value: "chart", label: "Chart" }, { value: "calendar", label: "Calendar" }, { value: "list", label: "List" }]} />
        </div>
      )}
      {view === "chart" ? <DayChart bare days={[...days].reverse()} dateFormat={dateFormat} context={context} onSelect={onSelect} />
        : view === "calendar" ? <MonthCalendar bare days={days} today={today} dateFormat={dateFormat} context={context} />
        : list}
    </section>
  );
}
