"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, UserRound } from "lucide-react";
import { Button, Caption, Card, ErrorState, Label, Loading, SaveStatus, ScoreBadge, Screen, Sheet, cx } from "@/components/ui";
import { CatTile, type Cat } from "@/components/cat";
import { BloatCard } from "@/components/today/bloat-card";
import { savedToast } from "@/lib/client/feedback";
import { useLoad, useSave } from "@/lib/client/hooks";
import { rememberOpener, returnFocus } from "@/lib/client/nav";
import { addDays, diffDays, formatClock, formatDate, isDate, localParts, weekday } from "@/lib/time";
import type { State } from "@/components/today/types";
import { EndSheet, LogBloatingSheet, OngoingSheet, StillHappeningSheet } from "@/components/today/bloating";
import { MealSheet } from "@/components/today/meal";
import { ActivitySheet, BowelSheet, ExerciseSheet } from "@/components/today/activity";
import { ProToday } from "@/components/today/pro";
import { question, tagLabel } from "@/lib/registry";
import { SmoothList } from "@/components/glide";
import type { DayData } from "../day/[date]/day";

const DayDetailContent = dynamic(() => import("../day/[date]/day").then((module) => module.DayDetailContent), { loading: () => <Loading what="Loading diary entries" /> });

function PastDay({ date }: { date: string }) {
  // Start the read as soon as a date is selected, alongside the editor bundle.
  const load = useLoad<DayData>(`/v1/days/${date}`);
  return <DayDetailContent date={date} load={load} embedded />;
}

type SheetName = null | "choose" | "log" | "ongoing" | "end" | "end-earlier" | "still" | "meal" | "activity" | "exercise" | "bowel";

const CONSENT_QUESTION = { health_data: "CN-02", wellness_ack: "CN-03" } as const;

/** D33: the app was renamed, so the two sentences that name it are confirmed again once. Logging is never blocked. */
function Reconfirm({ due, onDone }: { due: Array<keyof typeof CONSENT_QUESTION>; onDone: () => void }) {
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const save = useSave();
  const all = due.every((t) => ticks[t]);
  const confirm = async () => {
    const back = rememberOpener();
    const ok = await save.run("POST", "/v1/consents/reconfirm", { types: due });
    if (ok) { onDone(); returnFocus(back); }
  };
  return (
    <Card as="section" aria-labelledby="reconfirm" className="flex flex-col gap-4 border-brand">
      <div className="flex flex-col gap-1">
        <h2 id="reconfirm" className="t-title">Bloat is now Bloat Buddy</h2>
        <p className="text-ink-muted">The app has a new name. Please confirm {due.length === 1 ? "this sentence" : "these sentences"} with the new name. Nothing else has changed.</p>
      </div>
      {due.map((t) => (
        <label key={t} className="flex items-start gap-3 rounded-md border border-line bg-surface p-4">
          <input type="checkbox" className="mt-0.5 h-6 w-6 shrink-0 accent-(--brand)" checked={!!ticks[t]} onChange={(e) => setTicks((x) => ({ ...x, [t]: e.target.checked }))} />
          <span>{question(CONSENT_QUESTION[t]).prompt}</span>
        </label>
      ))}
      <Button data-focus-key="today-reconfirm" disabled={!all || save.saving} onClick={confirm}>{save.saving ? "Saving…" : "Confirm"}</Button>
      <SaveStatus state={save.state === "saved" ? "idle" : save.state} error={save.error} onCheck={async () => { if ((await save.check()).ok) onDone(); }} />
    </Card>
  );
}

type HistoryDay = { date: string; status: string; score: number | null; highest_logged: number | null; meals?: number; episodes?: number };

/** A day mark on the fixed score ramp: confirmed score, dashed highest logged, "?" for no score. */
function DayMark({ d, today }: { d: HistoryDay | null; today: boolean }) {
  // Today: a ring, filled with a dot once anything is logged (it fills in, 250ms; at once with reduce motion).
  if (today) return <span aria-hidden className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-brand/60">{d && (d.status !== "UNKNOWN" || (d.meals ?? 0) > 0 || (d.episodes ?? 0) > 0) && <span className="week-fill h-2.5 w-2.5 rounded-full bg-brand" />}</span>;
  // Before the account began there is nothing to know: an empty ring, not a "?".
  if (!d) return <span aria-hidden className="h-6 w-6 rounded-full border-[1.5px] border-edge" />;
  if (d.status === "UNKNOWN") return <span aria-hidden className="inline-flex h-6 w-6 items-center justify-center rounded-full border-[1.5px] border-dashed border-ink-faint/70 bg-surface text-[0.6875rem] font-semibold text-ink-faint">?</span>;
  if (d.score !== null && (d.status === "CONFIRMED" || d.status === "LATE")) return <ScoreBadge size="xs" value={d.score} />;
  return <span aria-hidden className="inline-flex h-6 w-6 items-center justify-center rounded-full border-[1.5px] border-dashed border-ink-faint bg-surface text-[0.6875rem] font-semibold tabular">{d.highest_logged ?? "?"}</span>;
}

const dateHref = (date: string, today: string) => date === today ? "/today" : `/today?date=${date}`;

function WeekStrip({ state, selected, select, oldest }: { state: State; selected: string; select: (date: string) => void; oldest: string }) {
  const { today, profile } = state;
  const strip = useRef<HTMLOListElement>(null);
  // Overlapping windows leave room to scroll on either side of the selected date.
  const pagesBack = Math.floor(diffDays(today.date, selected) / 14);
  const end = addDays(today.date, -Math.max(0, pagesBack - 1) * 14);
  const start = addDays(today.date, -((pagesBack + 2) * 14 - 1));
  const dates = Array.from({ length: diffDays(end, start) + 1 }, (_, i) => addDays(start, i)).filter((date) => date >= oldest);
  const overview = state.today_overview;
  const byDate = new Map((overview?.days ?? []).filter((d) => !overview?.started || d.date >= overview.started).map((d) => [d.date, d]));

  useEffect(() => {
    const viewport = strip.current;
    const item = viewport?.querySelector<HTMLElement>('[aria-current="date"]');
    if (!viewport || !item) return;
    const reveal = () => {
      const outer = viewport.getBoundingClientRect(), inner = item.getBoundingClientRect();
      if (inner.left < outer.left || inner.right > outer.right) {
        viewport.scrollLeft += inner.left - outer.left - (outer.width - inner.width) / 2;
      }
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [selected, start, end]);

  return (
    <nav aria-label="This week" className="min-w-0 rounded-lg border border-line/80 bg-surface/40 px-2 py-1.5">
      <div className="flex min-w-0 items-center gap-1">
        <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full disabled:opacity-40" aria-label="Previous day" disabled={selected <= oldest} onClick={() => select(addDays(selected, -1))}><ChevronLeft aria-hidden size={20} /></button>
        <ol ref={strip} className="flex min-w-0 grow gap-1 overflow-x-auto py-1" onKeyDown={(event) => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
          event.preventDefault();
          const focused = (event.target as HTMLElement).closest<HTMLElement>("[data-date]")?.dataset.date ?? selected;
          const target = event.key === "Home" ? dates[0]! : event.key === "End" ? dates[dates.length - 1]! : addDays(focused, event.key === "ArrowLeft" ? -1 : 1);
          strip.current?.querySelector<HTMLElement>(`[data-date="${target}"]`)?.focus();
        }}>
          {dates.map((date) => {
            const isToday = date === today.date;
            const d = byDate.get(date) ?? null;
            const spoken = `${formatDate(date, profile.date_format)}${isToday ? ", today" : d && d.score !== null && (d.status === "CONFIRMED" || d.status === "LATE") ? `, Bloat Score ${d.score}` : d?.status === "PROVISIONAL" ? `, highest logged ${d.highest_logged ?? "unknown"}, not confirmed` : d ? ", no score" : ""}`;
            return (
              <li key={date} className="shrink-0">
                <Link href={dateHref(date, today.date)} prefetch={false} scroll={false} onNavigate={(event) => { event.preventDefault(); if (date !== selected) select(date); }} data-date={date} aria-label={spoken} aria-current={date === selected ? "date" : undefined} data-press
                  tabIndex={date === selected ? 0 : -1}
                  className={cx("flex w-11 flex-col items-center gap-1 rounded-[22px] py-1.5 text-ink no-underline focus-visible:outline-offset-[-2px]", date === selected && "bg-surface shadow-lift ring-1 ring-inset ring-brand")}>
                  <span aria-hidden className="text-[0.6875rem] font-semibold text-ink-faint">{WEEKDAY_SHORT[weekday(date)]}</span>
                  <span aria-hidden className={cx("text-[0.875rem] font-semibold tabular", date === selected && "text-brand-text")}>{Number(date.slice(8))}</span>
                  <DayMark d={d} today={isToday} />
                </Link>
              </li>
            );
          })}
        </ol>
        <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full disabled:opacity-40" aria-label="Next day" disabled={selected >= today.date} onClick={() => select(addDays(selected, 1))}><ChevronRight aria-hidden size={20} /></button>
      </div>
      {selected !== today.date && <Link href="/today" scroll={false} onNavigate={(event) => { event.preventDefault(); select(today.date); }} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold">Back to Today</Link>}
    </nav>
  );
}
const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const daypartOf = (zone: string) => { const h = localParts(Date.now(), zone).h; return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"; };

/** A quick-log tile (design v3): a tinted category tile and a short word. The spoken name says what it does. */
function LogTile({ label, name, cat, onClick, hint }: { label: string; name: string; cat: Cat; onClick: () => void; hint?: string }) {
  return (
    <button type="button" aria-label={name} onClick={onClick}
      className="flex flex-col items-center gap-2 rounded-[18px] bg-surface px-1 pb-2.5 pt-3 text-[0.8125rem] font-semibold text-ink shadow-card hover:bg-subtle">
      <CatTile cat={cat} size={40} />{label}{hint && <span className="-mt-1.5 t-caption">{hint}</span>}
    </button>
  );
}

// Screen 15. A personal daily home (design v3, D43): greeting, the last seven days, the bloating card with the
// day ribbon, quick logging, today's timeline and what is useful next. Never a confirmed score for today.
export function Today() {
  const router = useRouter();
  const params = useSearchParams();
  const { data: state, error, loading, reload } = useLoad<State>("/v1/me/state");
  const [sheet, setSheetState] = useState<SheetName>(null);
  const [stillDismissed, setStillDismissed] = useState(false);
  const [change, setChange] = useState<string | null>(null);
  const prev = useRef<State | null>(null);
  const setSheet = (s: SheetName) => setSheetState(s);
  const savedThen = (text: string) => () => { savedToast(text); reload(); };
  const none = useSave();
  const wantLog = params.get("log");

  useEffect(() => { if (state && !state.onboarded) router.replace("/setup"); }, [state, router]);
  // The log button opens /today?log=1 (Log bloating) or ?log=choose (the chooser). Tidy the address FIRST, then
  // open: the sheet's own history step then sits on /today, so the phone's Back closes it and the next Back
  // leaves Today (interface review of 28 Nov 2026).
  const [logPending, setLogPending] = useState<string | null>(null);
  if (wantLog && state?.onboarded && !logPending) setLogPending(wantLog);
  useEffect(() => { if (wantLog && logPending) router.replace("/today", { scroll: false }); }, [wantLog, logPending, router]);
  if (!wantLog && logPending && state) {
    setLogPending(null);
    setSheetState(logPending === "choose" ? "choose" : state.open_episode ? "ongoing" : "log");
  }
  // "What changed": after a save, the card says it in words for a few seconds (design v3).
  useEffect(() => {
    if (!state) return;
    const p = prev.current;
    prev.current = state;
    if (!p) return;
    const fmt = (iso: string) => formatClock(Date.parse(iso), state.profile.time_zone, state.profile.units);
    const a = p.open_episode, b = state.open_episode;
    let text: string | null = null;
    if (!a && b && b.samples.length) text = `Strength ${b.samples[0]!.strength} logged at ${fmt(b.started_at)}.`;
    else if (a && b && a.id === b.id && b.samples.length > a.samples.length) {
      const before = a.samples[a.samples.length - 1]?.strength, now = b.samples[b.samples.length - 1]!;
      text = before === now.strength ? `Strength still ${now.strength} at ${fmt(now.observed_at)}.` : `Strength ${before} → ${now.strength} at ${fmt(now.observed_at)}.`;
    } else if (a && !b) {
      const ended = state.timeline.find((t) => t.kind === "episode" && t.id === a.id);
      text = ended?.ended_at ? `Ended at ${fmt(ended.ended_at)}. Highest logged ${state.today.highest_logged ?? ended.strongest ?? "–"}.` : "Bloating ended.";
    }
    if (text) { setChange(text); const t = window.setTimeout(() => setChange(null), 7000); return () => window.clearTimeout(t); }
  }, [state]);

  if (loading && !state) return <Screen title="Today" width="wide"><Loading what="Loading today" /></Screen>;
  if (error && !state) return <Screen title="Today" width="wide"><ErrorState error={error} onRetry={reload} /></Screen>;
  if (!state || !state.onboarded) return null;

  const { today, profile, open_episode: ep } = state;
  const oldest = addDays(today.date, -3650);
  const requested = params.get("date");
  const selected = requested && isDate(requested) && requested >= oldest && requested <= today.date ? requested : today.date;
  const viewingToday = selected === today.date;
  const selectDate = (date: string) => window.history.pushState(null, "", dateHref(date, today.date));
  const sheetProps = { state, onSaved: reload };
  const open: SheetName = sheet ?? (viewingToday && ep?.ask_still_happening && !stillDismissed ? "still" : null);
  const close = (o: boolean) => { if (!o) { if (open === "still") setStillDismissed(true); setSheet(null); } };
  const keepEye = profile.logging_mode === "keep_an_eye";
  const pro = state.plan === "pro";
  const off = new Set(state.unavailable ?? []);
  const { progress } = state;
  const confirmed = Math.min(progress.confirmed_days, progress.confirmed_needed);
  const name = profile.preferred_name?.trim() || null;
  const part = daypartOf(profile.time_zone);
  const sky = part === "morning" ? "var(--sky-morning)" : part === "afternoon" ? "var(--sky-day)" : "var(--sky-evening)";
  const avg = state.today_overview?.seven_day_average ?? null;

  const head = (
    <header className="-mx-4 -mt-5 flex flex-col gap-3 px-4 pb-1 pt-5 md:mx-0 md:mt-0 md:rounded-lg md:px-6 md:pt-6" style={{ background: `linear-gradient(180deg, ${sky} 0%, var(--ground) 100%)` }}>
      <div className="flex items-center justify-between gap-3">
        <Link href="/me" aria-label="You: your profile" data-press className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand text-[1.0625rem] font-bold text-on-brand no-underline shadow-card">{name ? name.slice(0, 1).toUpperCase() : <UserRound size={20} strokeWidth={2} aria-hidden />}</Link>
        <Link href="/history" aria-label="Calendar" data-press className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink-muted no-underline shadow-card"><CalendarDays size={20} strokeWidth={1.9} aria-hidden /></Link>
      </div>
      <div className="greet">
        <h1 className="t-greeting">{viewingToday ? (name ? `Hey, ${name}` : "Hey there") : formatDate(selected, profile.date_format)}</h1>
        {viewingToday && <p className="text-[0.9375rem] text-ink-muted">Good {part}. {formatDate(today.date, profile.date_format)}{state.pro?.phase ? ` · ${state.pro.phase.label}` : ""}</p>}
      </div>
      <WeekStrip state={state} selected={selected} select={selectDate} oldest={oldest} />
    </header>
  );

  const log = (
    <section aria-labelledby="add-title" className="flex flex-col gap-2">
      <h2 id="add-title" className="t-section px-1">Add to today</h2>
      <div className={cx("grid gap-2", pro ? "grid-cols-4" : "grid-cols-3")}>
        <LogTile label="Bloating" name={ep ? "Bloating now" : "Log bloating"} cat="bloat" onClick={() => setSheet(ep ? "ongoing" : "log")} />
        <LogTile label="Meal" name={keepEye ? "Add meal (optional)" : "Add meal"} cat="meal" onClick={() => setSheet("meal")} hint={keepEye ? "Optional" : undefined} />
        <LogTile label="Activity" name="Add activity" cat="move" onClick={() => setSheet("activity")} />
        {pro && <LogTile label="Bowel" name="Log bowel movement" cat="bowel" onClick={() => setSheet("bowel")} />}
      </div>
      {keepEye && (
        <Card className="flex flex-col gap-1">
          <Label>Keeping an eye on</Label>
          <p>{profile.watched_groups.map(tagLabel).join(" · ")}</p>
          <Caption>Tomorrow&apos;s review asks whether you had each of these. Meals are optional.</Caption>
        </Card>
      )}
    </section>
  );

  const timeline = state.timeline.length > 0 && (
    <section aria-labelledby="so-far" className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between px-1"><h2 id="so-far" className="t-section">Today so far</h2>{state.timeline.length > 0 && <Link href={`/day/${today.date}`} className="text-[0.9375rem] font-semibold text-brand-text no-underline">Edit today&apos;s entries</Link>}</div>
      <SmoothList className="@container relative flex flex-col gap-2">
          {state.timeline.map((t) => (
            // At 200% zoom or larger text the time goes above its card, so nothing runs off the screen.
            <li key={`${t.kind}-${t.id}`} className="flex items-center gap-3 @max-[20rem]:flex-col @max-[20rem]:items-stretch @max-[20rem]:gap-1">
              <span className="w-[3.25rem] shrink-0 text-right text-[0.8125rem] font-semibold text-ink-muted tabular @max-[20rem]:w-auto @max-[20rem]:text-left">{t.at ? formatClock(Date.parse(t.at), profile.time_zone, profile.units) : "Today"}</span>
              <div className="flex min-h-[3.5rem] min-w-0 grow flex-wrap items-center gap-3 rounded-[16px] bg-surface px-3.5 py-2.5 shadow-card [overflow-wrap:anywhere]">
                <CatTile cat={t.kind === "episode" ? "bloat" : t.kind === "meal" ? "meal" : "move"} />
                <div className="min-w-0 grow">
                  <p className="font-semibold leading-5">{t.kind === "episode" ? `Bloating${t.open ? ", ongoing" : ""}` : t.text}</p>
                  <p className="t-caption">{t.kind === "episode" ? `Strength ${(t.samples ?? []).map((x) => x.strength).join(" → ") || t.strongest || "–"}${t.ended_at ? ` · until ${formatClock(Date.parse(t.ended_at), profile.time_zone, profile.units)}` : ""}` : t.kind === "meal" ? "Meal" : "Activity"}</p>
                </div>
                {t.kind === "episode" && <ScoreBadge size="sm" value={t.strongest ?? null} label={t.strongest ? `Strongest ${t.strongest}` : "No strength"} />}
              </div>
            </li>
          ))}
      </SmoothList>
    </section>
  );

  const forYou = (
    <section aria-labelledby="for-you" className="flex flex-col gap-2">
      <h2 id="for-you" className="t-section px-1">For you</h2>
      <Link href="/history" data-press className="flex min-h-[3.5rem] items-center gap-3 rounded-[16px] bg-surface px-3.5 py-2.5 text-ink no-underline shadow-card">
        <CatTile cat="review" />
        <span className="min-w-0 grow"><span className="block font-semibold">This week</span><span className="block t-caption">{avg ? (avg.available ? `7-day average ${avg.value} on ${avg.days} confirmed days` : `${avg.days} of ${avg.days + (avg.needed ?? 0)} confirmed days needed for a 7-day average`) : "Your days and Bloat Scores"}</span></span>
        <ChevronRight size={18} aria-hidden className="shrink-0 text-ink-faint" />
      </Link>
      {pro ? <ProToday state={state} onChanged={reload} /> : (
        <section aria-labelledby="first-patterns" className="flex flex-col gap-3 rounded-lg bg-brand-tint p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h3 id="first-patterns" className="font-semibold text-brand-text">Your first patterns</h3>
            <span className="text-sm font-semibold text-brand-text tabular">{confirmed} of {progress.confirmed_needed} confirmed days</span>
          </div>
          <div aria-hidden className="h-2 overflow-hidden rounded-pill bg-surface"><div className="h-full rounded-pill bg-brand" style={{ width: `${Math.round((confirmed / Math.max(1, progress.confirmed_needed)) * 100)}%` }} /></div>

          <Caption>A confirmed day is one where your morning review covers the whole day. <Link href="/upgrade">What Pro adds</Link></Caption>
        </section>
      )}
    </section>
  );

  const card = (
    <BloatCard state={state} change={change} none={none} onLog={() => setSheet("log")} onOngoing={() => setSheet("ongoing")} onEnd={() => setSheet("end")}
      onNone={async () => {
        const back = rememberOpener();
        const ok = await none.run("POST", `/v1/days/${today.date}/no-bloating-so-far`);
        if (ok) { savedToast("Noted: no bloating so far today."); reload(); returnFocus(back); }
      }}
      onNoneCheck={async () => { if ((await none.check()).ok) { savedToast("Noted: no bloating so far today."); reload(); } }} />
  );

  return (
    <Screen title="" width="wide" bare>
      {state.paused && <Card><p className="t-body-strong">Pro is paused</p><Caption>Your records are kept and free logging keeps working. <Link href="/me">Resume in You</Link></Caption></Card>}
      {!!state.consents_due?.length && <Reconfirm due={state.consents_due} onDone={() => { savedToast("Confirmed. Thank you."); reload(); }} />}
      <div className={cx("grid grid-cols-1 items-start gap-5", viewingToday && "lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-7")}>
        <div className="flex min-w-0 flex-col gap-5">{head}{viewingToday ? <>{card}{log}{timeline}</> : <PastDay key={selected} date={selected} />}</div>
        {viewingToday && <aside className="flex flex-col gap-5 lg:pt-6">{forYou}</aside>}
      </div>

      {/* Sheets are mounted only while open, so each one starts with a clean form. */}
      {open === "choose" && (
        <Sheet open onOpenChange={close} title="What do you want to log?">
          <div className="grid grid-cols-2 gap-2">
            {([["bloat", ep ? "Bloating now" : "Bloating", ep ? "ongoing" : "log"], ["meal", "Meal", "meal"], ["move", "Activity", "activity"], ...(pro ? [["bowel", "Bowel movement", "bowel"], ["exercise", "Exercise", "exercise"]] : [])] as Array<[Cat, string, SheetName]>)
              .filter(([, , k]) => !(k === "exercise" && off.has("exercise_log")))
              .map(([cat, label, k]) => (
                <button key={label} type="button" onClick={() => setSheet(k)} className="flex items-center gap-3 rounded-[18px] bg-subtle p-3 text-left font-semibold text-ink hover:bg-line"><CatTile cat={cat} />{label}</button>
              ))}
          </div>
        </Sheet>
      )}
      {open === "log" && <LogBloatingSheet open onOpenChange={close} {...sheetProps} onSaved={savedThen("Bloating saved.")} />}
      {open === "ongoing" && <OngoingSheet open onOpenChange={close} {...sheetProps} onEnd={(earlier) => setSheet(earlier ? "end-earlier" : "end")} />}
      {(open === "end" || open === "end-earlier") && <EndSheet open earlier={open === "end-earlier"} onOpenChange={close} {...sheetProps} />}
      {open === "still" && <StillHappeningSheet open onOpenChange={close} {...sheetProps} onEnd={() => { setStillDismissed(true); setSheet("end-earlier"); }} />}
      {open === "meal" && <MealSheet open onOpenChange={close} {...sheetProps} onSaved={(t) => savedThen(t)()} />}
      {open === "activity" && <ActivitySheet open onOpenChange={close} {...sheetProps} onSaved={savedThen("Activity saved.")} onExercise={() => setSheet("exercise")} />}
      {open === "exercise" && <ExerciseSheet open onOpenChange={close} {...sheetProps} onSaved={savedThen("Exercise saved.")} />}
      {open === "bowel" && <BowelSheet open onOpenChange={close} {...sheetProps} onSaved={savedThen("Bowel movement saved.")} />}
    </Screen>
  );
}
