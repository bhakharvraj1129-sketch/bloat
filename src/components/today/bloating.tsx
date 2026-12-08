"use client";
import Link from "next/link";
import { EpisodeActions } from "@/components/episode-actions";
import { useRef, useState } from "react";
import { Lock } from "lucide-react";
import { Advice, Button, Caption, Chip, ChipGroup, Label, ProTag, SaveStatus, StrengthScale, ScoreBadge, cx } from "@/components/ui";
import { LogSurface as Sheet } from "./log-surface";
import { QuestionField } from "@/components/question";
import { AmbiguousChoice, TimePick, entryTime, timeMissing, type EntryDay, type TimeValue } from "@/components/timepick";
import { useNow, useSave } from "@/lib/client/hooks";
import { SaveButton } from "@/components/save-button";
import { deviceZone } from "@/lib/client/api";
import { options, question } from "@/lib/registry";
import { COMMON_SYMPTOM_LEVEL, commonSymptomSentence, levelSentence, NHS_SOURCE_LABEL, type HelpLevel } from "@/lib/wording";
import { formatClock, formatDuration } from "@/lib/time";
import type { State } from "./types";

type SheetProps = { open: boolean; onOpenChange: (o: boolean) => void; state: State; entryDay?: EntryDay; onSaved: (id?: string) => void };
type AdviceItem = { code: string; sentence: string; source: string };

function ProLocked({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-line p-4 text-ink-muted">
      <span className="inline-flex items-center gap-2"><Lock size={18} strokeWidth={1.75} aria-hidden />{label}</span>
      <Link href="/upgrade" className="inline-flex min-h-11 items-center font-semibold">See Pro<ProTag /></Link>
    </div>
  );
}

/** EP-08a: nine NHS warning signs. Each selected sign shows its NHS sentence inline. They never move or hide. */
export function WarningChips({ value, onChange, country }: { value: string[]; onChange: (v: string[]) => void; country: string }) {
  const levels = question("EP-08a").nhs_level ?? {};
  const shown = value.filter((v) => v !== "none");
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
      <Advice items={shown.map((code) => ({ code, sentence: levelSentence(levels[code] as HelpLevel, country), source: NHS_SOURCE_LABEL }))} />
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
  const [advice, setAdvice] = useState<AdviceItem[] | null>(null);
  // EP-04 (D21): optional, the person's own suspicion; never a cause and never used to change comparisons.
  const [suspect, setSuspect] = useState<"choose_an_entry" | "not_sure" | "skip" | null>(null);
  const [entry, setEntry] = useState<string | null>(null);
  const save = useSave<{ episode: { id: string }; advice: AdviceItem[] }>();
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
      // Advice from the server (NHS sentences) stays on screen until the user closes the sheet.
      if (out.advice.length) setAdvice(out.advice); else onOpenChange(false);
    }
  }

  if (advice) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange} title="Saved">
        <Advice items={advice} />
        <Button onClick={() => onOpenChange(false)}>Done</Button>
      </Sheet>
    );
  }

  const symptomPreview = (symptoms ?? []).filter((c) => c in COMMON_SYMPTOM_LEVEL).map((code) => ({ code, sentence: commonSymptomSentence(code)!, source: NHS_SOURCE_LABEL }));
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Log bloating" dirty={strength !== null || warnings.length > 0 || !!feel?.length || !!symptoms?.length || suspect !== null || (when.mode !== "now" && (when.mode === "unknown" || !!when.local))} busy={save.saving} footer={<>
      <SaveStatus quiet id="log-save-status" state={save.state} error={save.error?.code === "AMBIGUOUS_TIME" ? null : save.error} />
      {/* A lost reply: "Check save status" asks the server what happened (same save key, never a second record);
          if it saved, this carries on as a normal save, including any NHS advice it answered with. */}
      <SaveButton state={save.state} error={save.error} onSave={() => submit()} disabled={strength === null || timeMissing(when)} describedBy="log-save-status"
        onCheck={async () => { const result = await save.check(); if (result.ok) { onSaved(result.value?.episode.id); if (result.value?.advice.length) setAdvice(result.value.advice); else onOpenChange(false); } }}>Save</SaveButton>
    </>}>
      <div className="flex flex-col gap-3">
        <p className="t-body-strong">{question("EP-01").prompt}</p>
        <StrengthScale name="Strength, 1 to 10" value={strength} onChange={setStrength} />
        <details className="text-sm">
          <summary className="cursor-pointer py-2 font-semibold">About this rating</summary>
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
          <QuestionField id="EP-03" value={feel} onChange={(v) => setFeel(v as string[] | null)} hide={["skip"]} />
          <div className="flex flex-col gap-3">
            <QuestionField id="EP-08" value={symptoms} onChange={(v) => setSymptoms(v as string[] | null)} hide={["skip"]} optionFilter={(o) => more || !hidden.includes(o.value) || (symptoms ?? []).includes(o.value)} />
            {!more && hidden.length > 0 && <Button variant="quiet" full={false} onClick={() => setMore(true)}>More</Button>}
            <Advice items={symptomPreview} />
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
      <Link href="/help" className="font-semibold">When to get medical help</Link>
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
  const finishReading = () => {
    if (direct) { onSaved(); onOpenChange(false); return; }
    setUpdating(false);
    setStrength(null);
    change.current?.focus({ preventScroll: true });
    onSaved();
  };
  if (!ep) return null;
  const startedMs = Date.parse(ep.started_at);
  const zone = state.profile.time_zone, units = state.profile.units;
  const readings = ep.samples.map((x) => x.strength).join(" → ");
  // Design v3 (D43): what is open, in one line, then two choices; the new strength saves from the sheet's footer.
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Bloating ongoing" busy={save.saving} dirty={updating && strength !== null}
      description={`Started ${ep.start_precision === "approximate" ? "about " : ""}${formatClock(startedMs, zone, units)} · strength ${readings || ep.current_strength} · open ${formatDuration(Math.max(0, now - startedMs))}`}
      footer={updating ? <>
        <SaveStatus quiet id="reading-save-status" state={save.state} error={save.error} />
        <SaveButton state={save.state} error={save.error} disabled={strength === null} describedBy="reading-save-status"
          onSave={async () => { const ok = await save.run("POST", `/v1/episodes/${ep.id}/samples`, { strength }); if (ok) finishReading(); }}
          onCheck={async () => { if ((await save.check()).ok) finishReading(); }}>Save strength</SaveButton>
      </> : undefined}>
      <div className="grid grid-cols-2 gap-2">
        <button ref={change} type="button" data-press aria-pressed={updating} onClick={() => setUpdating(true)}
          className={cx("min-h-12 rounded-pill px-4 font-semibold", updating ? "bg-ink text-surface" : "bg-subtle text-ink hover:bg-edge")}>Change strength</button>
        <button type="button" data-press disabled={save.saving || (updating && strength !== null)} onClick={() => onEnd(false)} className="min-h-12 rounded-pill bg-subtle px-4 font-semibold text-ink hover:bg-edge">It&apos;s gone</button>
      </div>
      {updating ? (
        <div className="flex flex-col gap-3">
          <p className="t-body-strong">How strong is it now?</p>
          <StrengthScale name="New strength reading" value={strength} onChange={setStrength} />
        </div>
      ) : (
        <>
          {/* Outside the form, so "Saved" stays on screen after the form closes. */}
          <SaveStatus state={save.state} error={save.error} onCheck={async () => { if ((await save.check()).ok) finishReading(); }} />
          <div className="flex flex-col gap-2">
            <Label>Strength readings</Label>
            <ul className="rounded-[16px] bg-subtle px-4">
              {ep.samples.map((x, i) => (
                <li key={i} className="flex items-center justify-between border-b border-line py-3 last:border-0">
                  <span className="t-caption tabular">{formatClock(Date.parse(x.observed_at), zone, units)}</span>
                  <ScoreBadge value={x.strength} size="sm" />
                </li>
              ))}
            </ul>
          </div>
          <Button variant="quiet" onClick={() => onEnd(true)}>It ended earlier</Button>
        </>
      )}
      {!updating && <EpisodeActions episodeId={ep.id} started={ep.started_at} past={false} zone={zone} units={units} samples={ep.samples} />}
      <Link href="/help" className="font-semibold">When to get medical help</Link>
    </Sheet>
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
        <div className="flex items-center gap-4">
          <ScoreBadge value={summary.strongest} size="lg" />
          <div>
            <Label>Strongest</Label>
            <p className="t-title">{summary.lasted ? `Lasted ${summary.lasted}` : "End time not known"}</p>
            <Caption>Your Bloat Score for today is set in tomorrow&apos;s review.</Caption>
          </div>
        </div>
        <Button onClick={() => onOpenChange(false)}>Done</Button>
      </Sheet>
    );
  }
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Bloating ended" busy={save.saving} dirty={eased !== null || when.mode !== (earlier ? "exact" : "now") || (when.mode === "exact" && !!when.local)}>
      <div className="flex flex-col gap-3">
        <p className="t-body-strong">{question("EP-06").prompt}</p>
        <TimePick name="When did it end?" value={when} onChange={setWhen} allowUnknown />
      </div>
      {state.plan === "pro" && <QuestionField id="EP-09" value={eased} onChange={(v) => setEased(v as string | null)} />}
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
      <div className="flex flex-col gap-2">
        <Button variant="secondary" onClick={() => answer("yes")} disabled={save.saving}>Yes</Button>
        <Button variant="secondary" onClick={() => answer("no")} disabled={save.saving}>No, it ended</Button>
        <Button variant="secondary" onClick={() => answer("not_sure")} disabled={save.saving}>Not sure</Button>
      </div>
      <Caption>Not sure keeps the record open. Bloat Buddy never fills in an end time for you.</Caption>
      <SaveStatus state={save.state === "saved" ? "idle" : save.state} error={save.error} />
    </Sheet>
  );
}
