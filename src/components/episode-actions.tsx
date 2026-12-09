"use client";

import { SaveButton } from "@/components/save-button";
import Link from "next/link";
import { useRef, useState } from "react";
import { ACTIONS, FEELINGS, MEDICINE_ACTION_NOTE, RECORD_ONLY_ACTIONS, type EpisodeAction, type ActionFollowup, type actionSummary } from "@/lib/domain/action-outcomes";
import { useLoad, useSave } from "@/lib/client/hooks";
import { formatClock, localParts } from "@/lib/time";
import { Button, Caption, ErrorState, Field, Loading, SaveStatus, inputClass } from "@/components/ui";
import { AmbiguousChoice, TimePick, timeMissing, type TimeValue } from "@/components/timepick";
import { ComparisonValues, Evidence } from "@/components/evidence";

type Rows = { actions: EpisodeAction[]; followups: ActionFollowup[] };
type History = Rows & { earlier: Array<{ id: string; started_at: string }>; matched_feelings: boolean; summary: ReturnType<typeof actionSummary> };
type Edit =
  | { type: "action"; record?: EpisodeAction }
  | { type: "followup"; actionId: string; record?: ActionFollowup };

function initialTime(iso: string, zone: string): TimeValue {
  const { y, m, d, h, mi } = localParts(Date.parse(iso), zone);
  const two = (number: number) => String(number).padStart(2, "0");
  return { mode: "approximate", local: `${y}-${two(m)}-${two(d)}T${two(h)}:${two(mi)}`, zone };
}

export function EpisodeActions({ episodeId, started, past, zone, units, samples }: {
  episodeId: string; started: string; past: boolean; zone: string; units: "us" | "metric"; samples: Array<{ observed_at: string; strength: number }>;
}) {
  const path = `/v1/episodes/${episodeId}/actions`;
  const [shown, setShown] = useState(false);
  const [history, setHistory] = useState(false);
  const [edit, setEdit] = useState<Edit | null>(null);
  const [remove, setRemove] = useState<{ type: Edit["type"]; id: string; revision: number } | null>(null);
  const deleteSave = useSave();
  const load = useLoad<Rows>(shown ? path : null);
  const earlier = useLoad<History>(history ? path + "?history=1" : null);
  const clock = (iso: string) => formatClock(Date.parse(iso), zone, units);
  const done = () => { setEdit(null); setRemove(null); load.reload(); };

  return <section aria-label="What I tried" className="journal-section flex flex-col gap-2">
    <h3 className="t-section">What I tried</h3>
    {!shown && <Button variant="quiet" onClick={() => { setShown(true); setEdit({ type: "action" }); }}>Log what I tried</Button>}
    {!shown && <Button variant="quiet" onClick={() => setShown(true)}>View actions and follow-ups</Button>}
    {shown && <>
      <Button variant="quiet" onClick={() => { setShown(false); setEdit(null); setRemove(null); }}>Hide actions and follow-ups</Button>
      {load.error && <ErrorState error={load.error} onRetry={load.reload} />}
      {load.loading && !load.data && <Loading />}
      {load.data && <>
        {!edit && <Button variant="secondary" onClick={() => setEdit({ type: "action" })}>Log what I tried</Button>}
        {edit && <ActionEditor key={edit.record?.id ?? (edit.type === "action" ? "new-action" : edit.actionId)} edit={edit} path={path} zone={zone} past={past} started={started} done={done} cancel={() => setEdit(null)} />}
        {load.data.actions.length > 0 && <ol aria-label="Episode timeline with actions" className="flex flex-col gap-2">
          {[
            ...samples.map((row, index) => ({ time: row.observed_at, key: `reading-${index}`, text: <>Bloating rating {row.strength}/10</> })),
            ...load.data.actions.map((row) => ({ time: row.tried_at, key: row.id, text: <>
              <strong>{ACTIONS[row.kind]}</strong>{row.duration_minutes ? ` · ${row.duration_minutes} min` : ""}{row.note && <p className="whitespace-pre-wrap break-words">{row.note}</p>}
              {!RECORD_ONLY_ACTIONS.has(row.kind) && !load.data!.followups.some((reply) => reply.action_id === row.id) && <Caption>Follow-up pending</Caption>}
              <div className="flex flex-wrap gap-1">
                {!RECORD_ONLY_ACTIONS.has(row.kind) && <Button variant="quiet" full={false} onClick={() => setEdit({ type: "followup", actionId: row.id })}>Add a follow-up</Button>}
                <Button variant="quiet" full={false} onClick={() => setEdit({ type: "action", record: row })}>Edit action</Button>
                <Button variant="quiet" full={false} onClick={() => setRemove({ type: "action", id: row.id, revision: row.revision })}>Delete action</Button>
              </div>
            </>, precision: row.precision })),
            ...load.data.followups.map((row) => ({ time: row.checked_at, key: row.id, text: <>
              <strong>{FEELINGS[row.feeling]}</strong> · {ACTIONS[load.data!.actions.find((item) => item.id === row.action_id)?.kind ?? "other"]}{row.rating !== null ? ` · ${row.rating}/10` : ""}
              <div className="flex flex-wrap gap-1">
                <Button variant="quiet" full={false} onClick={() => setEdit({ type: "followup", actionId: row.action_id, record: row })}>Edit follow-up</Button>
                <Button variant="quiet" full={false} onClick={() => setRemove({ type: "followup", id: row.id, revision: row.revision })}>Delete follow-up</Button>
              </div>
            </>, precision: row.precision })),
          ].sort((a, b) => a.time.localeCompare(b.time)).map((row) => <li key={row.key} className="border-b border-line py-2 last:border-0">
            <Caption>{"precision" in row && row.precision === "approximate" ? "About " : ""}{clock(row.time)}</Caption>{row.text}
          </li>)}
        </ol>}
        {remove && <div className="rounded-lg border border-line p-3" role="group" aria-label="Confirm deletion">
          <p>{remove.type === "action" ? "Delete this action and its follow-ups?" : "Delete this follow-up?"}</p>
          <SaveStatus state={deleteSave.state} error={deleteSave.error} onCheck={async () => { if ((await deleteSave.check()).ok) done(); }} />
          <Button variant="danger" disabled={deleteSave.saving} onClick={async () => {
            if (await deleteSave.run("DELETE", path, { type: remove.type, id: remove.id }, { ifMatch: remove.revision })) done();
          }}>Confirm deletion</Button>
          <Button variant="quiet" onClick={() => setRemove(null)}>Cancel</Button>
        </div>}
      </>}
    </>}
    <Button variant="quiet" onClick={() => setHistory(!history)}>{history ? "Hide previous actions" : "What I tried before"}</Button>
    {history && <>
      {earlier.loading && <Loading />}
      {earlier.error && <ErrorState error={earlier.error} onRetry={earlier.reload} />}
      {!earlier.loading && !earlier.error && earlier.data && <>
        <Caption>{earlier.data.matched_feelings ? "Earlier episodes with a similar recorded feeling." : "Earlier episodes from your diary."}</Caption>
        {earlier.data.summary.filter((row) => row.answered >= 3).map((row) => <div key={row.kind} className="journal-focus-area">
          <p className="t-body-strong">{ACTIONS[row.kind]} · Better in {row.better} of {row.answered} clear follow-ups</p>
          <ComparisonValues label={`${ACTIONS[row.kind]} follow-up counts`} scale={row.answered + row.uncertain} rows={([
            [FEELINGS.better, row.better], [FEELINGS.same, row.same], [FEELINGS.worse, row.worse], [FEELINGS.not_sure, row.uncertain],
          ] as const).map(([label, value]) => ({ label, value, display: String(value) }))} />
          <Caption>{row.missing} pending · {row.overlap} with overlapping actions</Caption>
          <Evidence><Caption>{row.records} actions · {row.followupCount} check-ins. Counts use the latest follow-up per action. Pending and uncertain outcomes are left out of the clear-outcome total.</Caption></Evidence>
        </div>)}
        {!!earlier.data.actions.length && !earlier.data.summary.some((row) => row.answered >= 3) && <Caption>At least three clear follow-ups for the same action are needed for a summary.</Caption>}
        {!earlier.data.actions.length && <Caption>No actions recorded in those episodes.</Caption>}
        {earlier.data.earlier.map((episode) => {
          const items = earlier.data!.actions.filter((row) => row.episode_id === episode.id);
          if (!items.length) return null;
          return <div key={episode.id} className="rounded-lg bg-subtle p-3">
            <Link href={`/day/${localDay(episode.started_at, zone)}`} className="font-semibold underline">{localDay(episode.started_at, zone)}</Link>
            <ul>{items.map((row) => <li key={row.id}>{ACTIONS[row.kind]} · {earlier.data!.followups.filter((reply) => reply.action_id === row.id).map((reply) => FEELINGS[reply.feeling]).join(", ") || "No follow-up"}</li>)}</ul>
          </div>;
        })}
        {!!earlier.data.actions.length && <Caption>The summary uses the latest follow-up for each action. Several things can change during an episode.</Caption>}
      </>}
    </>}
  </section>;
}

function localDay(iso: string, zone: string) {
  const { y, m, d } = localParts(Date.parse(iso), zone);
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function ActionEditor({ edit, path, zone, past, started, done, cancel }: {
  edit: Edit; path: string; zone: string; past: boolean; started: string; done: () => void; cancel: () => void;
}) {
  const existing = edit.record;
  const [kind, setKind] = useState(edit.type === "action" ? edit.record?.kind ?? "" : "");
  const [note, setNote] = useState(edit.type === "action" ? edit.record?.note ?? "" : "");
  const [duration, setDuration] = useState(edit.type === "action" ? String(edit.record?.duration_minutes ?? "") : "");
  const [feeling, setFeeling] = useState(edit.type === "followup" ? edit.record?.feeling ?? "" : "");
  const [rating, setRating] = useState(edit.type === "followup" ? String(edit.record?.rating ?? "") : "");
  const [time, setTime] = useState<TimeValue>(() => !existing && past && edit.type === "action" ? initialTime(started, zone) : { mode: "now", zone });
  const [keepTime, setKeepTime] = useState(!!existing);
  const save = useSave();
  const form = useRef<HTMLFormElement>(null);
  async function submit(offset?: number) {
    const at = time.mode === "exact" || time.mode === "approximate" ? { ...time, ...(offset === undefined ? {} : { offset_min: offset }) } : time;
    const values = edit.type === "action" ? { kind, note, duration_minutes: duration ? Number(duration) : null }
      : { action_id: edit.actionId, feeling, rating: rating ? Number(rating) : null };
    if (await save.run(existing ? "PATCH" : "POST", path,
      { type: edit.type, ...(existing ? { id: existing.id } : {}), ...(!keepTime ? { at } : {}), ...values },
      { ifMatch: existing?.revision })) done();
  }

  // The Save button sends the save (Enter in a field presses it too); the browser's own check of required fields runs first.
  return <form ref={form} aria-label={edit.type === "action" ? "Action details" : "Follow-up details"} onSubmit={(event) => event.preventDefault()} className="flex flex-col gap-2 rounded-lg border border-line p-3">
    {edit.type === "action" ? <>
      <Field label="What did you try?"><select className={inputClass} value={kind} onChange={(event) => setKind(event.target.value as keyof typeof ACTIONS)} required>
        <option value="">Choose an action</option>{Object.entries(ACTIONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></Field>
      {kind === "medicine" && <Caption>{MEDICINE_ACTION_NOTE}</Caption>}
      <Field label="Duration in minutes (optional)"><input className={inputClass} type="number" min={1} max={1440} value={duration} onChange={(event) => setDuration(event.target.value)} /></Field>
      <Field label="Notes (optional)"><textarea className={inputClass} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} /></Field>
    </> : <>
      <Field label="How did you feel afterward?"><select className={inputClass} value={feeling} onChange={(event) => setFeeling(event.target.value as keyof typeof FEELINGS)} required>
        <option value="">Choose how you felt</option>{Object.entries(FEELINGS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></Field>
      <Field label="Bloating rating (optional, 0–10)"><input className={inputClass} type="number" min={0} max={10} value={rating} onChange={(event) => setRating(event.target.value)} /></Field>
    </>}
    {keepTime && existing ? <Button type="button" variant="quiet" onClick={() => {
      const next = initialTime("tried_at" in existing ? existing.tried_at : existing.checked_at, existing.zone);
      if (next.mode === "approximate") setTime({ ...next, mode: existing.precision });
      setKeepTime(false);
    }}>Change recorded time</Button> : <TimePick value={time} onChange={setTime} zone={time.mode === "unknown" ? zone : time.zone} name={edit.type === "action" ? "When did you try it?" : "When did you check in?"} />}
    <AmbiguousChoice error={save.error} onChoose={(offset) => submit(offset)} />
    <SaveStatus quiet id="episode-edit-save-status" state={save.state} error={save.error?.code === "AMBIGUOUS_TIME" ? null : save.error} />
    <SaveButton state={save.state} error={save.error} disabled={!keepTime && timeMissing(time)} describedBy="episode-edit-save-status"
      onSave={() => (form.current?.reportValidity() ?? true) ? submit() : undefined}
      onCheck={async () => { if ((await save.check()).ok) done(); }}>{edit.type === "action" ? "Save action" : "Save follow-up"}</SaveButton>
    <Button type="button" variant="quiet" onClick={cancel}>Cancel</Button>
  </form>;
}
