"use client";
import { useState } from "react";
import { Caption, Card, ErrorState, Label, Loading, SaveStatus, inputClass } from "@/components/ui";
import { useLoad, useSave } from "@/lib/client/hooks";
import { savedToast } from "@/lib/client/feedback";
import { isClock, REMINDER_KINDS, REMINDER_LABELS, type Reminder, type ReminderKind } from "@/lib/domain/reminders";

// Starting times offered when a reminder is switched on; the person can change them.
const SUGGESTED: Record<ReminderKind, string> = { meals: "13:00", evening: "20:30", morning_review: "09:00" };

// Settings for the optional in-app reminders (v4.6). Each is off until switched on.
export function ReminderSettings() {
  const load = useLoad<{ reminders: Reminder[] }>("/v1/reminders");
  const save = useSave();
  // Unsaved time edits, and the new on or off choice shown at once (it goes back if the save fails).
  // Both belong to the loaded list they were made on, so a fresh load starts clean.
  const [draft, setDraft] = useState<{ base: unknown; times: Partial<Record<ReminderKind, string>>; on: Partial<Record<ReminderKind, boolean>> }>({ base: null, times: {}, on: {} });
  const current = draft.base === load.data ? draft : { base: load.data, times: {}, on: {} };
  const update = (change: (d: typeof current) => typeof current) => setDraft(change(current));
  if (load.error) return <ErrorState error={load.error} onRetry={load.reload} />;
  if (!load.data) return <Loading />;
  const on = (kind: ReminderKind) => load.data!.reminders.some((r) => r.kind === kind && r.enabled);
  const put = async (kind: ReminderKind, local_time: string | null, text: string) => {
    if ((await save.run("PUT", "/v1/reminders", { kind, local_time })) !== null) { savedToast(text); save.reset(); load.reload(); }
    else update((d) => ({ ...d, on: { ...d.on, [kind]: undefined } }));
  };
  return (
    <section className="flex flex-col gap-2" aria-labelledby="reminders">
      <Label id="reminders">Reminders</Label>
      <Card className="flex flex-col gap-3">
        <Caption>Shown on Today after the time you choose, only if that thing is not done yet. Times follow your time zone. No messages are sent.</Caption>
        {REMINDER_KINDS.map((kind) => {
          const time = current.times[kind] ?? load.data!.reminders.find((r) => r.kind === kind)?.local_time ?? SUGGESTED[kind];
          return (
            <div key={kind} className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex min-h-11 items-center gap-3">
                <input type="checkbox" className="h-6 w-6 shrink-0 accent-(--brand)" checked={current.on[kind] ?? on(kind)} disabled={save.saving}
                  onChange={(event) => { update((d) => ({ ...d, on: { ...d.on, [kind]: event.target.checked } })); void put(kind, event.target.checked ? time : null, event.target.checked ? "Reminder on." : "Reminder off."); }} />
                <span>{REMINDER_LABELS[kind].setting}</span>
              </label>
              <input type="time" aria-label={`${REMINDER_LABELS[kind].setting} time`} className={`${inputClass} w-auto`} value={time} disabled={save.saving}
                onChange={(event) => update((d) => ({ ...d, times: { ...d.times, [kind]: event.target.value } }))}
                onBlur={(event) => { const v = event.target.value; if (on(kind) && isClock(v) && v !== load.data!.reminders.find((r) => r.kind === kind)?.local_time) void put(kind, v, "Reminder time saved."); }} />
            </div>
          );
        })}
        <SaveStatus state={save.state === "saved" ? "idle" : save.state} error={save.error} onCheck={async () => { if ((await save.check()).ok) load.reload(); }} />
      </Card>
    </section>
  );
}
