"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button, Caption, Card, ErrorState, Loading, SaveStatus, ScoreBadge, Screen, cx } from "@/components/ui";
import { CatTile } from "@/components/cat";
import { TodayCard } from "@/components/today/today-card";
import { LayoutGroup } from "motion/react";
import * as m from "motion/react-m";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { savedToast } from "@/lib/client/feedback";
import { rememberOpener, returnFocus } from "@/lib/client/nav";
import { highlightDiaryEntry, useDiaryLog, useDiarySave } from "@/lib/client/diary-log";
import { SELECTION_SPRING } from "@/lib/motion";
import { useDateRail } from "@/lib/client/date-rail";
import { useLoad, useNow, useSave } from "@/lib/client/hooks";
import { addDays, diffDays, formatClock, formatDate, isDate, weekday } from "@/lib/time";
import type { State } from "@/components/today/types";
import { RemindersCard } from "@/components/today/reminders-card";
import { question, tagLabel } from "@/lib/registry";
import type { DayData } from "../day/[date]/day";

const DayRibbon = dynamic(() => import("@/components/today/ribbon").then((module) => module.DayRibbon), { loading: () => null });
const ProToday = dynamic(() => import("@/components/today/pro").then((module) => module.ProToday));
const DayDetailContent = dynamic(() => import("../day/[date]/day").then((module) => module.DayDetailContent), { loading: () => <Loading what="Loading diary entries" /> });

function PastDay({ date }: { date: string }) {
  // Start the read as soon as a date is selected, alongside the editor bundle.
  const load = useLoad<DayData>(`/v1/days/${date}`);
  const selected = load.data?.date === date ? load.data : null;
  return <>
    {selected && <p className="past-diary-score">
      <span>Daily Bloat Score</span>
      <strong>{selected.score !== null && (selected.status === "CONFIRMED" || selected.status === "LATE") ? `${selected.score} / 10` : "No confirmed score"}</strong>
    </p>}
    <DayDetailContent date={date} load={load} embedded compact />
  </>;
}

function TodayRibbon({ state }: { state: State }) {
  const { today, profile, timeline } = state;
  const now = useNow();
  return (
    <DayRibbon date={today.date} hide={false} inCard label="Today" zone={profile.time_zone} units={profile.units}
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
                  {date === selected && <m.span className="diary-week-marker" layoutId={reduced ? undefined : "diary-week-marker"} transition={SELECTION_SPRING} aria-hidden/>}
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
  const openLog = useDiaryLog();
  const stillDismissed = useRef<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [pastRefresh, setPastRefresh] = useState(0);
  const wantLog = params.get("log");
  const requestedDate = params.get("date");

  useEffect(() => {
    if (state && !state.onboarded) router.replace("/setup");
  }, [state, router]);
  useEffect(() => {
    if (!wantLog || !state?.onboarded) return;
    const clean = new URL(window.location.href);
    if (!clean.searchParams.has("log")) return;
    clean.searchParams.delete("log");
    window.history.replaceState(window.history.state, "", clean);
    openLog(wantLog === "1" ? state.open_episode && !requestedDate ? "ongoing" : "log" : "choose", requestedDate);
  }, [wantLog, requestedDate, state?.onboarded, state?.open_episode, openLog]);
  useEffect(() => {
    const episode = state?.open_episode;
    if (!wantLog && (!requestedDate || requestedDate === state?.today?.date) && episode?.ask_still_happening && stillDismissed.current !== episode.id) {
      stillDismissed.current = episode.id;
      openLog("still");
    }
  }, [openLog, requestedDate, state?.open_episode, state?.today?.date, wantLog]);
  useDiarySave(({ id }) => {
    reload();
    setPastRefresh(n => n + 1);
    if (id) highlightDiaryEntry(id);
  });
  if (loading && !state) return <Screen title="Today" width="wide"><Loading what="Loading today" /></Screen>;
  if (error && !state) return <Screen title="Today" width="wide"><ErrorState error={error} onRetry={reload} /></Screen>;
  if (!state || !state.onboarded) return null;

  const { today, profile } = state;
  const oldest = addDays(today.date, -3650);
  const requested = params.get("date");
  const selected = requested && isDate(requested) && requested >= oldest && requested <= today.date ? requested : today.date;
  const viewingToday = selected === today.date;
  const selectDate = (date: string) => window.history.pushState(null, "", dateHref(date, today.date));
  const pro = state.plan === "pro";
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

  return (
    <Screen title="" width="wide" bare>
      {state.paused && <Card><p className="t-body-strong">Pro is paused</p><Caption>Your records are kept and free logging keeps working. <Link href="/me/plan">Resume in Plan</Link></Caption></Card>}
      {!!state.consents_due?.length && <Reconfirm due={state.consents_due} onDone={() => { savedToast("Confirmed. Thank you."); reload(); }} />}
      <div className="workspace-canvas today-page">
        <div className="diary-week">
          {/* Full redesign (9 Dec 2026): title and greeting share one line, so the card's actions sit higher. */}
          <div className="diary-week-head">
            <h1>Today</h1>{name && <p className="diary-greeting">Hi, {name}</p>}
          </div>
          <WeekStrip state={state} selected={selected} select={selectDate} oldest={oldest} />
          {!viewingToday && <m.div key={selected} className="diary-week-feed" initial={{opacity:reduced?1:.45}} animate={{opacity:1}} transition={{duration:reduced?0:.18}}>
            <h2 className="workspace-serif">{formatDate(selected, profile.date_format)} diary</h2>
            <PastDay key={pastRefresh} date={selected} />
          </m.div>}
        </div>
        {viewingToday && <>
          {/* Today pass (8 Dec 2026): one card answers what is happening now, what has changed today and what
              to do next, with the day ribbon at its centre. The day's entries follow it. */}
          <TodayCard state={state} ribbon={<TodayRibbon state={state} />} />
          <RemindersCard key={state.today.date} due={state.reminders_due ?? []} date={state.today.date} reviewDate={state.pending_review?.date ?? null} />
          {state.pending_review && <Link href={`/review/${state.pending_review.date}`} className="today-review-link">
            <span>Review yesterday</span><span aria-hidden className="text-ink-muted">{formatDate(state.pending_review.date, profile.date_format)}</span>
          </Link>}
          <div className="diary-week today-entries"><div className="diary-week-feed">{timeline}</div></div>
          {(pro || profile.logging_mode === "keep_an_eye") && <details className="journal-evidence" onToggle={(event) => setDetailsOpen(event.currentTarget.open)}>
            <summary>Day details</summary>
            <div className="flex flex-col gap-4 pb-4">
              {profile.logging_mode === "keep_an_eye" && <Caption>Watching {profile.watched_groups.map(tagLabel).join(", ")}.</Caption>}
              {pro && detailsOpen && <ProToday state={state} onChanged={reload} />}
            </div>
          </details>}
        </>}
      </div>

    </Screen>
  );
}
