// Optional in-app reminders (v4.6; D53, owner's brief of 10 Dec 2026). Free, off until the person
// turns one on, shown only inside the app. No push messages, no emails, no streaks, no count of
// missed days, no medicine schedules and no doses: a medicine reminder only asks the person to keep
// the record of a medicine they added themselves up to date.
export const REMINDER_KINDS = ["meals", "evening", "morning_review", "period", "medicine", "relief_followup"] as const;
export type ReminderKind = typeof REMINDER_KINDS[number];
/** Kinds shown at a local clock time; the relief follow-up uses a delay after a recorded action. */
export const CLOCK_KINDS = ["meals", "evening", "morning_review", "period", "medicine"] as const;
export const RELIEF_DELAYS = [30, 60, 90, 120] as const;
export const RELIEF_LOOKBACK_HOURS = 24;

export type Reminder = {
  id?: string; kind: ReminderKind; local_time: string | null; delay_minutes: number | null;
  medicine_id: string | null; enabled: boolean; revision?: number;
};

export const REMINDER_LABELS: Record<ReminderKind, { setting: string; prompt: string }> = {
  meals: { setting: "Meals", prompt: "No meals logged yet today." },
  evening: { setting: "Evening check", prompt: "How was your bloating today?" },
  morning_review: { setting: "Review yesterday", prompt: "Yesterday is waiting for a quick review." },
  period: { setting: "Period records", prompt: "If your period started or ended today, you can record it." },
  medicine: { setting: "Medicine record", prompt: "Your record for [medicine] is here if anything changed." },
  relief_followup: { setting: "After something you tried for bloating", prompt: "How is your bloating now, after [action]?" },
};

/** "30 minutes", "1 hour", "1 hour 30 minutes", "2 hours". */
export function delayLabel(minutes: number) {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  const hours = h ? `${h} hour${h === 1 ? "" : "s"}` : "";
  const mins = m ? `${m} minutes` : "";
  return [hours, mins].filter(Boolean).join(" ");
}

export const isClock = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export type DueReminder =
  | { kind: "meals" | "evening" | "morning_review" | "period" }
  | { kind: "medicine"; medicine_id: string; medicine_name: string }
  | { kind: "relief_followup"; action_id: string; episode_id: string; action: string; date: string };

export type PendingAction = { id: string; episode_id: string; label: string; tried_at: string; date: string };

/**
 * Reminders due now. A clock reminder is due after its local time while its task is still open; a
 * relief follow-up is due once its delay has passed after a recorded action that has no follow-up
 * yet, for up to 24 hours. Reminders the person has switched off are never due.
 */
export function dueReminders(
  reminders: readonly Reminder[],
  now: { hour: number; minute: number; ms: number },
  open: { meals: boolean; evening: boolean; morning_review: boolean; period: boolean },
  medicines: ReadonlyArray<{ id: string; name: string }>,
  pending: readonly PendingAction[],
): DueReminder[] {
  const clock = now.hour * 60 + now.minute;
  const passed = (r: Reminder) => {
    if (!r.local_time || !isClock(r.local_time.slice(0, 5))) return false;
    const [h, m] = r.local_time.slice(0, 5).split(":").map(Number) as [number, number];
    return clock >= h * 60 + m;
  };
  const out: DueReminder[] = [];
  for (const kind of ["meals", "evening", "morning_review", "period"] as const) {
    const r = reminders.find((x) => x.kind === kind);
    if (r?.enabled && passed(r) && open[kind]) out.push({ kind });
  }
  for (const r of reminders) {
    if (r.kind !== "medicine" || !r.enabled || !passed(r)) continue;
    const med = medicines.find((m) => m.id === r.medicine_id);
    if (med) out.push({ kind: "medicine", medicine_id: med.id, medicine_name: med.name });
  }
  const relief = reminders.find((x) => x.kind === "relief_followup");
  if (relief?.enabled && relief.delay_minutes) {
    for (const a of pending) {
      const at = Date.parse(a.tried_at);
      if (now.ms >= at + relief.delay_minutes * 60_000 && now.ms - at <= RELIEF_LOOKBACK_HOURS * 3600_000) {
        out.push({ kind: "relief_followup", action_id: a.id, episode_id: a.episode_id, action: a.label, date: a.date });
      }
    }
  }
  return out;
}

export function dueText(d: DueReminder): string {
  const base = REMINDER_LABELS[d.kind].prompt;
  if (d.kind === "medicine") return base.replace("[medicine]", d.medicine_name);
  if (d.kind === "relief_followup") return base.replace("[action]", d.action.toLowerCase());
  return base;
}
