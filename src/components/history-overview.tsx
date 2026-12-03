"use client";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { Loading, Segmented } from "./ui";
import type { DayRow } from "@/app/(app)/history/history";
import { useSessionChoice } from "@/lib/client/session-choice";

const DayChart = dynamic(() => import("./charts").then((module) => module.DayChart), { loading: () => <Loading /> });
const MonthCalendar = dynamic(() => import("./charts").then((module) => module.MonthCalendar), { loading: () => <Loading /> });

export function HistoryOverview({ diary, days, today, dateFormat, context, list, charts = true }: {
  diary: ReactNode; days: DayRow[]; today: string; dateFormat: "MM/DD" | "DD/MM";
  context: Array<{ from: string; to: string; kind: string }>; list: ReactNode; charts?: boolean;
}) {
  const [chosen, setView] = useSessionChoice("bb-history-workspace", "diary", ["diary", "chart", "calendar", "list"] as const);
  const view = charts || chosen === "list" ? chosen : "diary";
  const options = charts
    ? [{ value: "diary", label: "Diary" }, { value: "chart", label: "Chart" }, { value: "calendar", label: "Calendar" }, { value: "list", label: "List" }] as const
    : [{ value: "diary", label: "Diary" }, { value: "list", label: "List" }] as const;
  return <section className="workspace-canvas" aria-label="Diary views">
    <div className="workspace-history-views"><Segmented label="Show your days as" value={view} onChange={setView} options={[...options]} /></div>
    {view === "diary" ? diary : view === "chart" ? <DayChart bare days={[...days].reverse()} dateFormat={dateFormat} context={context} />
      : view === "calendar" ? <MonthCalendar bare days={days} today={today} dateFormat={dateFormat} context={context} /> : list}
  </section>;
}
