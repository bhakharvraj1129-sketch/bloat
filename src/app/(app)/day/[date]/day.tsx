"use client";
import { SaveButton } from "@/components/save-button";
import Link from "next/link";
import { highlightDiaryEntry, useDiaryLog, useDiarySave } from "@/lib/client/diary-log";
import dynamic from "next/dynamic";
import { EpisodeActions } from "@/components/episode-actions";
import { useEffect, useState } from "react";
import { Button, Caption, Card, Empty, ErrorState, Field, Label, Loading, SaveStatus, ScoreBadge, Screen, Sheet, inputClass } from "@/components/ui";
import { TimePick, AmbiguousChoice, timeMissing, type TimeValue } from "@/components/timepick";
import { useLoad, useSave, type Load } from "@/lib/client/hooks";
import { api, deviceZone } from "@/lib/client/api";
import { label as optionLabel, optionValues, question } from "@/lib/registry";
import { formatClock, formatClockNoted, formatDate, formatDuration, localDate, localParts } from "@/lib/time";
import { zoneLabel } from "@/lib/regions";
import { ChartGate } from "@/components/chart-kit";
import { NamedIngredients, type NamedIngredient } from "@/components/today/named-ingredients";
import { MealItemsField, itemsBody, newItem, preparationText, type MealItemDraft, type SavedMealItem } from "@/components/today/meal-items";
import { QuestionField } from "@/components/question";
import { CatTile, type Cat } from "@/components/cat";
import { sleepLabel } from "@/lib/domain/sleep";
import { WaterEdit, waterLabel, type WaterRow } from "@/components/water";

const DayTimeline = dynamic(() => import("@/components/day-timeline").then((module) => module.DayTimeline));

type Ep = {
  id: string; started_at: string; ended_at: string | null; state: string; start_precision: string; end_precision: string | null; revision: number;
  samples: Array<{ strength: number; observed_at: string }>; warning_signs: string[]; symptoms: string[];
};
type MealRow = {
  id: string; eaten_at: string; time_precision: string; source: string; dish_text: string; portion: string | null; ai_check_status: string; revision: number;
  ingredients: Array<{ id: string; item_id?: string | null; name: string; group_label: string; answer: string; source: string }>;
  meal_items?: SavedMealItem[];
};
const itemLine = (item: SavedMealItem) => [item.name, item.portion ? optionLabel("ML-04", item.portion) : null, item.preparation.length ? preparationText(item.preparation) : null].filter(Boolean).join(" · ");
type BowelRow = {
  id: string; revision: number; occurred_at: string; scale_version?: number; stool_type: string | null; consistency?: string | null;
  urgency?: string | null; relief_after?: string | null; strain: string | null; complete: string | null;
};
/** The person's own description: the consistency scale, or an earlier entry's shape description, never converted. */
const bowelLook = (b: BowelRow) => b.consistency ? optionLabel("BW-05", b.consistency) : b.stool_type ? `${optionLabel("BW-02", b.stool_type)} (earlier description)` : null;
type ExerciseRow = { id: string; revision: number; started_at: string; type: string; minutes: number; intensity: string | null; meal_relation: string | null };
type ActivityEdit = { kind: "bowel"; record: BowelRow } | { kind: "exercise"; record: ExerciseRow };
type Deletion = { path: string; what: string; rev?: number; habit?: string; note?: string; body?: unknown };
export type DayData = {
  date: string; today: string; plan: string; date_format: "MM/DD" | "DD/MM"; units: "us" | "metric"; zone: string; entry_zone?: string; status: string; score: number | null;
  highest_logged: number | null; provisional_zero: boolean; conflict_reason: string | null; duration_ms: number; duration_partial: boolean;
  review: null | { worst: number | null; cannot_remember: boolean; whole_day: string | null; food_coverage: string | null; bowel_coverage?: string | null; late: boolean };
  episodes: Ep[]; meals: MealRow[]; activities: Array<{ id: string; activity_id: string; label: string; answer: string; source: string }>;
  actions?: Array<{ id: string; episodeId: string; episodeDate: string; at: string; text: string; approximate: boolean; followup: boolean }>;
  bowel: BowelRow[]; exercise: ExerciseRow[];
  sleep?: { minutes: number | null; quality: string | null; revision: number } | null;
  water?: { id: string; date: string; drank_at: string | null; zone: string | null; offset_min: number | null; amount_ml: number; entered_unit: "ml" | "l"; revision: number }[];
};

const STATUS: Record<string, string> = { CONFIRMED: "Confirmed", LATE: "Late review", PROVISIONAL: "Provisional", CONFLICT: "Check this day", UNKNOWN: "No score" };
const ANSWER: Record<string, string> = { had: "Had", didnt_have: "Didn't have", not_sure: "Not sure", unknown: "Unknown" };
const MEAL_STATUS: Record<string, string> = {
  free_plan: "", not_requested: "Ingredients not added", checked: "Ingredients checked", abstained: "The check couldn't tell", failed: "The check didn't work. Ingredients unknown.",
  paused: "The check was paused. Ingredients unknown.", limited: "Ingredients unknown", manual: "Ingredients added by you", dont_know: "Ingredients unknown", recalled: "Ingredients added afterwards",
};

function toLocal(iso: string, zone: string): string {
  const p = localParts(Date.parse(iso), zone);
  const n = (x: number) => String(x).padStart(2, "0");
  return `${p.y}-${n(p.m)}-${n(p.d)}T${n(p.h)}:${n(p.mi)}`;
}

// Screen 27: correct any record. Edits make a new revision; deleting removes the record.
export function DayDetail({ date }: { date: string }) {
  const load = useLoad<DayData>(`/v1/days/${date}`);
  useDiarySave(({ date: savedDate, id }) => {
    if (savedDate !== date) return;
    load.reload();
    if (id) highlightDiaryEntry(id);
  });
  return <DayDetailContent date={date} load={load} />;
}

export function DayDetailContent({ date, load, embedded = false, compact = false, onView }: { date: string; load: Load<DayData>; embedded?: boolean; compact?: boolean; onView?: () => void }) {
  const { data, error, loading, reload } = load;
  const [editEp, setEditEp] = useState<Ep | null>(null);
  const [editMeal, setEditMeal] = useState<MealRow | null>(null);
  const [editActivity, setEditActivity] = useState<ActivityEdit | null>(null);
  // What the Delete sheet removes: a record (DELETE path), or a habit answer (removed from the day, so it becomes unknown).
  const [confirm, setConfirm] = useState<Deletion | null>(null);
  const [editWater, setEditWater] = useState<WaterRow | null>(null);
  const del = useSave();
  const loadedDate = data?.date;
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (!embedded && loadedDate && anchor.startsWith("entry-")) {
      const entry = document.getElementById(anchor);
      entry?.focus({ preventScroll: true });
      entry?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [embedded, loadedDate]);

  if (loading && embedded && data?.date !== date) return <Loading what="Loading diary entries" />;
  if (error && embedded && data?.date !== date) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) return <Screen title="Day" back={`/history?date=${date}`}><Loading /></Screen>;
  if (error && !data) return <Screen title="Day" back={`/history?date=${date}`}><ErrorState error={error} onRetry={reload} /></Screen>;
  if (!data || data.date !== date) return null;
  const clock = (iso: string) => formatClock(Date.parse(iso), data.zone, data.units);
  // A record that started or ends on another day (it runs through this one) also says which day.
  const stamp = (iso: string) => {
    const d = localDate(Date.parse(iso), data.zone);
    const t = formatClockNoted(Date.parse(iso), data.zone, data.units);
    return d === date ? t : `${formatDate(d, data.date_format)}, ${t}`;
  };
  const finished = data.date < data.today;
  const empty = !data.episodes.length && !data.meals.length && !data.activities.length && !data.bowel.length && !data.exercise.length;

  const content = (
    <>
      {compact ? <DiaryRows data={data} onEpisode={setEditEp} onMeal={setEditMeal} onActivity={setEditActivity} onDelete={setConfirm} onView={onView} /> : <>
      {(!embedded || !empty || data.review) && <Card className="flex flex-wrap items-center gap-4">
        <ScoreBadge size="lg" value={data.score ?? data.highest_logged ?? (data.provisional_zero ? 0 : null)} unknown={data.score === null && data.highest_logged === null && !data.provisional_zero} />
        <div className="flex flex-col gap-0.5">
          <Label>{data.score !== null ? "Bloat Score" : data.highest_logged !== null ? "Highest logged" : "Bloat Score"}</Label>
          <p className="t-title">{STATUS[data.status]}</p>
          <Caption>
            {data.status === "CONFLICT" && (data.conflict_reason === "zero_after_episode" ? "The review says no bloating, but bloating was logged this day. Correct whichever is wrong." : "The review is lower than a strength logged this day. Correct whichever is wrong.")}
            {data.status === "PROVISIONAL" && "Not confirmed by a whole-day review yet."}
            {data.status === "LATE" && "Reviewed after the window. Kept in history and the 7-day average; left out of comparisons."}
            {data.status === "UNKNOWN" && (empty ? "Nothing was logged and there is no review." : "No bloating was logged and there is no review.")}
            {data.status === "CONFIRMED" && (data.episodes.length ? `Time bloated: ${formatDuration(data.duration_ms)}${data.duration_partial ? " (partial: an end time is unknown)" : ""}` : "Confirmed by your review.")}
          </Caption>
        </div>
      </Card>}
      {finished && (
        <Link href={`/review/${date}`} className="inline-flex min-h-12 items-center justify-center rounded-sm border border-line bg-surface px-5 font-semibold text-ink no-underline">
          {data.review ? "Change the review" : "Review this day"}
        </Link>
      )}

      {empty && <Empty title="Nothing logged on this day">{embedded ? "Choose another date to see its entries." : "Entries you add on Today appear here."}</Empty>}

      {/* The chart uses only the signed-in user’s records. */}
      {!empty && (data.episodes.length + data.meals.length + data.exercise.length + data.bowel.length > 0) && (
        <ChartGate>
          <section className="flex flex-col gap-2" aria-labelledby="glance">
            <Label id="glance" heading>The day at a glance</Label>
            <Card><DayTimeline date={date} today={data.today} zone={data.zone} units={data.units} dateFormat={data.date_format} episodes={data.episodes} meals={data.meals} exercise={data.exercise} bowel={data.bowel} /></Card>
          </section>
        </ChartGate>
      )}

      {data.episodes.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="eps">
          <Label id="eps" heading>Bloating</Label>
          {data.episodes.map((e) => {
            const strongest = e.samples.length ? Math.max(...e.samples.map((s) => s.strength)) : null;
            return (
              <div key={e.id} id={`entry-${e.id}`} data-diary-entry={e.id} tabIndex={-1} className="scroll-mt-5"><Card className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <ScoreBadge value={strongest} size="md" />
                  <div className="grow">
                    <p className="t-body-strong">{e.start_precision === "approximate" ? "About " : ""}{stamp(e.started_at)} – {e.state === "OPEN" ? "ongoing" : e.ended_at ? `${e.end_precision === "approximate" ? "about " : ""}${stamp(e.ended_at)}` : "end not known"}</p>
                    <Caption>{e.samples.length} strength {e.samples.length === 1 ? "reading" : "readings"}: {e.samples.map((s) => s.strength).join(", ")}</Caption>
                  </div>
                </div>
                {e.warning_signs.length > 0 && <Caption>Also logged: {e.warning_signs.map((c) => optionLabel("EP-08a", c)).join(", ")}. <Link href="/help">When to get medical help</Link></Caption>}
                {e.symptoms.length > 0 && <Caption>With it: {e.symptoms.map((c) => optionLabel("EP-08", c)).join(", ")}</Caption>}
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={() => setEditEp(e)} disabled={e.state === "OPEN"}>Edit times</Button>
                  <Button variant="danger" onClick={() => setConfirm({ path: `/v1/episodes/${e.id}`, what: "this bloating record and its readings", rev: e.revision })}>Delete</Button>
                </div>
                <EpisodeActions episodeId={e.id} started={e.started_at} past={e.state !== "OPEN"} zone={data.zone} units={data.units} samples={e.samples} />
                {e.state === "OPEN" && <Caption>This one is still open. End it on Today before editing its times.</Caption>}
              </Card></div>
            );
          })}
        </section>
      )}

      {data.meals.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="meals">
          <Label id="meals" heading>Meals</Label>
          {data.meals.map((m) => (
            <div key={m.id} id={`entry-${m.id}`} data-diary-entry={m.id} tabIndex={-1} className="scroll-mt-5"><Card className="flex flex-col gap-3">
              <div>
                <p className="t-body-strong">{m.dish_text}</p>
                <Caption>{m.time_precision === "unknown" ? "Time unknown" : clock(m.eaten_at) + (m.time_precision === "approximate" ? " · Approximate" : "")}{m.portion ? ` · ${optionLabel("ML-04", m.portion)}` : ""}{MEAL_STATUS[m.ai_check_status] ? ` · ${MEAL_STATUS[m.ai_check_status]}` : ""}</Caption>
              </div>
              {(m.meal_items?.length ?? 0) > 0 && (
                <ul className="t-caption" aria-label="Items">
                  {m.meal_items!.map((item) => <li key={item.id} className="py-0.5 text-ink">{itemLine(item)}</li>)}
                </ul>
              )}
              {m.ingredients.length > 0 && (
                <ul className="t-caption">
                  {m.ingredients.map((i) => {
                    const item = i.item_id ? m.meal_items?.find((x) => x.id === i.item_id) : undefined;
                    return <li key={i.id} className="py-0.5"><span className="capitalize text-ink">{i.name}</span>{item ? ` (${item.name})` : ""} · {i.group_label} · {ANSWER[i.answer]}{i.source === "guess" ? " (guess, left out of comparisons)" : i.source === "recalled" ? " (added afterwards)" : ""}</li>;
                  })}
                </ul>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => setEditMeal(m)}>Edit</Button>
                <Button variant="danger" onClick={() => setConfirm({ path: `/v1/meals/${m.id}`, what: "this meal" })}>Delete</Button>
              </div>
            </Card></div>
          ))}
        </section>
      )}

      {data.activities.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="acts">
          <Label id="acts" heading>Habits</Label>
          <Card className="px-4 py-1"><ul>
            {data.activities.map((a) => (
              <li key={a.id} id={`entry-${a.id}`} tabIndex={-1} className="flex scroll-mt-5 flex-wrap items-center justify-between gap-3 border-b border-line py-2 last:border-0">
                <span className="grow">{a.label}</span><span className="t-caption">{a.answer === "yes" ? "Yes" : a.answer === "no" ? "No" : "Not sure"}{a.source === "review" ? " · review" : ""}</span>
                <button type="button" className="min-h-11 px-2 font-semibold text-alert" aria-label={`Delete ${a.label}`}
                  onClick={() => setConfirm({ path: `/v1/days/${date}/activities`, what: `"${a.label}" for this day`, habit: a.activity_id, note: "It becomes unknown, not No." })}>Delete</button>
              </li>
            ))}
          </ul></Card>
        </section>
      )}

      {data.sleep && (
        <section className="flex flex-col gap-2" aria-labelledby="sleep">
          <Label id="sleep" heading>Sleep the night before</Label>
          <Card className="px-4 py-1"><ul>
            {data.sleep.minutes !== null && <li className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-0"><span>{question("SL-01").prompt}</span><span className="t-body-strong">{sleepLabel(data.sleep.minutes)}</span></li>}
            {data.sleep.quality && <li className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-0"><span>{question("SL-02").prompt}</span><span className="t-body-strong">{optionLabel("SL-02", data.sleep.quality)}</span></li>}
          </ul></Card>
          <button type="button" className="min-h-11 self-start px-2 font-semibold text-alert"
            onClick={() => setConfirm({ path: `/v1/days/${date}/sleep`, what: "this sleep record", body: { duration: null, quality: null }, note: "It becomes unknown." })}>Delete sleep record</button>
        </section>
      )}

      {(data.water?.length ?? 0) > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="water">
          <Label id="water" heading>Water</Label>
          <Card className="px-4 py-1"><ul>
            {data.water!.map((w) => (
              <li key={w.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-2 last:border-0">
                <span>{waterLabel(w.amount_ml, w.entered_unit)}{w.drank_at ? <span className="t-caption"> · {clock(w.drank_at)}</span> : null}</span>
                <button type="button" className="min-h-11 px-2 font-semibold" aria-label={`Edit water ${waterLabel(w.amount_ml, w.entered_unit)}`} onClick={() => setEditWater(w)}>Edit</button>
                <button type="button" className="min-h-11 px-2 font-semibold text-alert" aria-label={`Delete water ${waterLabel(w.amount_ml, w.entered_unit)}`} onClick={() => setConfirm({ path: `/v1/water/${w.id}`, what: "this water record" })}>Delete</button>
              </li>
            ))}
          </ul></Card>
        </section>
      )}

      {(data.bowel.length > 0 || data.exercise.length > 0) && (
        <section className="flex flex-col gap-2" aria-labelledby="other">
          <Label id="other" heading>Bowel and exercise</Label>
          <Card className="px-4 py-1"><ul>
            {data.bowel.map((b) => (
              <li key={b.id} id={`entry-${b.id}`} data-diary-entry={b.id} tabIndex={-1} className="flex scroll-mt-5 flex-wrap items-center justify-between gap-3 border-b border-line py-2 last:border-0">
                <span>Bowel movement{bowelLook(b) ? `: ${bowelLook(b)!.toLowerCase()}` : ""} <span className="t-caption">· {clock(b.occurred_at)}</span></span>
                {data.plan === "pro" && <button type="button" className="min-h-11 px-2 font-semibold" aria-label="Edit bowel record" onClick={() => setEditActivity({ kind: "bowel", record: b })}>Edit</button>}
                <button type="button" className="min-h-11 px-2 font-semibold text-alert" onClick={() => setConfirm({ path: `/v1/bowel/${b.id}`, what: "this bowel record" })}>Delete</button>
              </li>
            ))}
            {data.exercise.map((x) => (
              <li key={x.id} id={`entry-${x.id}`} data-diary-entry={x.id} tabIndex={-1} className="flex scroll-mt-5 flex-wrap items-center justify-between gap-3 border-b border-line py-2 last:border-0">
                <span>{optionLabel("EX-01", x.type)}, {x.minutes} min <span className="t-caption">· {clock(x.started_at)}</span></span>
                {data.plan === "pro" && <button type="button" className="min-h-11 px-2 font-semibold" aria-label="Edit exercise record" onClick={() => setEditActivity({ kind: "exercise", record: x })}>Edit</button>}
                <button type="button" className="min-h-11 px-2 font-semibold text-alert" onClick={() => setConfirm({ path: `/v1/exercise/${x.id}`, what: "this exercise record" })}>Delete</button>
              </li>
            ))}
          </ul></Card>
        </section>
      )}

      {data.review && (
        <section className="flex flex-col gap-2" aria-labelledby="rev">
          <Label id="rev" heading>Review answers</Label>
          <Card>
            <p>Strongest bloating: <strong>{data.review.cannot_remember ? "I can't remember" : data.review.worst}</strong></p>
            <p>Covers the whole day: <strong>{data.review.whole_day ? optionLabel("DY-02", data.review.whole_day) : "Not answered"}</strong></p>
            <p>Food and drink recorded: <strong>{data.review.food_coverage ? optionLabel("DY-03", data.review.food_coverage) : "Not answered"}</strong></p>
            {data.review.bowel_coverage && <p>Bowel movements recorded: <strong>{optionLabel("BW-08", data.review.bowel_coverage)}</strong></p>}
          </Card>
        </section>
      )}
      </>}

      {editEp && <EpisodeEdit ep={editEp} zone={data.zone} clock={clock} onClose={() => setEditEp(null)} onSaved={() => { setEditEp(null); reload(); }} />}
      {editMeal && <MealEdit meal={editMeal} pro={data.plan === "pro"} zone={data.zone} clock={clock} onClose={() => setEditMeal(null)} onSaved={() => { setEditMeal(null); reload(); }} />}

      {editWater && <WaterEdit record={editWater} onClose={() => setEditWater(null)} onSaved={() => { setEditWater(null); reload(); }} />}
      {editActivity && <ActivityRecordEdit edit={editActivity} zone={data.zone} clock={clock} onClose={() => setEditActivity(null)} onSaved={() => { setEditActivity(null); reload(); }} />}

      <Sheet open={!!confirm} onOpenChange={(o) => { if (!o) { setConfirm(null); del.reset(); } }} title="Delete this?">
        <p>This removes {confirm?.what} for good. Anything worked out from it is recalculated.</p>
        {confirm?.note && <Caption>{confirm.note}</Caption>}
        <SaveStatus state={del.state === "saved" ? "idle" : del.state} error={del.error} onCheck={async () => { if ((await del.check()).ok) { setConfirm(null); del.reset(); reload(); } }} />
        <Button variant="danger" disabled={del.saving} onClick={async () => {
          // Close only once the server has confirmed the delete; a failure stays on screen.
          const c = confirm!;
          const done = c.habit
            ? await del.run("PUT", c.path, { remove: [c.habit] })
            : c.body !== undefined ? await del.run("PUT", c.path, c.body)
            : await del.run("DELETE", c.path, undefined, c.rev !== undefined ? { ifMatch: c.rev } : {});
          if (done === null) return;
          setConfirm(null); del.reset(); reload();
        }}>{del.saving ? "Deleting…" : "Delete"}</Button>
        <Button variant="secondary" disabled={del.saving} onClick={() => setConfirm(null)}>Keep it</Button>
      </Sheet>
    </>
  );
  return embedded ? <section aria-label="Diary entries" className="flex flex-col gap-4">{content}</section> : <Screen title={formatDate(date, data.date_format)} back={`/history?date=${date}`}>{content}</Screen>;
}

function DiaryRows({ data, onEpisode, onMeal, onActivity, onDelete, onView }: {
  data: DayData;
  onEpisode: (episode: Ep) => void;
  onMeal: (meal: MealRow) => void;
  onActivity: (edit: ActivityEdit) => void;
  onDelete: (entry: Deletion) => void;
  onView?: () => void;
}) {
  type Row = { id: string; at: string | null; approximate?: boolean; label: string; detail: string; cat: Cat; edit?: () => void; deletion?: Deletion; episodeId?: string; episodeDate?: string };
  const rows: Row[] = [
    ...(data.actions ?? []).map((row): Row => ({ ...row, cat: "move", label: row.followup ? "Follow-up" : "What I tried", detail: row.text })),
    ...data.meals.map((meal): Row => ({
      id: meal.id, cat: "meal", label: "Meal", detail: meal.dish_text,
      at: meal.time_precision === "unknown" ? null : meal.eaten_at, approximate: meal.time_precision === "approximate",
      edit: () => onMeal(meal), deletion: { path: `/v1/meals/${meal.id}`, what: "this meal" },
    })),
    ...data.episodes.map((episode): Row => ({
      id: episode.id, cat: "bloat", label: "Bloating", at: episode.started_at, approximate: episode.start_precision === "approximate",
      detail: episode.samples.length ? `Strength ${Math.max(...episode.samples.map((sample) => sample.strength))} / 10` : "No strength recorded",
      edit: episode.state === "OPEN" ? undefined : () => onEpisode(episode),
      deletion: { path: `/v1/episodes/${episode.id}`, what: "this bloating record and its readings", rev: episode.revision },
    })),
    ...data.exercise.map((exercise): Row => ({
      id: exercise.id, cat: "move", label: "Exercise", at: exercise.started_at,
      detail: `${optionLabel("EX-01", exercise.type)} · ${exercise.minutes} min`,
      edit: data.plan === "pro" ? () => onActivity({ kind: "exercise", record: exercise }) : undefined,
      deletion: { path: `/v1/exercise/${exercise.id}`, what: "this exercise record" },
    })),
    ...data.bowel.map((bowel): Row => ({
      id: bowel.id, cat: "bowel", label: "Bowel movement", at: bowel.occurred_at,
      detail: bowelLook(bowel) ?? "Recorded",
      edit: data.plan === "pro" ? () => onActivity({ kind: "bowel", record: bowel }) : undefined,
      deletion: { path: `/v1/bowel/${bowel.id}`, what: "this bowel record" },
    })),
    ...data.activities.map((habit): Row => ({
      id: habit.id, cat: "move", label: "Habit", at: null, detail: `${habit.label} · ${habit.answer === "yes" ? "Yes" : habit.answer === "no" ? "No" : "Not sure"}`,
      deletion: { path: `/v1/days/${data.date}/activities`, what: `"${habit.label}" for this day`, habit: habit.activity_id, note: "It becomes unknown, not No." },
    })),
  ];
  rows.sort((a, b) => (a.at ?? "\uffff").localeCompare(b.at ?? "\uffff"));
  const openLog = useDiaryLog();
  const addHref = data.date === data.today ? "/today?log=choose" : `/today?date=${data.date}&log=day`;
  return <section className="workspace-ledger" aria-label="Selected day entries">
    <div className="workspace-topline flex-wrap">
      <h3 className="sr-only">Entries</h3>
      {!!rows.length && <div className="flex flex-wrap gap-x-3">
        {onView && <Link className="workspace-link" href={addHref} onNavigate={event => { event.preventDefault(); openLog("choose", data.date); }}>Add entry</Link>}
        <Link className="workspace-link" href={`/day/${data.date}`} onNavigate={onView}>Open full day</Link>
      </div>}
    </div>
    {rows.length === 0 ? <div className="workspace-empty">
      <p>Nothing logged on this day</p>
      <Link className="workspace-link font-semibold" href={addHref} onNavigate={event => { event.preventDefault(); openLog("choose", data.date); }}>Add entry</Link>
    </div> : <ol className="diary-rows">
      {rows.map((row) => <li data-diary-entry={row.id} key={`${row.label}-${row.id}`}>
        <span className="ledger-time">{row.at ? <time dateTime={row.at}>{row.approximate ? "About " : ""}{formatClock(Date.parse(row.at), data.entry_zone ?? data.zone, data.units)}</time> : "No time"}</span>
        <div className="diary-record">
          <CatTile cat={row.cat} />
          <div className="min-w-0"><p className="t-caption">{row.label}</p><p className="font-semibold [overflow-wrap:anywhere]">{row.detail}</p></div>
          <div className="diary-record-actions">
            <Link className="workspace-link" href={`/day/${row.episodeDate ?? data.date}#entry-${row.episodeId ?? row.id}`} aria-label={`View ${row.detail}`} onNavigate={onView}>View</Link>
            {row.edit && <button type="button" className="workspace-link" onClick={row.edit} aria-label={`Edit ${row.detail}`}>Edit</button>}
            {row.deletion && <details>
              <summary className="workspace-link cursor-pointer">Actions</summary>
              <Button full={false} variant="danger" onClick={() => { if (row.deletion) onDelete(row.deletion); }}>Delete</Button>
            </details>}
          </div>
        </div>
      </li>)}
    </ol>}
  </section>;
}

/**
 * A saved time in an edit sheet. "Keep" is chosen first and sends nothing, so the saved time stays
 * exactly as it is (to the second). A new time is entered in the account's time zone, the zone the
 * day screen shows times in; when this device is in another zone, the sheet says so.
 * `value` null means Keep.
 */
function SavedTimePick({ name, saved, savedText, zone, value, onChange, allowApproximate = true, allowUnknown = false }: {
  name: string; saved: string | null; savedText: string; zone: string; value: TimeValue | null; onChange: (v: TimeValue | null) => void;
  allowApproximate?: boolean; allowUnknown?: boolean;
}) {
  const original = saved ? toLocal(saved, zone) : null;
  return (
    <>
      <TimePick
        name={name} zone={zone} labels={{ now: "Keep" }} allowApproximate={allowApproximate} allowUnknown={allowUnknown}
        value={value ?? { mode: "now", zone }}
        onChange={(v) => {
          if (v.mode === "now") return onChange(null);
          // Leaving Keep for a time starts from the saved time, not from now.
          if (value === null && original && (v.mode === "exact" || v.mode === "approximate")) return onChange({ ...v, local: original });
          onChange(v);
        }}
      />
      {value === null ? <Caption>Keeps the saved time: {savedText}.</Caption>
        : value.mode !== "unknown" && zone !== deviceZone() ? <Caption>Times here are in your Bloat Buddy time zone, {zoneLabel(zone)}.</Caption> : null}
    </>
  );
}

function EpisodeEdit({ ep, zone, clock, onClose, onSaved }: { ep: Ep; zone: string; clock: (iso: string) => string; onClose: () => void; onSaved: () => void }) {
  const [start, setStart] = useState<TimeValue | null>(null); // null: keep the saved time
  const [end, setEnd] = useState<TimeValue | null>(null);
  const save = useSave();
  const submit = async (offset?: number) => {
    if (start === null && end === null) return onClose(); // nothing changed
    const fix = (t: TimeValue) => (t.mode === "exact" || t.mode === "approximate" ? { ...t, ...(offset !== undefined ? { offset_min: offset } : {}) } : t);
    const body = { ...(start ? { started: fix(start) } : {}), ...(end ? { ended: fix(end) } : {}) };
    const ok = await save.run("PATCH", `/v1/episodes/${ep.id}`, body, { ifMatch: ep.revision });
    if (ok) onSaved();
  };
  const about = (precision: string | null) => (precision === "approximate" ? "about " : "");
  return (
    <Sheet open onOpenChange={(o) => { if (!o) onClose(); }} title="Edit times">
      <div className="flex flex-col gap-3"><p className="t-body-strong">{question("EP-02").prompt}</p>
        <SavedTimePick name="Start" saved={ep.started_at} savedText={`${about(ep.start_precision)}${clock(ep.started_at)}`} zone={zone} value={start} onChange={setStart} /></div>
      <div className="flex flex-col gap-3"><p className="t-body-strong">{question("EP-06").prompt}</p>
        <SavedTimePick name="End" saved={ep.ended_at} savedText={ep.ended_at ? `${about(ep.end_precision)}${clock(ep.ended_at)}` : "not known"} zone={zone} value={end} onChange={setEnd} allowUnknown /></div>
      <AmbiguousChoice error={save.error} onChoose={(o) => submit(o)} />
      <SaveStatus quiet id="times-save-status" state={save.state} error={save.error?.code === "AMBIGUOUS_TIME" ? null : save.error} />
      {save.error?.code === "REVISION_CONFLICT" && <Button variant="secondary" onClick={onSaved}>Reload this day</Button>}
      <SaveButton state={save.state} error={save.error} onSave={() => submit()} disabled={timeMissing(start) || timeMissing(end)} describedBy="times-save-status"
        onCheck={async () => { if ((await save.check()).ok) onSaved(); }}>Save changes</SaveButton>
    </Sheet>
  );
}

function SavedMealPhoto({ id }: { id: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  return <div className="flex flex-col gap-2">
    {!url && <Button variant="secondary" disabled={loading} onClick={async () => {
      setLoading(true);
      setNotice("");
      try {
        const photo = await api<{ url: string | null }>("GET", `/v1/meals/${id}/photo`);
        setUrl(photo.url);
        if (!photo.url) setNotice("This photo wasn’t kept.");
      } catch { setNotice("The photo couldn’t be opened. Try again."); }
      finally { setLoading(false); }
    }}>Open saved photo</Button>}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {url && <img alt="Saved meal photo" src={url} className="max-h-64 rounded-lg object-contain" onError={() => { setUrl(null); setNotice("The photo couldn’t be opened. Try again."); }} />}
    {notice && <p role="status" className="t-caption">{notice}</p>}
  </div>;
}

function MealEdit({ meal, pro, zone, clock, onClose, onSaved }: { meal: MealRow; pro: boolean; zone: string; clock: (iso: string) => string; onClose: () => void; onSaved: () => void }) {
  const [text, setText] = useState(meal.dish_text);
  const [when, setWhen] = useState<TimeValue | null>(null); // null: keep the saved time
  const [portion, setPortion] = useState(meal.portion);
  const [removed, setRemoved] = useState<string[]>([]);
  const [added, setAdded] = useState<NamedIngredient[]>([]);
  const ingredientsChanged = removed.length > 0 || added.length > 0;
  // Items: edited as a whole list, each with its own ingredient answers (section 6c).
  const savedItems = (meal.meal_items ?? []).map((item): MealItemDraft => ({
    ...newItem(item.name), portion: item.portion, preparation: item.preparation,
    ingredients: meal.ingredients.filter((i) => i.item_id === item.id).map((i) => ({ name: i.name, answer: i.answer as NamedIngredient["answer"] })),
  }));
  const [items, setItems] = useState<MealItemDraft[]>(savedItems);
  const itemsChanged = JSON.stringify(itemsBody(items, true)) !== JSON.stringify(itemsBody(savedItems, true));
  const wholeMeal = meal.ingredients.filter((i) => !i.item_id);
  // Without Pro, items holding ingredient answers are shown but not changed, so no answer is lost.
  const itemsLocked = !pro && meal.ingredients.some((i) => i.item_id);
  const itemAnswers = items.some((item) => item.name.trim() && item.ingredients.length);
  const dirty = text.trim() !== meal.dish_text || when !== null || portion !== meal.portion || ingredientsChanged || itemsChanged;
  const save = useSave();
  const submit = async (offset?: number) => {
    if (!dirty) return onClose();
    // A name-only change sends no time, so the saved time stays exactly as it is.
    const eaten = when && (when.mode === "exact" || when.mode === "approximate") && offset !== undefined ? { ...when, offset_min: offset } : when;
    const parts = itemsBody(items, pro);
    const ok = await save.run("PATCH", `/v1/meals/${meal.id}`, {
      dish_text: text.trim(), portion, ...(eaten ? { eaten } : {}), ...(ingredientsChanged ? { ingredient_edits: { remove: removed, add: added } } : {}),
      ...(itemsChanged && !itemsLocked ? { items: parts.length ? parts : null } : {}),
    }, { ifMatch: meal.revision });
    if (ok) onSaved();
  };
  return (
    <Sheet open onOpenChange={(o) => { if (!o) onClose(); }} title="Edit meal" dirty={dirty && !save.saving}>
      <Field label="What did you have?" hint={`${text.length}/300`}><textarea className={`${inputClass} min-h-20 py-3`} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <div className="flex flex-col gap-3"><p className="t-body-strong">When did you have it?</p>
        <SavedTimePick name="When" saved={meal.eaten_at} savedText={meal.time_precision === "unknown" ? "Time unknown" : clock(meal.eaten_at)} zone={zone} value={when} onChange={setWhen} allowUnknown /></div>
      <QuestionField id="ML-04" value={portion} onChange={(value) => setPortion(value as string | null)} />
      {pro && meal.source === "photo" && <SavedMealPhoto id={meal.id} />}
      {itemsLocked
        ? <div className="flex flex-col gap-1"><ul className="t-caption">{(meal.meal_items ?? []).map((item) => <li key={item.id}>{itemLine(item)}</li>)}</ul>
          <Caption>These items hold ingredient answers, which are part of Pro, so they can’t be changed here.</Caption></div>
        : items.length > 0
          ? <MealItemsField value={items} onChange={setItems} ingredients={pro && !(wholeMeal.length - removed.length) && !added.length} />
          : <Button variant="quiet" onClick={() => setItems([newItem(text.trim()), newItem()])}>Add items separately</Button>}
      {pro && !itemAnswers && <details className="rounded-lg bg-subtle p-3">
        <summary className="min-h-11 cursor-pointer font-semibold">Edit ingredients</summary>
        <ul className="mb-3 flex flex-col gap-1">
          {wholeMeal.map((item) => (
            <li className="flex flex-wrap items-center justify-between gap-2" key={item.id}>
              <span>{item.name} · {item.source === "guess" ? "Usual recipe guess" : item.answer === "had" ? "Had" : item.answer === "didnt_have" ? "Didn’t have" : "Not sure"}</span>
              <Button variant="quiet" full={false} aria-label={`${removed.includes(item.id) ? "Restore" : "Remove"} saved ${item.name}`}
                onClick={() => setRemoved(removed.includes(item.id) ? removed.filter((id) => id !== item.id) : [...removed, item.id])}>
                {removed.includes(item.id) ? "Restore" : "Remove"}
              </Button>
            </li>
          ))}
        </ul>
        <NamedIngredients value={added} onChange={setAdded} />
      </details>}
      <AmbiguousChoice error={save.error} onChoose={(o) => submit(o)} />
      <SaveStatus quiet id="meal-edit-save-status" state={save.state} error={save.error?.code === "AMBIGUOUS_TIME" ? null : save.error} />
      {save.error?.code === "REVISION_CONFLICT" && <Button variant="secondary" onClick={onSaved}>Reload this day</Button>}
      <SaveButton state={save.state} error={save.error} onSave={() => submit()} disabled={!text.trim() || timeMissing(when)} describedBy="meal-edit-save-status"
        onCheck={async () => { if ((await save.check()).ok) onSaved(); }}>Save changes</SaveButton>
    </Sheet>
  );
}

function ActivityRecordEdit({ edit, zone, clock, onClose, onSaved }: {
  edit: ActivityEdit; zone: string; clock: (iso: string) => string; onClose: () => void; onSaved: () => void;
}) {
  const fields = edit.kind === "bowel" ? [
    { id: "BW-05", key: "consistency", value: edit.record.consistency ?? null, skip: ["skip"] },
    { id: "BW-03", key: "strain", value: edit.record.strain, skip: ["skip"] },
    { id: "BW-04", key: "complete", value: edit.record.complete, skip: ["skip"] },
    { id: "BW-06", key: "urgency", value: edit.record.urgency ?? null, skip: ["skip"] },
    { id: "BW-07", key: "relief_after", value: edit.record.relief_after ?? null, skip: ["skip"] },
  ] : [
    { id: "EX-01", key: "type", value: edit.record.type, required: true },
    { id: "EX-04", key: "intensity", value: edit.record.intensity, skip: ["skip"] },
    { id: "EX-05", key: "meal_relation", value: edit.record.meal_relation, skip: ["skip"] },
  ];
  const original = edit.kind === "bowel" ? edit.record.occurred_at : edit.record.started_at;
  const originalMinutes = edit.kind === "exercise" ? String(edit.record.minutes) : "";
  const [values, setValues] = useState<Record<string, string>>(Object.fromEntries(fields.map((field) => [field.key, field.value ?? ""])));
  const [minutes, setMinutes] = useState(originalMinutes);
  const [when, setWhen] = useState<TimeValue | null>(null);
  const save = useSave();
  const changed = fields.filter((field) => values[field.key] !== (field.value ?? ""));
  const changedMinutes = minutes !== originalMinutes;
  const dirty = changed.length > 0 || changedMinutes || when !== null;
  const validMinutes = edit.kind === "bowel" || (/^\d+$/.test(minutes) && Number(minutes) >= 1 && Number(minutes) <= 1440);

  async function submit(offset?: number) {
    if (!dirty || !validMinutes || timeMissing(when) || save.saving) return;
    const body = Object.fromEntries(changed.map((field) => [field.key, values[field.key] || null])) as Record<string, unknown>;
    if (changedMinutes) body.minutes = Number(minutes);
    // Choosing a new description for an earlier entry replaces its earlier one, as the note says.
    if (edit.kind === "bowel" && edit.record.stool_type && body.consistency) body.stool_type = null;
    if (when) body[edit.kind === "bowel" ? "occurred" : "started"] = { ...when, ...(offset === undefined ? {} : { offset_min: offset }) };
    if (await save.run("PATCH", `/v1/${edit.kind}/${edit.record.id}`, body, { ifMatch: edit.record.revision })) onSaved();
  }

  return (
    <Sheet open onOpenChange={(open) => { if (!open) onClose(); }} title={edit.kind === "bowel" ? "Edit bowel record" : "Edit exercise record"}
      dirty={dirty} busy={save.saving}
      footer={<>
        <SaveStatus quiet id="record-edit-save-status" state={save.state} error={save.error?.code === "AMBIGUOUS_TIME" ? null : save.error} />
        {save.error?.code === "REVISION_CONFLICT" && <Button variant="secondary" onClick={onSaved}>Reload this day</Button>}
        <SaveButton state={save.state} error={save.error} onSave={() => submit()} disabled={!dirty || !validMinutes || timeMissing(when)} describedBy="record-edit-save-status"
          onCheck={async () => { if ((await save.check()).ok) onSaved(); }}>Save changes</SaveButton>
      </>}>
      <SavedTimePick name="When" saved={original} savedText={clock(original)} zone={zone} value={when} onChange={setWhen} />
      {edit.kind === "bowel" && edit.record.stool_type && (
        <Caption>Earlier description: {optionLabel("BW-02", edit.record.stool_type).toLowerCase()}. Choosing an answer for &ldquo;{question("BW-05").prompt}&rdquo; replaces it.</Caption>
      )}
      {fields.map((field) => (
        <Field key={field.key} label={question(field.id).prompt}>
          <select className={inputClass} value={values[field.key]} onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}>
            {!field.required && <option value="">Not answered</option>}
            {optionValues(field.id).filter((value) => !field.skip?.includes(value)).map((value) =>
              <option key={value} value={value}>{optionLabel(field.id, value)}</option>)}
          </select>
        </Field>
      ))}
      {edit.kind === "exercise" && <Field label="Minutes"><input className={inputClass} inputMode="numeric" type="number" min={1} max={1440} value={minutes} onChange={(e) => setMinutes(e.target.value)} /></Field>}
      <AmbiguousChoice error={save.error} onChoose={(offset) => submit(offset)} />
    </Sheet>
  );
}
