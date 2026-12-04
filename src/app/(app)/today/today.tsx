"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Plus, ChevronRight, Droplets } from "lucide-react";
import { Button, Caption, Card, ErrorState, Loading, SaveStatus, ScoreBadge, Screen, Sheet, cx } from "@/components/ui";
import { CatTile, type Cat } from "@/components/cat";
import { BloatCard } from "@/components/today/bloat-card";
import { LayoutGroup, animate } from "motion/react";
import * as m from "motion/react-m";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { savedToast } from "@/lib/client/feedback";
import { rememberOpener, returnFocus } from "@/lib/client/nav";
import { useDateRail } from "@/lib/client/date-rail";
import { useLoad, useNow, useSave } from "@/lib/client/hooks";
import { addDays, diffDays, formatClock, formatDate, isDate, weekday } from "@/lib/time";
import type { State } from "@/components/today/types";
import { question, tagLabel } from "@/lib/registry";
import type { DayData } from "../day/[date]/day";

const LogBloatingSheet = dynamic(() => import("@/components/today/bloating").then((module) => module.LogBloatingSheet));
const OngoingSheet = dynamic(() => import("@/components/today/bloating").then((module) => module.OngoingSheet));
const EndSheet = dynamic(() => import("@/components/today/bloating").then((module) => module.EndSheet));
const StillHappeningSheet = dynamic(() => import("@/components/today/bloating").then((module) => module.StillHappeningSheet));
const MealSheet = dynamic(() => import("@/components/today/meal").then((module) => module.MealSheet));
const ActivitySheet = dynamic(() => import("@/components/today/activity").then((module) => module.ActivitySheet));
const BowelSheet = dynamic(() => import("@/components/today/activity").then((module) => module.BowelSheet));
const ExerciseSheet = dynamic(() => import("@/components/today/activity").then((module) => module.ExerciseSheet));
const DayRibbon = dynamic(() => import("@/components/today/ribbon").then((module) => module.DayRibbon), { loading: () => null });
const ProToday = dynamic(() => import("@/components/today/pro").then((module) => module.ProToday));
const DayDetailContent = dynamic(() => import("../day/[date]/day").then((module) => module.DayDetailContent), { loading: () => <Loading what="Loading diary entries" /> });

function PastDay({ date }: { date: string }) {
  // Start the read as soon as a date is selected, alongside the editor bundle.
  const load = useLoad<DayData>(`/v1/days/${date}`);
  return <DayDetailContent date={date} load={load} embedded compact />;
}

function TodayRibbon({ state }: { state: State }) {
  const { today, profile, timeline } = state;
  const now = useNow();
  return (
    <DayRibbon date={today.date} hide={false} label="Today" zone={profile.time_zone} units={profile.units}
      now={now} noBloatingAt={today.provisional_zero && today.no_bloating_at ? Date.parse(today.no_bloating_at) : null}
      episodes={timeline.flatMap((entry) => entry.kind === "episode" && entry.at ? [{
        start: Date.parse(entry.at), end: entry.ended_at ? Date.parse(entry.ended_at) : null, open: entry.open === true,
        samples: (entry.samples ?? []).map((sample) => ({ at: Date.parse(sample.observed_at), strength: sample.strength })),
      }] : [])}
      meals={timeline.flatMap((entry) => entry.kind === "meal" && entry.at ? [Date.parse(entry.at)] : [])}
      activities={timeline.flatMap((entry) => entry.kind === "activity" && entry.at ? [Date.parse(entry.at)] : [])}
    />
  );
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
  const reduced = useReduceMotion();
  const rail = useDateRail();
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
    <LayoutGroup><nav aria-label="This week" className="journal-date-strip min-w-0 px-1 py-1.5">
      <div className="diary-week-nav">
        <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full disabled:opacity-40" aria-label="Previous day" disabled={selected <= oldest} onClick={() => select(addDays(selected, -1))}><ChevronLeft aria-hidden size={20} /></button>
        <time dateTime={selected}>{formatDate(selected, profile.date_format)}</time>
        <ol ref={strip} {...rail} className="date-rail flex min-w-0 grow gap-1 overflow-x-auto overscroll-x-contain py-1" onKeyDown={(event) => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
          event.preventDefault();
          const focused = (event.target as HTMLElement).closest<HTMLElement>("[data-date]")?.dataset.date ?? selected;
          const target = event.key === "Home" ? dates[0]! : event.key === "End" ? dates[dates.length - 1]! : addDays(focused, event.key === "ArrowLeft" ? -1 : 1);
          const viewport = strip.current;
          const link = viewport?.querySelector<HTMLElement>(`[data-date="${target}"]`);
          if (!viewport || !link) return;
          select(target);
          link.focus({ preventScroll: true });
          const outer = viewport.getBoundingClientRect();
          const inner = link.getBoundingClientRect();
          if (inner.left < outer.left) viewport.scrollLeft += inner.left - outer.left;
          if (inner.right > outer.right) viewport.scrollLeft += inner.right - outer.right;
        }}>
          {dates.map((date) => {
            const isToday = date === today.date;
            const d = byDate.get(date) ?? null;
            const spoken = `${formatDate(date, profile.date_format)}${isToday ? ", today" : d && d.score !== null && (d.status === "CONFIRMED" || d.status === "LATE") ? `, Bloat Score ${d.score}` : d?.status === "PROVISIONAL" ? `, highest logged ${d.highest_logged ?? "unknown"}, not confirmed` : d ? ", no score" : ""}`;
            return (
              <li key={date} className="shrink-0">
                <Link href={dateHref(date, today.date)} prefetch={false} scroll={false} onNavigate={(event) => { event.preventDefault(); if (date !== selected) select(date); }} data-date={date} aria-label={spoken} aria-current={date === selected ? "date" : undefined} data-press
                  tabIndex={date === selected ? 0 : -1}
                  className="diary-week-date flex w-11 flex-col items-center gap-1 py-1.5 text-ink no-underline focus-visible:outline-offset-[-2px]">
                  {date === selected && <m.span className="diary-week-marker" layoutId="diary-week-marker" transition={{duration:reduced?0:.2}} aria-hidden/>}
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
    </nav></LayoutGroup>
  );
}
const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function Today() {
  const router = useRouter();
  const params = useSearchParams();
  const { data: state, error, loading, reload } = useLoad<State>("/v1/me/state");
  const reduced = useReduceMotion();
  const [arrival,setArrival] = useState<string | null>(null);
  const [sheet, setSheetState] = useState<SheetName>(null);
  const [stillDismissed, setStillDismissed] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [logDate, setLogDate] = useState<string | null>(null);
  const [pastRefresh, setPastRefresh] = useState(0);
  const entryContext = useLoad<{ date: string; entry_zone: string }>(logDate ? `/v1/days/${logDate}` : null);
  const setSheet = (s: SheetName) => setSheetState(s);
  const savedThen = (text: string) => () => { savedToast(text); reload(); if (logDate) setPastRefresh((n) => n + 1); };
  const none = useSave();
  const wantLog = params.get("log");

  useEffect(() => { if (state && !state.onboarded) router.replace("/setup"); }, [state, router]);
  // The log button opens /today?log=1 (Log bloating) or ?log=choose (the chooser). Tidy the address FIRST, then
  // open: the sheet's own history step then sits on /today, so the phone's Back closes it and the next Back
  // leaves Today (interface review of 28 Nov 2026).
  const [logPending, setLogPending] = useState<{ kind: string; date: string | null; href: string } | null>(null);
  if (wantLog && state?.onboarded && !logPending) {
    const requestedDate = params.get("date");
    const date = wantLog === "day" && requestedDate && isDate(requestedDate) && requestedDate < state.today.date && requestedDate >= addDays(state.today.date, -3650) ? requestedDate : null;
    setLogPending({ kind: wantLog, date, href: dateHref(date ?? state.today.date, state.today.date) });
  }
  useEffect(() => { if (wantLog && logPending) router.replace(logPending.href, { scroll: false }); }, [wantLog, logPending, router]);
  if (!wantLog && logPending && state) {
    setLogPending(null);
    setLogDate(logPending.date);
    setSheetState(logPending.kind === "choose" || logPending.kind === "day" ? "choose" : state.open_episode ? "ongoing" : "log");
  }
  useEffect(() => {
    if (!arrival) return;
    let tries = 0, frame = 0;
    const reveal = () => {
      const row = document.querySelector<HTMLElement>("[data-diary-entry='" + CSS.escape(arrival) + "']");
      if (row) {
        if (!reduced) animate(row, { opacity: [.38, 1], transform: ["translateY(7px)", "translateY(0px)"] }, { duration: .26 });
        setArrival(null);
      }
      else if (++tries < 150) frame = requestAnimationFrame(reveal);
    };
    frame = requestAnimationFrame(reveal);
    return () => cancelAnimationFrame(frame);
  }, [arrival, reduced]);
  if (loading && !state) return <Screen title="Today" width="wide"><Loading what="Loading today" /></Screen>;
  if (error && !state) return <Screen title="Today" width="wide"><ErrorState error={error} onRetry={reload} /></Screen>;
  if (!state || !state.onboarded) return null;

  const { today, profile, open_episode: ep } = state;
  const oldest = addDays(today.date, -3650);
  const requested = params.get("date");
  const selected = requested && isDate(requested) && requested >= oldest && requested <= today.date ? requested : today.date;
  const viewingToday = selected === today.date;
  const selectDate = (date: string) => window.history.pushState(null, "", dateHref(date, today.date));
  const entryDay = logDate && entryContext.data?.date === logDate ? { date: logDate, zone: entryContext.data.entry_zone } : undefined;
  const sheetProps = { state, onSaved: reload, entryDay };
  const open: SheetName = sheet ?? (viewingToday && ep?.ask_still_happening && !stillDismissed ? "still" : null);
  const close = (o: boolean) => { if (!o) { if (open === "still") setStillDismissed(true); setSheet(null); setLogDate(null); } };
  const pro = state.plan === "pro";
  const off = new Set(state.unavailable ?? []);
  const name = profile.preferred_name?.trim() || null;

  const timeline = (
    <section aria-labelledby="so-far" className="workspace-ledger">
      <div className="flex flex-wrap items-center justify-between gap-x-2"><h2 id="so-far" className="workspace-serif">Today’s entries</h2>{state.timeline.length > 0 && <Link href={`/day/${today.date}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-text">Edit today&apos;s entries</Link>}</div>
      {state.timeline.length === 0 ? <Caption className="py-3">Nothing logged today.</Caption> : <ol className="@container journal-timeline">
          {[...state.timeline].sort((a,b)=>(a.at ?? "\uffff").localeCompare(b.at ?? "\uffff")).map((t) => (
            // At 200% zoom or larger text the time goes above its card, so nothing runs off the screen.
            <li key={`${t.kind}-${t.id}`} className="ledger-line" data-diary-entry={t.id}>
              <span className="ledger-time">{t.at ? formatClock(Date.parse(t.at), profile.time_zone, profile.units) : "Time not recorded"}</span>
              <div className="flex min-w-0 grow flex-wrap items-center gap-2 [overflow-wrap:anywhere]">
                <CatTile cat={t.kind === "episode" ? "bloat" : t.kind === "meal" ? "meal" : t.kind === "bowel" ? "bowel" : "move"} />
                <div className="min-w-0 grow">
                  <p className="font-semibold leading-5">{t.kind === "episode" ? `Bloating${t.open ? ", ongoing" : ""}` : t.text}</p>
                  <p className="t-caption">{t.kind === "episode" ? `Strength ${(t.samples ?? []).map((x) => x.strength).join(" → ") || (t.strongest ?? "–")}${t.ended_at ? ` · until ${formatClock(Date.parse(t.ended_at), profile.time_zone, profile.units)}` : ""}` : t.kind === "meal" ? "Meal" : t.kind === "exercise" ? `Exercise · ${t.minutes} min` : t.kind === "bowel" ? null : t.kind === "action" ? t.followup ? "Follow-up" : "What I tried" : "Activity"}</p>
                </div>
                {t.kind === "episode" && <ScoreBadge size="sm" value={t.strongest ?? null} label={t.strongest != null ? `Strongest ${t.strongest}` : "No strength"} />}
              </div>
            </li>
          ))}
      </ol>}
    </section>
  );

  const saveNoBloating = async () => {
    if (await none.run("POST", `/v1/days/${today.date}/no-bloating-so-far`)) {
      savedToast("Noted: no bloating so far today.");
      setSheet(null);
      reload();
    }
  };

  return (
    <Screen title="" width="wide" bare>
      {state.paused && <Card><p className="t-body-strong">Pro is paused</p><Caption>Your records are kept and free logging keeps working. <Link href="/me/plan">Resume in Plan</Link></Caption></Card>}
      {!!state.consents_due?.length && <Reconfirm due={state.consents_due} onDone={() => { savedToast("Confirmed. Thank you."); reload(); }} />}
      <div className="workspace-canvas">
        <div className="diary-week">
          <div className="diary-week-head">
            <div>{name && <p className="diary-greeting">Hi, {name}</p>}<h1>Today</h1></div>
            <Button full={false} data-focus-key="today-bloating" aria-label="Log" onClick={() => {setLogDate(viewingToday ? null : selected); setSheet("choose");}}><Plus size={17} aria-hidden />Log</Button>
          </div>
          <WeekStrip state={state} selected={selected} select={selectDate} oldest={oldest} />
          <div className="diary-current"><BloatCard state={state} /><Button variant="secondary" full={false} onClick={() => setSheet(ep ? "ongoing" : "log")}>{viewingToday ? "Log bloating" : "Log bloating today"}</Button></div>
          <m.div key={selected} className="diary-week-feed" initial={{opacity:reduced?1:.45}} animate={{opacity:1}} transition={{duration:reduced?0:.18}}>
            {viewingToday ? timeline : <>
              <h2 className="workspace-serif">{formatDate(selected, profile.date_format)} diary</h2>
              <PastDay key={pastRefresh} date={selected} />
            </>}
          </m.div>
        </div>
        {viewingToday && <>
          {state.pending_review && <Link href={`/review/${state.pending_review.date}`} className="inline-flex min-h-11 items-center self-start font-semibold">Review yesterday</Link>}
          <details className="journal-evidence" onToggle={(event) => setDetailsOpen(event.currentTarget.open)}>
            <summary>Day details</summary>
            <div className="flex flex-col gap-4 pb-4">
              <section aria-labelledby="day-summary" className="flex flex-col gap-1">
                <h2 id="day-summary" className="t-section">Day summary</h2>
                <Caption>Bloat Score is set in the daily review.</Caption>
                {today.highest_logged !== null && <Caption>Highest strength recorded: {today.highest_logged} / 10</Caption>}
                {profile.logging_mode === "keep_an_eye" && <Caption>Watching {profile.watched_groups.map(tagLabel).join(", ")}.</Caption>}
              </section>
              {detailsOpen && <TodayRibbon state={state} />}
              {pro && detailsOpen && <ProToday state={state} onChanged={reload} />}
            </div>
          </details>
        </>}
      </div>

      {/* Sheets are mounted only while open, so each one starts with a clean form. */}
      {open === "choose" && (
        <Sheet open onOpenChange={close} title="What do you want to log?">
          <Caption>{logDate ? "Add entry for" : "Log for today ·"} {formatDate(logDate ?? today.date, profile.date_format)}</Caption>
          {logDate && !entryDay ? entryContext.error ? <ErrorState error={entryContext.error} onRetry={entryContext.reload} /> : <Loading /> : <>
          <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
            {([["bloat", ep ? "Bloating now" : today.episodes ? "I feel bloated again" : "Bloating", ep ? "ongoing" : "log"], ["meal", "Meal", "meal"], ["move", "Activity", "activity"], ...(pro ? [["bowel", "Bowel movement", "bowel"], ["exercise", "Exercise", "exercise"]] : [])] as Array<[Cat, string, SheetName]>)
              .filter(([, , k]) => !(k === "exercise" && off.has("exercise_log")) && !(logDate && k === "ongoing"))
              .map(([cat, label, k]) => (
                <button key={label} type="button" onClick={() => setSheet(k)} className="flex min-h-16 min-w-0 items-center gap-2 rounded-md border border-line bg-subtle p-3 text-left font-semibold text-ink hover:border-control hover:bg-surface"><CatTile cat={cat} />{label}</button>
              ))}
            {!logDate && state.cycle_context && !off.has("cycle_logging") && (
              <Link href="/periods" className="flex min-h-16 min-w-0 items-center gap-2 rounded-md border border-line bg-subtle p-3 font-semibold text-ink no-underline hover:border-control hover:bg-surface">
                <span className="grid size-11 shrink-0 place-items-center rounded-sm bg-pattern-tint text-pattern"><Droplets size={20} aria-hidden /></span>Period
              </Link>
            )}
          </div>
          {!logDate && !ep && !today.provisional_zero && today.episodes === 0 && <>
            <Button variant="secondary" disabled={none.saving || none.state === "unknown"} onClick={saveNoBloating}>No bloating so far today</Button>
            <SaveStatus state={none.state} error={none.error} onCheck={async () => {
              if ((await none.check()).ok) { savedToast("Noted: no bloating so far today."); setSheet(null); reload(); }
            }} />
          </>}
          </>}
        </Sheet>
      )}
      {open === "log" && <LogBloatingSheet open onOpenChange={close} {...sheetProps} onSaved={savedThen("Bloating saved.")} />}
      {open === "ongoing" && <OngoingSheet open onOpenChange={close} {...sheetProps} onEnd={(earlier) => setSheet(earlier ? "end-earlier" : "end")} />}
      {(open === "end" || open === "end-earlier") && <EndSheet open earlier={open === "end-earlier"} onOpenChange={close} {...sheetProps} />}
      {open === "still" && <StillHappeningSheet open onOpenChange={close} {...sheetProps} onEnd={() => { setStillDismissed(true); setSheet("end-earlier"); }} />}
      {open === "meal" && <MealSheet open onOpenChange={close} {...sheetProps} onSaved={(t,id) => { if (id) setArrival(id); savedThen(t)(); }} />}
      {open === "activity" && <ActivitySheet open onOpenChange={close} {...sheetProps} onSaved={savedThen("Activity saved.")} onExercise={() => { setLogDate(logDate); setSheet("exercise"); }} />}
      {open === "exercise" && <ExerciseSheet open onOpenChange={close} {...sheetProps} onSaved={savedThen("Exercise saved.")} />}
      {open === "bowel" && <BowelSheet open onOpenChange={close} {...sheetProps} onSaved={savedThen("Bowel movement saved.")} />}
    </Screen>
  );
}
