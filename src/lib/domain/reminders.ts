// Optional in-app reminders (v4.6, owner's brief of 9 Dec 2026). The person picks a local clock
// time for each; after that time, Today shows the reminder only while the thing it is about is
// still not done that day. No push messages, no emails, no streaks and no count of missed days.
export const REMINDER_KINDS = ["meals", "evening", "morning_review"] as const;
export type ReminderKind = typeof REMINDER_KINDS[number];
export type Reminder = { kind: ReminderKind; local_time: string; enabled: boolean };

export const REMINDER_LABELS: Record<ReminderKind, { setting: string; prompt: string }> = {
  meals: { setting: "Meals", prompt: "No meals logged yet today." },
  evening: { setting: "Evening check", prompt: "How was your bloating today?" },
  morning_review: { setting: "Review yesterday", prompt: "Yesterday is waiting for a quick review." },
};

export const isClock = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

/** Reminders whose time has passed today (in the person's own time zone) and whose task is still open. */
export function dueReminders(reminders: readonly Reminder[], now: { hour: number; minute: number }, open: Record<ReminderKind, boolean>): ReminderKind[] {
  const clock = now.hour * 60 + now.minute;
  return REMINDER_KINDS.filter((kind) => {
    const r = reminders.find((x) => x.kind === kind);
    if (!r || !r.enabled || !isClock(r.local_time.slice(0, 5))) return false;
    const [h, m] = r.local_time.slice(0, 5).split(":").map(Number) as [number, number];
    return clock >= h * 60 + m && open[kind];
  });
}
