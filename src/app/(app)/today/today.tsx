"use client";
// Today in the Silver design (redesign of 15 Dec 2026, DECISIONS.md choice 54). The reference's in-phone Today,
// built as a real screen on /v1/me/state: page head with the date and a round button, the score orb, the episode
// button that morphs between "I feel bloated" and "Bloating ongoing", the quick-log tiles, "Today so far" (newest
// first, rows slide in and out), then the review, experiment and menu cards. On a computer the orb and actions sit
// in a left column and the day's entries and cards in a right one (an adaptation; the reference is phone only).
//
// Rules kept from the previous Today: the orb shows the current strength during an episode and the highest logged
// strength otherwise, never the Bloat Score; unknown stays "–"; 0 appears only after "No bloating so far today";
// nothing here calculates a score. Logging opens the same sheets and API calls as before.
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup } from "motion/react";
import * as m from "motion/react-m";
import { DrawnCheck, ErrorState, Loading, SaveStatus, Screen, cx } from "@/components/ui";
import { Orb, SIcon } from "@/components/silver/art";
import { RemindersCard } from "@/components/today/reminders-card";
import type { State } from "@/components/today/types";
import { savedToast } from "@/lib/client/feedback";
import { rememberOpener, returnFocus } from "@/lib/client/nav";
import { highlightDiaryEntry, notifyDiarySave, useDiaryLog, useDiarySave, useInlineSaveConfirm, type LogKind } from "@/lib/client/diary-log";
import { useLoad, useSave } from "@/lib/client/hooks";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { DUR, EASE_OUT } from "@/lib/motion";
import { motion as choreo } from "@/lib/silver/motion";
import type { IconName } from "@/lib/silver/art";
import { addDays, formatClock, formatLongDate, isDate, weekdayName } from "@/lib/time";
import { question, tagLabel } from "@/lib/registry";
import type { DayData } from "../day/[date]/day";

const DayDetailContent = dynamic(() => import("../day/[date]/day").then((module) => module.DayDetailContent), { loading: () => <Loading what="Loading diary entries" /> });

function PastDay({ date }: { date: string }) {
  const load = useLoad<DayData>(`/v1/days/${date}`);
  const selected = load.data?.date === date ? load.data : null;
  return <>
    {selected && <p className="s-sm">Daily Bloat Score: <b className="text-ink">{selected.score !== null && (selected.status === "CONFIRMED" || selected.status === "LATE") ? `${selected.score} / 10` : "no confirmed score"}</b></p>}
    <DayDetailContent date={date} load={load} embedded compact />
  </>;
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
    <section aria-labelledby="reconfirm" className="s-card flex flex-col gap-3">
      <div>
        <h2 id="reconfirm" className="s-h4">Bloat is now Bloat Buddy</h2>
        <p className="s-sm">The app has a new name. Please confirm {due.length === 1 ? "this sentence" : "these sentences"} with the new name. Nothing else has changed.</p>
      </div>
      {due.map((t) => (
        <label key={t} className="flex items-start gap-3 rounded-[13px] border border-line bg-surface p-4">
          <input type="checkbox" className="mt-0.5 h-6 w-6 shrink-0 accent-(--brand)" checked={!!ticks[t]} onChange={(e) => setTicks((x) => ({ ...x, [t]: e.target.checked }))} />
          <span>{question(CONSENT_QUESTION[t]).prompt}</span>
        </label>
      ))}
      <button type="button" className="s-mainbtn s-black" data-focus-key="today-reconfirm" disabled={!all || save.saving} onClick={confirm}>{save.saving ? "Saving…" : "Confirm"}</button>
      <SaveStatus state={save.state === "saved" ? "idle" : save.state} error={save.error} onCheck={async () => { if ((await save.check()).ok) onDone(); }} />
    </section>
  );
}

type Entry = State["timeline"][number];
const ENTRY_ICON: Record<Entry["kind"], IconName> = { episode: "balloon", meal: "meal", activity: "activity", exercise: "exercise", bowel: "bowel", action: "health" };

function entryText(t: Entry, current: number | null) {
  if (t.kind === "episode") {
    const n = t.open ? current : t.strongest ?? null;
    return `Bloating${t.open ? ", ongoing" : ""}${n != null ? ` · ${n}/10` : ""}`;
  }
  if (t.kind === "exercise") return `${t.text}${t.minutes ? ` · ${t.minutes} min` : ""}`;
  if (t.kind === "action") return `${t.followup ? "Follow-up: " : ""}${t.text}`;
  return t.text;
}

/** The "Saving…" / "Saved" line beside "Today so far" (reference saveStatus): Saved fades out after 1650ms. */
function useSavedFlash() {
  const [shown, setShown] = useState<"saving" | "saved" | null>(null);
  const key = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const flash = useCallback((what: "saving" | "saved") => {
    const serial = ++key.current;
    setShown(what);
    if (what !== "saved") return;
    choreo.after(1650, () => {
      if (serial !== key.current) return;
      choreo.fx(box.current?.firstElementChild ?? null, [{ opacity: 1 }, { opacity: 0 }], 150);
      choreo.after(choreo.reduced() ? 0 : 145, () => { if (serial === key.current) setShown(null); });
    });
  }, []);
  const clear = useCallback(() => { key.current++; setShown(null); }, []);
  useLayoutEffect(() => { if (shown) choreo.fade(box.current?.firstElementChild ?? null, 150); }, [shown]);
  const node = (
    <div ref={box} className="s-status" role="status">
      {shown === "saving" && <span>Saving…</span>}
      {shown === "saved" && <span className="flex items-center gap-[5px]"><DrawnCheck size={16} />Saved</span>}
    </div>
  );
  return { flash, clear, node };
}

function EntryList({ state, date, current }: { state: State; date: string; current: number | null }) {
  const openLog = useDiaryLog();
  const reduced = useReduceMotion();
  const { profile } = state;
  const rows = [...state.timeline].sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));
  const t = { duration: reduced ? 0 : DUR.base, ease: EASE_OUT };
  if (!rows.length) return <p className="s-sm py-[13px]">Nothing logged today.</p>;
  return (
    <LayoutGroup>
      <ul id="entrylist" className="s-entrylist">
        <AnimatePresence initial={false}>
          {rows.map((row) => {
            const text = entryText(row, current);
            const time = row.at ? formatClock(Date.parse(row.at), profile.time_zone, profile.units) : "Time not recorded";
            const inner = <><span className="s-row">{<SIcon name={ENTRY_ICON[row.kind]} size={18} />}<span>{text}</span></span><small>{time}</small></>;
            return (
              <m.li key={`${row.kind}-${row.id}`} layout="position" data-diary-entry={row.id} className="s-trow-item" style={{ transformOrigin: "50% 0" }}
                initial={{ opacity: 0, x: -17 }} animate={{ opacity: 1, x: 0, scaleY: 1 }} exit={{ opacity: 0, scaleY: .1, transition: { duration: reduced ? 0 : .16, ease: EASE_OUT } }}
                transition={{ ...t, layout: t }}>
                {row.kind === "episode" && row.open
                  ? <button type="button" className="s-trow" onClick={() => openLog("ongoing", null, state)} aria-label={`${text}, started ${time}. Update or end it`}>{inner}</button>
                  : <Link href={`/day/${date}#entry-${row.id}`} className="s-trow" aria-label={`${text}, ${time}. Open in the day’s entries`}>{inner}</Link>}
              </m.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </LayoutGroup>
  );
}

/** The experiment check-in card (reference "Lunch break"): Yes, Partly or No saves at once. */
function ExperimentCard({ xp, onChanged }: { xp: NonNullable<NonNullable<State["pro"]>["experiment"]>; onChanged: () => void }) {
  const save = useSave();
  const answer = async (a: "yes" | "partly" | "no") => {
    const back = rememberOpener();
    if (await save.run("POST", `/v1/experiments/${xp.id}/days`, { answer: a })) { onChanged(); returnFocus(back); }
  };
  const phase = xp.phase === "ADDING_BACK" ? "Adding back" : xp.phase === "PAUSED" ? "Paused" : `Day ${xp.day} of ${xp.of}`;
  return (
    <section className="s-card" aria-labelledby="xp-title">
      <h2 id="xp-title" className="s-h4">{xp.name}</h2>
      <p className="s-sm">{phase}{xp.phase === "RUNNING" && !xp.answered_today ? ". Did you follow it today?" : ""}</p>
      {xp.phase === "RUNNING" && !xp.answered_today && <>
        <div className="s-chips" role="group" aria-label="Today’s answer">
          {(["yes", "partly", "no"] as const).map((a) => (
            <button key={a} type="button" className="s-chip" data-focus-key="today-experiment" disabled={save.saving} onClick={() => answer(a)}>
              <span>{a === "yes" ? "Yes" : a === "partly" ? "Partly" : "No"}</span>
            </button>
          ))}
        </div>
        <SaveStatus state={save.state === "saved" ? "idle" : save.state} error={save.error} onCheck={async () => { if ((await save.check()).ok) onChanged(); }} />
      </>}
      {xp.answered_today && <p className="s-sm mt-[13px]">Today’s answer is saved</p>}
    </section>
  );
}

function NextBestLog({ item, onChanged }: { item: { id: string; text: string }; onChanged: () => void }) {
  const dismiss = useSave();
  return (
    <section className="s-card" aria-labelledby="next-log">
      <h2 id="next-log" className="s-h4">Next best log</h2>
      <p className="s-sm">{item.text}</p>
      <button type="button" className="s-mainbtn s-white" data-focus-key="today-next-log" disabled={dismiss.saving} onClick={async () => {
        const back = rememberOpener();
        if (await dismiss.run("POST", "/v1/insights/suggestions/dismiss", { id: item.id })) { onChanged(); returnFocus(back); }
      }}>{dismiss.saving ? "Saving…" : "Not useful"}</button>
      <SaveStatus state={dismiss.state === "saved" ? "idle" : dismiss.state} error={dismiss.error} onCheck={async () => { if ((await dismiss.check()).ok) onChanged(); }} />
    </section>
  );
}

function MenuItem({ icon, name, note, href }: { icon: IconName; name: string; note?: string; href: string }) {
  return (
    <Link href={href} className="s-menuitem">
      <span className="s-row"><SIcon name={icon} size={18} />{name}</span>
      <span className="s-row">{note && <small>{note}</small>}<SIcon name="right" size={16} /></span>
    </Link>
  );
}

type Tile = { key: string; label: string; icon: IconName; kind?: LogKind; href?: string; locked?: boolean };

function TodayView({ state, reload }: { state: State; reload: () => void }) {
  const openLog = useDiaryLog();
  const none = useSave();
  const status = useSavedFlash();
  const { today, profile, open_episode: ep } = state;
  const pro = state.plan === "pro";
  const off = new Set(state.unavailable ?? []);
  const live = !!ep;
  const latest = ep?.samples.reduce<{ strength: number; observed_at: string } | undefined>((p, s) => !p || Date.parse(s.observed_at) > Date.parse(p.observed_at) ? s : p, undefined);
  const current = ep ? ep.current_strength ?? latest?.strength ?? null : null;
  const value = live ? current : today.highest_logged ?? (today.provisional_zero ? 0 : null);
  const caption = live ? (current == null ? "Current strength not recorded" : "Current strength")
    : today.highest_logged != null ? "Highest logged so far"
    : today.provisional_zero ? "No bloating so far" : today.episodes > 0 ? "No strength recorded" : "No bloating entry yet";

  useInlineSaveConfirm();
  const { flash } = status;
  useDiarySave(useCallback(() => flash("saved"), [flash]));

  // The episode button morphs when an episode starts or ends (reference morph()): it narrows slightly and its label
  // slides in from the side it is heading to. Not on first show, and not with reduce motion (fx checks that).
  const episode = useRef<HTMLButtonElement>(null);
  const wasLive = useRef(live);
  useLayoutEffect(() => {
    if (wasLive.current === live) return;
    wasLive.current = live;
    const b = episode.current;
    choreo.fx(b, [{ transform: "scaleX(.975)", opacity: .83 }, { transform: "none", opacity: 1 }]);
    choreo.fx(b?.firstElementChild ?? null, [{ transform: `translateX(${live ? 57 : -50}px)`, opacity: .5 }, { transform: "none", opacity: 1 }]);
  }, [live]);
  const cap = useRef<HTMLDivElement>(null);
  const lastCaption = useRef(caption);
  useLayoutEffect(() => {
    if (lastCaption.current === caption) return;
    lastCaption.current = caption;
    choreo.fade(cap.current, 150);
  }, [caption]);

  // The page rises in once and its rows and cards stagger in (reference page() and stagger()); data reloads do not
  // replay it.
  const page = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = page.current;
    if (!el) return;
    choreo.rise(el);
    choreo.stagger(Array.from(el.querySelectorAll(".s-trow, .s-card")));
  }, []);

  async function noBloating() {
    // The button goes once saved: focus moves to the episode button, which shares its focus key (T2).
    const back = rememberOpener();
    status.flash("saving");
    if (await none.run("POST", `/v1/days/${today.date}/no-bloating-so-far`)) { notifyDiarySave({ date: today.date }); returnFocus(back); }
    else status.clear();
  }

  const tiles: Tile[] = [
    { key: "meal", label: "Meal", icon: "meal", kind: "meal" },
    { key: "activity", label: "Activity", icon: "activity", kind: "activity" },
  ];
  if (!off.has("exercise_log")) tiles.push(pro ? { key: "exercise", label: "Exercise", icon: "exercise", kind: "exercise" } : { key: "exercise", label: "Exercise", icon: "exercise", href: "/upgrade", locked: true });
  tiles.push(pro ? { key: "bowel", label: "Bowel", icon: "bowel", kind: "bowel" } : { key: "bowel", label: "Bowel", icon: "bowel", href: "/upgrade", locked: true });
  if (state.periods_available) tiles.push({ key: "period", label: "Period", icon: "health", href: "/periods" });

  const review = state.pending_review;
  const xp = pro ? state.pro?.experiment ?? null : null;
  const card = pro && !off.has("daily_cards") ? state.pro?.card ?? null : null;
  const learn = !off.has("learn_library");
  const showNone = !ep && !today.provisional_zero && today.episodes === 0;

  return (
    <main ref={page} className="s-page s-today s-today-grid">
      <div className="s-today-main">
        <header className="s-phead">
          <div><h1>Today</h1><small>{formatLongDate(today.date, profile.date_format)}</small></div>
          {review
            ? <Link href={`/review/${review.date}`} className="s-round" aria-label="Review yesterday" title="Review yesterday"><SIcon name="history" /></Link>
            : <Link href="/history" className="s-round" aria-label="History" title="History"><SIcon name="history" /></Link>}
        </header>
        {state.paused && <section className="s-card mt-[19px]"><h2 className="s-h4">Pro is paused</h2><p className="s-sm">Your records are kept and free logging keeps working. <Link href="/me/plan" className="text-ink">Resume in Plan</Link></p></section>}
        {!!state.consents_due?.length && <div className="mt-[19px]"><Reconfirm due={state.consents_due} onDone={() => { savedToast("Confirmed. Thank you."); reload(); }} /></div>}
        {/* Named regions for screen readers (the previous Today's "Bloating now" and entries); no visible change. */}
        <section aria-label="Bloating now">
        <div className="s-heroscore">
          <Orb value={value} label={value == null ? caption : `${caption}: ${value} out of 10`} />
          <div ref={cap} className="s-scaption" aria-hidden="true">{caption}</div>
        </div>
        <button ref={episode} id="episode" type="button" data-focus-key="today-bloating" className={cx("s-mainbtn", live ? "s-live" : "s-black")}
          onClick={() => openLog(live ? "ongoing" : "log", null, state)}>
          {live
            ? <><span className="s-row"><SIcon name="balloon" />Bloating ongoing</span><SIcon name="right" /></>
            : <><SIcon name="plus" />I feel bloated</>}
        </button>
        </section>
        <div className="s-quick" style={{ ["--n" as string]: tiles.length }}>
          {tiles.map((tile) => tile.href
            ? <Link key={tile.key} href={tile.href} data-locked={tile.locked || undefined} aria-label={tile.locked ? `${tile.label}, a Pro feature` : undefined}>
                <i>{<SIcon name={tile.icon} />}{tile.locked && <span className="s-lock" aria-hidden="true"><SIcon name="lock" /></span>}</i>{tile.label}
              </Link>
            : <button key={tile.key} type="button" data-focus-key={`today-${tile.key}`} onClick={() => openLog(tile.kind, null, state)}><i>{<SIcon name={tile.icon} />}</i>{tile.label}</button>)}
        </div>
        {showNone && <div className="-mt-2 mb-[19px] text-center">
          <button type="button" className="s-plainlink" data-focus-key="today-bloating" disabled={none.saving || none.state === "unknown"} onClick={noBloating}>No bloating so far today</button>
          {(none.state === "error" || none.state === "unknown") && <SaveStatus state={none.state} error={none.error}
            onCheck={async () => { if ((await none.check()).ok) notifyDiarySave({ date: today.date }); }} />}
        </div>}
      </div>
      <div className="s-today-side">
        <section aria-labelledby="today-so-far">
          <div className="s-between"><h2 id="today-so-far" className="s-h4">Today so far</h2>{status.node}</div>
          <EntryList state={state} date={today.date} current={current} />
          {profile.logging_mode === "keep_an_eye" && <p className="s-sm mt-2">Watching {profile.watched_groups.map(tagLabel).join(", ")}.</p>}
        </section>
        <div className="s-gap">
          <RemindersCard key={today.date} due={state.reminders_due ?? []} date={today.date} reviewDate={review?.date ?? null} />
          {review && <section className="s-card" aria-labelledby="review-card">
            <h2 id="review-card" className="s-h4">Review yesterday</h2>
            <p className="s-sm">Confirm {weekdayName(review.date)}’s score when you’re ready.</p>
            <Link href={`/review/${review.date}`} className="s-mainbtn s-white">Review your day</Link>
          </section>}
          {xp && <ExperimentCard xp={xp} onChanged={reload} />}
          {pro && state.pro?.next_best_log && <NextBestLog item={state.pro.next_best_log} onChanged={reload} />}
          <nav aria-label="More for today">
            {xp && <MenuItem icon="experiment" name="View experiment" href={`/experiments/${xp.id}`} />}
            {card && <MenuItem icon="card" name="Today’s card" note={card.title} href="/cards" />}
            {learn && <MenuItem icon="learn" name="Learn" note={pro ? undefined : "Pro"} href={pro ? "/learn" : "/upgrade"} />}
          </nav>
        </div>
      </div>
    </main>
  );
}

export function Today() {
  const router = useRouter();
  const params = useSearchParams();
  const { data: state, error, loading, reload } = useLoad<State>("/v1/me/state");
  const openLog = useDiaryLog();
  const stillDismissed = useRef<string | null>(null);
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
  useDiarySave(useCallback(({ id }: { id?: string }) => {
    reload();
    setPastRefresh((n) => n + 1);
    if (id) highlightDiaryEntry(id);
  }, [reload]));
  if (loading && !state) return <Screen title="Today" width="wide"><Loading what="Loading today" /></Screen>;
  if (error && !state) return <Screen title="Today" width="wide"><ErrorState error={error} onRetry={reload} /></Screen>;
  if (!state || !state.onboarded) return null;

  const { today, profile } = state;
  const oldest = addDays(today.date, -3650);
  const selected = requestedDate && isDate(requestedDate) && requestedDate >= oldest && requestedDate < today.date ? requestedDate : null;
  if (selected) return (
    <main className="s-page s-screen">
      <header className="s-phead">
        <div><h1>{formatLongDate(selected, profile.date_format)}</h1><small>Diary</small></div>
        <Link href="/today" className="s-round" aria-label="Back to Today" title="Back to Today"><SIcon name="today" /></Link>
      </header>
      <PastDay key={pastRefresh} date={selected} />
    </main>
  );
  return <TodayView state={state} reload={reload} />;
}

