"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui";
import { useDiaryLog } from "@/lib/client/diary-log";
import { dueText, type DueReminder } from "@/lib/domain/reminders";

const linkClass = "inline-flex min-h-11 items-center font-semibold text-brand-text";
const keyOf = (d: DueReminder) => d.kind === "medicine" ? `medicine-${d.medicine_id}` : d.kind === "relief_followup" ? `relief-${d.action_id}` : d.kind;

// Optional reminders the person set in You (v4.6; D53). Shown only after their chosen time and only
// while the task is still open; "Hide for today" is remembered on this device for the day. No streaks.
export function RemindersCard({ due, date, reviewDate }: { due: DueReminder[]; date: string; reviewDate: string | null }) {
  const openLog = useDiaryLog();
  const key = `bb-reminders-hidden-${date}`;
  // Today renders only in the browser (its data loads there), so the device setting is read at once.
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem(key) === "1"; } catch { return false; } });
  if (!due.length || hidden) return null;
  return (
    <section aria-labelledby="reminders-title" className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-line bg-surface p-4">
      <h2 id="reminders-title" className="t-body-strong">Your reminders</h2>
      <ul className="flex flex-col gap-2">
        {due.map((d) => (
          <li key={keyOf(d)} className="flex flex-wrap items-center justify-between gap-2">
            <span>{dueText(d)}</span>
            {d.kind === "meals" && <Button full={false} variant="secondary" onClick={() => openLog("meal")}>Add meal</Button>}
            {d.kind === "evening" && <Button full={false} variant="secondary" onClick={() => openLog("log")}>Log bloating</Button>}
            {d.kind === "morning_review" && reviewDate && <Link href={`/review/${reviewDate}`} className={linkClass}>Review yesterday</Link>}
            {d.kind === "period" && <Link href="/periods" className={linkClass}>Period records</Link>}
            {d.kind === "medicine" && <Link href="/me/health" className={linkClass}>Medicines</Link>}
            {d.kind === "relief_followup" && <Link href={`/day/${d.date}#entry-${d.episode_id}`} className={linkClass}>Note how it went</Link>}
          </li>
        ))}
      </ul>
      <Button full={false} variant="quiet" onClick={() => { try { localStorage.setItem(key, "1"); } catch { /* nothing to remember */ } setHidden(true); }}>Hide for today</Button>
    </section>
  );
}
