"use client";
import Link from "next/link";
import { EpisodeActions } from "@/components/episode-actions";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Orb } from "@/components/silver/art";
import { haloScale } from "@/lib/silver/art";
import { motion as choreo } from "@/lib/silver/motion";
import { Lock } from "lucide-react";
import { SafetyNote, Button, Caption, Chip, ChipGroup, Label, ProTag, SaveStatus, StrengthScale, ScoreBadge } from "@/components/ui";
import { LogSurface as Sheet } from "./log-surface";
import { QuestionField } from "@/components/question";
import { AmbiguousChoice, TimePick, entryTime, timeMissing, type EntryDay, type TimeValue } from "@/components/timepick";
import { useNow, useSave } from "@/lib/client/hooks";
import { SaveButton } from "@/components/save-button";
import { deviceZone } from "@/lib/client/api";
import { options, question } from "@/lib/registry";
import { formatClock, formatDuration } from "@/lib/time";
import type { State } from "./types";

type SheetProps = { open: boolean; onOpenChange: (o: boolean) => void; state: State; entryDay?: EntryDay; onSaved: (id?: string) => void };

function ProLocked({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-line p-4 text-ink-muted">
      <span className="inline-flex items-center gap-2"><Lock size={18} strokeWidth={1.75} aria-hidden />{label}</span>
      <Link href="/upgrade" className="inline-flex min-h-11 items-center font-semibold">See Pro<ProTag /></Link>
    </div>
  );
}

/**
 * EP-08a: nine warning signs, free for everyone. They never move or hide. D47: the fixed safety note
 * below them is always visible, the same whichever signs are chosen (or none); no sign gets its own
 * urgency sentence.
 */
export function WarningChips({ value, onChange, country }: { value: string[]; onChange: (v: string[]) => void; country: string }) {
  return (
    <div className="flex flex-col gap-3">
      <p id="ep08a" className="t-body-strong">{question("EP-08a").prompt}</p>
      <ChipGroup labelledBy="ep08a">
        {options("EP-08a").map((o) => {
          const on = value.includes(o.value);
          return (
            <Chip key={o.value} selected={on} tone={o.exclusive ? "brand" : "alert"}
              onClick={() => onChange(on ? value.filter((v) => v !== o.value) : o.exclusive ? [o.value] : [...value.filter((v) => v !== "none"), o.value])}>
              {o.label}
            </Chip>
          );
        })}
      </ChipGroup>
      <SafetyNote country={country} />
    </div>
  );
}

// Screen 16: start an episode in two taps (strength, Save).
export function LogBloatingSheet({ open, onOpenChange, state, onSaved, entryDay }: SheetProps) {
  const [strength, setStrength] = useState<number | null>(null);
  const [when, setWhen] = useState<TimeValue>(() => entryTime(deviceZone(), entryDay));
  const [warnings, setWarnings] = useState<string[]>([]);
  const [feel, setFeel] = useState<string[] | null>(null);
  const [symptoms, setSymptoms] = useState<string[] | null>(null);
  const [more, setMore] = useState(false);
  // EP-04 (D21): optional, the person's own suspicion; never a cause and never used to change comparisons.
  const [suspect, setSuspect] = useState<"choose_an_entry" | "not_sure" | "skip" | null>(null);
  const [entry, setEntry] = useState<string | null>(null);
  const save = useSave<{ episode: { id: string } }>();
  const pro = state.plan === "pro";
  const hidden = state.adaptive?.more_symptoms ?? [];
  // Entries offered for EP-04: today's meals and habit taps up to the start time (all of today's for "now").
  const startMs = when.mode === "exact" && when.local ? Date.parse(when.local) : Number.POSITIVE_INFINITY;
  const candidates = (entryDay ? [] : state.timeline ?? []).filter((t) => (t.kind === "meal" || (t.kind === "activity" && t.activity_id)) && (!t.at || Date.parse(t.at) <= startMs))
    .map((t) => ({ key: `${t.kind}-${t.id}`, id: t.id, kind: t.kind, activity_id: t.activity_id, label: `${t.text}${t.at ? `, ${formatClock(Date.parse(t.at), state.profile.time_zone, state.profile.units)}` : ""}` }));

  async function submit(offset?: number) {
    const started = when.mode === "now" || when.mode === "unknown" ? { mode: "now", zone: deviceZone() } : { ...when, ...(offset !== undefined ? { offset_min: offset } : {}) };
    const body: Record<string, unknown> = { strength, started };
    if (warnings.length) body.warning_signs = warnings;
    if (pro && feel?.length) body.feel = feel;
    if (pro && symptoms?.length) body.symptoms = symptoms;
    const chosen = candidates.find((c) => c.key === entry);
    if (pro && suspect === "not_sure") body.suspicion = { kind: "not_sure" };
    if (pro && suspect === "choose_an_entry" && chosen) body.suspicion = chosen.kind === "meal" ? { kind: "meal", meal_id: chosen.id } : { kind: "activity", activity_id: chosen.activity_id };
    const out = await save.run("POST", "/v1/episodes", body);
    if (out) {
      onSaved(out.episode.id);
      onOpenChange(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Log bloating" dirty={strength !== null || warnings.length > 0 || !!feel?.length || !!symptoms?.length || suspect !== null || (when.mode !== "now" && (when.mode === "unknown" || !!when.local))} busy={save.saving} footer={<>
      <SaveStatus quiet id="log-save-status" state={save.state} error={save.error?.code === "AMBIGUOUS_TIME" ? null : save.error} />
      {/* A lost reply: "Check save status" asks the server what happened (same save key, never a second record);
          if it saved, this carries on as a normal save. */}
      <SaveButton state={save.state} error={save.error} onSave={() => submit()} disabled={strength === null || timeMissing(when)} describedBy="log-save-status"
        onCheck={async () => { const result = await save.check(); if (result.ok) { onSaved(result.value?.episode.id); onOpenChange(false); } }}>Save</SaveButton>
    </>}>
      <div className="flex flex-col gap-3">
        <p className="t-body-strong">{question("EP-01").prompt}</p>
        <StrengthScale name="Strength, 1 to 10" value={strength} onChange={setStrength} />
        <details className="text-sm">
          <summary className="s-plainlink cursor-pointer py-2">About this rating</summary>
          <Caption>This is how it feels to you. It is a record, not a danger scale.</Caption>
        </details>
      </div>
      <div className="flex flex-col gap-3">
        <p className="t-body-strong">{question("EP-02").prompt}</p>
        <TimePick name="When did it start?" value={when} onChange={setWhen} labels={{ exact: "Earlier" }} day={entryDay} />
      </div>
      <WarningChips value={warnings} onChange={setWarnings} country={state.profile.country} />
      {pro ? (
        <>
          <QuestionField layout="wrap" id="EP-03" value={feel} onChange={(v) => setFeel(v as string[] | null)} hide={["skip"]} />
          <div className="flex flex-col gap-3">
            <QuestionField layout="wrap" id="EP-08" value={symptoms} onChange={(v) => setSymptoms(v as string[] | null)} hide={["skip"]} optionFilter={(o) => more || !hidden.includes(o.value) || (symptoms ?? []).includes(o.value)} />
            {!more && hidden.length > 0 && <Button variant="quiet" full={false} onClick={() => setMore(true)}>More</Button>}
          </div>
          <div className="flex flex-col gap-3">
            <Label>{question("EP-04").prompt} <span className="font-normal text-ink-muted">(optional)</span></Label>
            <ChipGroup label={question("EP-04").prompt}>
              {options("EP-04").map((o) => <Chip key={o.value} role="radio" selected={suspect === o.value} onClick={() => { setSuspect(suspect === o.value ? null : (o.value as "choose_an_entry" | "not_sure" | "skip")); setEntry(null); }}>{o.label}</Chip>)}
            </ChipGroup>
            {suspect === "choose_an_entry" && (candidates.length ? (
              <ChipGroup label="Which entry?">
                {candidates.map((c) => <Chip key={c.key} role="radio" selected={entry === c.key} onClick={() => setEntry(entry === c.key ? null : c.key)}>{c.label}</Chip>)}
              </ChipGroup>
            ) : <Caption>Nothing logged today before this started. Choose Not sure or Skip.</Caption>)}
            <Caption>This stays your own suspicion. It is shown with this record and is never counted as a cause.</Caption>
          </div>
        </>
      ) : (
        <ProLocked label="How it feels, other symptoms" />
      )}
      <div><Link href="/help" className="s-plainlink">When to get medical help</Link></div>
      <AmbiguousChoice error={save.error} onChoose={(o) => submit(o)} />
    </Sheet>
  );
}

// Screen 17: an open episode. The timer shows how long the record has been open; it proves nothing.
// `direct`: opened from Today's "Change strength": the scale shows at once, and the sheet closes once the server has
// stored the reading (Today then shows it, with a toast). Opened from the log chooser it stays open with the readings.
export function OngoingSheet({ open, onOpenChange, state, onSaved, onEnd, direct = false }: SheetProps & { onEnd: (earlier: boolean) => void; direct?: boolean }) {
  const now = useNow();
  const ep = state.open_episode;
  const [updating, setUpdating] = useState(direct);
  const [strength, setStrength] = useState<number | null>(null);
  const save = useSave();
  const change = useRef<HTMLButtonElement>(null);
  // "Change strength" only exists again after the scale closes, so focus moves to it after that render.
  const refocus = useRef(false);
  useEffect(() => {
    if (updating || !refocus.current) return;
    refocus.current = false;
    change.current?.focus({ preventScroll: true });
  }, [updating]);
  const finishReading = () => {
    if (direct) { onSaved(); onOpenChange(false); return; }
    refocus.current = true;
    setUpdating(false);
    setStrength(null);
    onSaved();
  };
  if (!ep) return null;
  const startedMs = Date.parse(ep.started_at);
  const zone = state.profile.time_zone, units = state.profile.units;
  // Design v3 (D43): what is open, in one line, then two choices; the new strength saves from the sheet's footer.
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Bloating ongoing" busy={save.saving} dirty={updating && strength !== null}
      description={`Open ${formatDuration(Math.max(0, now - startedMs))}`}
      footer={updating ? <>
        <SaveStatus quiet id="reading-save-status" state={save.state} error={save.error} />
        <SaveButton state={save.state} error={save.error} disabled={strength === null} describedBy="reading-save-status"
          onSave={async () => { const ok = await save.run("POST", `/v1/episodes/${ep.id}/samples`, { strength }); if (ok) finishReading(); }}
          onCheck={async () => { if ((await save.check()).ok) finishReading(); }}>Save strength</SaveButton>
      </> : undefined}>
      {/* Reference "Bloating ongoing": when it started and the current strength, then the two choices. */}
      <div className="s-between">
        <p>Started {ep.start_precision === "approximate" ? "about" : "at"} {formatClock(startedMs, zone, units)}<br />Current strength</p>
        <ScoreBadge value={ep.current_strength ?? ep.samples.at(-1)?.strength ?? null} />
      </div>
      {!updating && <>
        <button ref={change} type="button" data-press className="s-mainbtn s-black" onClick={() => setUpdating(true)}>Change strength</button>
        <button type="button" data-press className="s-mainbtn s-white" disabled={save.saving} onClick={() => onEnd(false)}>It&apos;s gone</button>
      </>}
      {updating ? (
        <div className="mt-6 flex flex-col">
          <h3 className="s-h4 !text-base">How strong is it now?</h3>
          <StrengthScale name="New strength reading" value={strength} onChange={setStrength} />
          {!direct && <button type="button" className="s-plainlink mt-4 self-start" onClick={() => { setUpdating(false); setStrength(null); }}>Back</button>}
        </div>
      ) : (
        <>
          {/* Outside the form, so "Saved" stays on screen after the form closes. */}
          <SaveStatus state={save.state} error={save.error} onCheck={async () => { if ((await save.check()).ok) finishReading(); }} />
          <div className="mt-6 flex flex-col">
            <span className="s-label !mt-0">Strength readings</span>
            <ul>
              {ep.samples.map((x, i) => (
                <li key={i} className="s-trow">
                  <span className="tabular">{formatClock(Date.parse(x.observed_at), zone, units)}</span>
                  <small className="!text-[15px] !text-ink">{x.strength}/10</small>
                </li>
              ))}
            </ul>
          </div>
          <div><button type="button" className="s-plainlink" onClick={() => onEnd(true)}>It ended earlier</button></div>
        </>
      )}
      {!updating && <EpisodeActions episodeId={ep.id} started={ep.started_at} past={false} zone={zone} units={units} samples={ep.samples} />}
      <div><Link href="/help" className="s-plainlink">When to get medical help</Link></div>
    </Sheet>
  );
}

/**
 * The reference's End episode view: the orb with the strongest reading settles from its full size to .74 while the
 * number eases from 1.24 to 1 (450ms). Unknown strength shows "–".
 */
function EndOrb({ strongest, lasted }: { strongest: number | null; lasted?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    choreo.fx(el?.querySelector(".s-orbart") ?? null, [{ transform: `scale(${haloScale(strongest ?? 0)})` }, { transform: "scale(.74)" }], 450);
    choreo.fx(el?.querySelector(".s-bigvalue") ?? null, [{ transform: "scale(1.24)" }, { transform: "scale(1)" }], 450);
  }, [strongest]);
  return (
    <div ref={box} className="s-endorb text-center">
      <Orb value={strongest} scale={.74} label={strongest == null ? "Strongest reading not recorded" : `Strongest reading ${strongest} out of 10`} />
      <p>Strongest reading · {strongest == null ? "not recorded" : `${strongest}/10`}</p>
      {lasted && <p className="mt-2">{lasted}</p>}
    </div>
  );
}

// Screen 18: close an episode honestly. "I don't know" is a real answer and no end time is made up.
export function EndSheet({ open, onOpenChange, state, onSaved, earlier }: SheetProps & { earlier: boolean }) {
  const ep = state.open_episode;
  const zone = deviceZone();
  const [when, setWhen] = useState<TimeValue>(earlier ? { mode: "exact", local: "", zone } : { mode: "now", zone });
  const [eased, setEased] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ lasted: string | null; strongest: number | null } | null>(null);
  const save = useSave<{ summary: { lasted: string | null; strongest: number | null } }>();
  if (!ep && !summary) return null;

  async function submit(offset?: number) {
    const ended = when.mode === "unknown" ? { mode: "unknown" } : when.mode === "now" ? { mode: "now", zone } : { ...when, ...(offset !== undefined ? { offset_min: offset } : {}) };
    const body: Record<string, unknown> = { ended };
    if (state.plan === "pro" && eased) body.eased = eased;
    const out = await save.run("POST", `/v1/episodes/${ep!.id}/end`, body);
    if (out) { setSummary(out.summary); onSaved(); }
  }

  if (summary) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange} title="Bloating ended">
        <EndOrb strongest={summary.strongest} lasted={summary.lasted ? `Lasted ${summary.lasted}` : "End time not known"} />
        <p className="text-center">Your Bloat Score for today is set in tomorrow&apos;s review.</p>
        <Button onClick={() => onOpenChange(false)}>Done</Button>
      </Sheet>
    );
  }
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Bloating ended" busy={save.saving} dirty={eased !== null || when.mode !== (earlier ? "exact" : "now") || (when.mode === "exact" && !!when.local)}>
      {ep && <EndOrb strongest={ep.samples.length ? Math.max(...ep.samples.map((x) => x.strength)) : null} />}
      <div className="flex flex-col gap-3">
        <p className="t-body-strong">{question("EP-06").prompt}</p>
        <TimePick name="When did it end?" value={when} onChange={setWhen} allowUnknown />
      </div>
      {state.plan === "pro" && <QuestionField layout="wrap" id="EP-09" value={eased} onChange={(v) => setEased(v as string | null)} />}
      <AmbiguousChoice error={save.error} onChoose={(o) => submit(o)} />
      <SaveStatus quiet id="end-save-status" state={save.state} error={save.error?.code === "AMBIGUOUS_TIME" ? null : save.error} />
      <SaveButton state={save.state} error={save.error} onSave={() => submit()} disabled={timeMissing(when)} describedBy="end-save-status"
        onCheck={async () => { if ((await save.check()).ok) { onSaved(); onOpenChange(false); } }}>Save</SaveButton>
    </Sheet>
  );
}

// Screen 19: asked on app open once an episode has been open 8 hours.
export function StillHappeningSheet({ open, onOpenChange, state, onSaved, onEnd }: SheetProps & { onEnd: () => void }) {
  const ep = state.open_episode;
  const save = useSave();
  const now = useNow();
  if (!ep) return null;
  const answer = async (a: "yes" | "no" | "not_sure") => {
    const ok = await save.run("POST", `/v1/episodes/${ep.id}/still-happening`, { answer: a });
    if (!ok) return;
    if (a === "no") onEnd(); else { onOpenChange(false); onSaved(); }
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Is it still happening?">
      <p>You logged bloating {formatDuration(Math.max(0, now - Date.parse(ep.started_at)))} ago and it is still open.</p>
      <div>
        <button type="button" className="s-mainbtn s-black" onClick={() => answer("yes")} disabled={save.saving}>Yes</button>
        <button type="button" className="s-mainbtn s-white" onClick={() => answer("no")} disabled={save.saving}>No, it ended</button>
        <button type="button" className="s-mainbtn s-white" onClick={() => answer("not_sure")} disabled={save.saving}>Not sure</button>
      </div>
      <p className="s-sm">Not sure keeps the record open. Bloat Buddy never fills in an end time for you.</p>
      <SaveStatus state={save.state === "saved" ? "idle" : save.state} error={save.error} />
    </Sheet>
  );
}
