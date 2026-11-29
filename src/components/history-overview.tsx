"use client";
import { useState } from "react";
import { Segmented } from "./ui";
import { DayChart, MonthCalendar } from "./charts";
import type { DayRow } from "@/app/(app)/history/history";

// History's one picture (proposal, 29 Nov 2026): the daily chart or the month calendar, chosen with one
// switch, instead of both stacked one under the other. Both show the same days from the server.
export function HistoryOverview({ days, today, dateFormat, context }: { days: DayRow[]; today: string; dateFormat: "MM/DD" | "DD/MM"; context: Array<{ from: string; to: string; kind: string }> }) {
  const [view, setView] = useState<"chart" | "calendar">("chart");
  return (
    <div className="flex flex-col gap-3">
      <Segmented label="Show your days as" value={view} onChange={setView} options={[{ value: "chart", label: "Chart" }, { value: "calendar", label: "Calendar" }]} />
      {view === "chart" ? <DayChart days={[...days].reverse()} dateFormat={dateFormat} context={context} /> : <MonthCalendar days={days} today={today} dateFormat={dateFormat} context={context} />}
    </div>
  );
}
