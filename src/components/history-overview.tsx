"use client";
import { Segmented } from "./ui";
import { DayChart, MonthCalendar } from "./charts";
import type { DayRow } from "@/app/(app)/history/history";
import { useSessionChoice } from "@/lib/client/session-choice";

// History's one picture (approved 29 Nov 2026): the daily chart or the month calendar, chosen with one
// switch, instead of both stacked one under the other. Both show the same days from the server. The choice
// is kept for this tab, so Back from a day comes back to the same view.
export function HistoryOverview({ days, today, dateFormat, context }: { days: DayRow[]; today: string; dateFormat: "MM/DD" | "DD/MM"; context: Array<{ from: string; to: string; kind: string }> }) {
  const [view, setView] = useSessionChoice("bb-history-view", "chart", ["chart", "calendar"] as const);
  return (
    <div className="flex flex-col gap-3">
      <Segmented label="Show your days as" value={view} onChange={setView} options={[{ value: "chart", label: "Chart" }, { value: "calendar", label: "Calendar" }]} />
      {view === "chart" ? <DayChart days={[...days].reverse()} dateFormat={dateFormat} context={context} /> : <MonthCalendar days={days} today={today} dateFormat={dateFormat} context={context} />}
    </div>
  );
}
