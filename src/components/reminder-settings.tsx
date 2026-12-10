"use client";
import { useState } from "react";
import { Caption, Card, ErrorState, Label, Loading, SaveStatus, inputClass } from "@/components/ui";
import { useLoad, useSave } from "@/lib/client/hooks";
import { savedToast } from "@/lib/client/feedback";
import { delayLabel, isClock, REMINDER_LABELS, type Reminder, type ReminderKind } from "@/lib/domain/reminders";

type ClockKind = Exclude<ReminderKind, "relief_followup">;
// Starting times offered when a reminder is switched on; the person can change them.
const SUGGESTED: Record<ClockKind, string> = { meals: "13:00", evening: "20:30", morning_review: "09:00", period: "21:00", medicine: "09:00" };
type Loaded = { reminders: Reminder[]; medicines: Array<{ id: string; name: string }>; periods_available: boolean; relief_delays: number[] };
type Row = { key: string; kind: ReminderKind; medicine_id: string | null; label: string };

// Settings for the optional in-app reminders (v4.6; D53). Each is off until switched on, and Free.
// Switching one off removes it. A medicine reminder only points back to that medicine's record:
// it never holds a schedule or a dose.
export function ReminderSettings() {
  const load = useLoad<Loaded>("/v1/reminders");
  const save = useSave();
  // Unsaved time edits, and the new on or off choice shown at once (it goes back if the save fails).
  // Both belong to the loaded list they were made on, so a fresh load starts clean.
  const [draft, setDraft] = useState<{ base: unknown; times: Record<string, string>; on: Record<string, boolean | undefined> }>({ base: null, times: {}, on: {} });
  const current = draft.base === load.data ? draft : { base: load.data, times: {}, on: {} };
  const update = (change: (d: typeof current) => typeof current) => setDraft(change(current));
  if (load.error) return <ErrorState error={load.error} onRetry={load.reload} />;
  if (!load.data) return <Loading />;
  const data = load.data;
  const stored = (row: Row) => data.reminders.find((r) => r.kind === row.kind && (r.medicine_id ?? null) === row.medicine_id);
  const put = async (row: Row, change: Record<string, unknown>, text: string) => {
    const body = { kind: row.kind, ...(row.medicine_id ? { medicine_id: row.medicine_id } : {}), ...change };
    if ((await save.run("PUT", "/v1/reminders", body)) !== null) { savedToast(text); save.reset(); load.reload(); }
    else update((d) => ({ ...d, on: { ...d.on, [row.key]: undefined } }));
  };
  const rows: Row[] = [
    { key: "meals", kind: "meals", medicine_id: null, label: REMINDER_LABELS.meals.setting },
    { key: "evening", kind: "evening", medicine_id: null, label: REMINDER_LABELS.evening.setting },
    { key: "morning_review", kind: "morning_review", medicine_id: null, label: REMINDER_LABELS.morning_review.setting },
    ...(data.periods_available ? [{ key: "period", kind: "period" as const, medicine_id: null, label: REMINDER_LABELS.period.setting }] : []),
    ...data.medicines.map((m) => ({ key: `medicine-${m.id}`, kind: "medicine" as const, medicine_id: m.id, label: `${REMINDER_LABELS.medicine.setting}: ${m.name}` })),
  ];
  const relief: Row = { key: "relief_followup", kind: "relief_followup", medicine_id: null, label: REMINDER_LABELS.relief_followup.setting };
  const reliefStored = stored(relief);
  const reliefOn = current.on[relief.key] ?? !!reliefStored?.enabled;
  const delay = Number(current.times[relief.key] ?? reliefStored?.delay_minutes ?? 60);
  return (
    <section className="flex flex-col gap-2" aria-labelledby="reminders">
      <Label id="reminders">Reminders</Label>
      <Card className="flex flex-col gap-3">
        <Caption>Shown on Today after the time you choose, only if that thing is not done yet. Times follow your time zone. No messages are sent.</Caption>
        {rows.map((row) => {
          const saved = stored(row);
          const time = current.times[row.key] ?? saved?.local_time ?? SUGGESTED[row.kind as ClockKind];
          return (
            <div key={row.key} className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex min-h-11 items-center gap-3">
                <input type="checkbox" className="h-6 w-6 shrink-0 accent-(--brand)" checked={current.on[row.key] ?? !!saved?.enabled} disabled={save.saving}
                  onChange={(event) => { const v = event.target.checked; update((d) => ({ ...d, on: { ...d.on, [row.key]: v } })); void put(row, { local_time: v ? time : null }, v ? "Reminder on." : "Reminder off."); }} />
                <span>{row.label}</span>
              </label>
              <input type="time" aria-label={`${row.label} time`} className={`${inputClass} w-auto`} value={time} disabled={save.saving}
                onChange={(event) => { const v = event.target.value; update((d) => ({ ...d, times: { ...d.times, [row.key]: v } })); }}
                onBlur={(event) => { const v = event.target.value; if (saved?.enabled && isClock(v) && v !== saved.local_time) void put(row, { local_time: v }, "Reminder time saved."); }} />
            </div>
          );
        })}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" className="h-6 w-6 shrink-0 accent-(--brand)" checked={reliefOn} disabled={save.saving}
              onChange={(event) => { const v = event.target.checked; update((d) => ({ ...d, on: { ...d.on, [relief.key]: v } })); void put(relief, v ? { delay_minutes: delay } : { local_time: null }, v ? "Reminder on." : "Reminder off."); }} />
            <span>{relief.label}</span>
          </label>
          <select aria-label="Wait before asking" className={`${inputClass} w-auto`} value={delay} disabled={save.saving}
            onChange={(event) => { const v = event.target.value; update((d) => ({ ...d, times: { ...d.times, [relief.key]: v } })); if (reliefStored?.enabled) void put(relief, { delay_minutes: Number(v) }, "Reminder saved."); }}>
            {data.relief_delays.map((m) => <option key={m} value={m}>{delayLabel(m)}</option>)}
          </select>
        </div>
        <Caption>The follow-up asks once after something you tried for bloating, if you have not noted how it went.</Caption>
        <SaveStatus state={save.state === "saved" ? "idle" : save.state} error={save.error} onCheck={async () => { if ((await save.check()).ok) load.reload(); }} />
      </Card>
    </section>
  );
}
