"use client";
// Today's one card (Today pass, 8 Dec 2026). It answers three questions, in this order:
//   1. What is happening now?   the current strength (large), or what the day's record says when nothing is open
//   2. What has changed today?  the day ribbon at the centre, with its key in words (meals, activities, readings)
//   3. What can I do next?      the actions that fit the moment: during an episode Change strength and It's gone;
//                               on an empty day the logging actions come first, before anything else
// Only figures the server works out are shown (strength readings, the day's highest, times). The day's highest is
// a small supporting line, so a number equal to the current strength never gets the same weight. Unknown stays
// unknown: no strength is ever shown for a record without one, and an end that was not logged is never made up.
import type { ReactNode } from "react";
import * as m from "motion/react-m";
import { Button, SaveStatus } from "@/components/ui";
import { CatTile, type Cat } from "@/components/cat";
import { formatClock } from "@/lib/time";
import { notifyDiarySave, useDiaryLog, type LogKind } from "@/lib/client/diary-log";
import { useSave } from "@/lib/client/hooks";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { savedToast } from "@/lib/client/feedback";
import type { State } from "./types";

type Reading = { strength: number; observed_at: string };
const latest = (samples: Reading[]) => samples.reduce<Reading | undefined>((previous, reading) =>
  !previous || Date.parse(reading.observed_at) > Date.parse(previous.observed_at) ? reading : previous, undefined);

type Mode = "ongoing" | "zero" | "ended" | "recorded" | "waiting" | "empty";

export function TodayCard({ state, ribbon }: { state: State; ribbon: ReactNode }) {
  const { today, profile, open_episode: ep, timeline } = state;
  const openLog = useDiaryLog();
  const reduce = useReduceMotion();
  const none = useSave();
  const clock = (at: string) => formatClock(Date.parse(at), profile.time_zone, profile.units);
  const episodes = timeline.filter((entry) => entry.kind === "episode").sort((a, b) => (a.at ?? "").localeCompare(b.at ?? ""));
  const last = episodes.at(-1);
  const reading = ep ? latest(ep.samples) : undefined;
  const mode: Mode = ep ? "ongoing" : today.provisional_zero ? "zero" : last ? (last.ended_at ? "ended" : "recorded")
    : timeline.length > 0 ? "waiting" : "empty";
  const startedAt = ep?.started_at ?? last?.at ?? null;

  // "No bloating so far" is a logging action of its own: it records a known zero, so it is never assumed.
  async function noBloating() {
    if (await none.run("POST", `/v1/days/${today.date}/no-bloating-so-far`)) {
      savedToast("Noted: no bloating so far today.");
      notifyDiarySave({ date: today.date });
    }
  }
  const tile = (cat: Cat, label: string, kind: LogKind, focusKey?: string, lead = false) => (
    <button key={label} type="button" data-press data-focus-key={focusKey} data-lead={lead || undefined} onClick={() => openLog(kind)}
      className="today-tile flex min-h-14 min-w-0 select-none items-center gap-2 rounded-md border border-line bg-surface p-2.5 text-left font-semibold text-ink [overflow-wrap:anywhere] hover:border-control">
      <CatTile cat={cat} size={30} />{label}
    </button>
  );

  // 1. Now.
  const now = mode === "ongoing" ? (
    <div className="today-now">
      <div className="flex min-w-0 flex-col">
        <span className="t-caption font-semibold">Strength now</span>
        {reading
          ? <m.strong key={reading.observed_at} className="today-reading" initial={reduce ? false : { opacity: 0.35 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : 0.15 }}>
              {reading.strength}<small> / 10</small></m.strong>
          : <strong className="today-reading-words">Not recorded</strong>}
      </div>
      <div className="today-now-facts">
        {startedAt && <p>Started {ep?.start_precision === "approximate" ? "about " : ""}<time dateTime={startedAt}>{clock(startedAt)}</time></p>}
        {/* Only when it adds something: a first reading logged at the start would repeat the same time. */}
        {reading && (!startedAt || clock(reading.observed_at) !== clock(startedAt)) && <p>Last reading <time dateTime={reading.observed_at}>{clock(reading.observed_at)}</time></p>}
      </div>
    </div>
  ) : mode === "zero" ? (
    <div className="today-now">
      <div className="flex min-w-0 flex-col">
        <span className="t-caption font-semibold">No bloating so far</span>
        <strong className="today-reading">0<small> / 10</small></strong>
      </div>
      {today.no_bloating_at && <div className="today-now-facts"><p>Noted at <time dateTime={today.no_bloating_at}>{clock(today.no_bloating_at)}</time></p></div>}
    </div>
  ) : mode === "ended" || mode === "recorded" ? (
    <div className="today-now">
      <div className="flex min-w-0 flex-col">
        <span className="t-caption font-semibold">Last episode</span>
        <strong className="today-reading-words">{mode === "ended" ? <>Ended at <time dateTime={last!.ended_at!}>{clock(last!.ended_at!)}</time></> : "Episode recorded"}</strong>
      </div>
      {startedAt && <div className="today-now-facts"><p>Started {clock(startedAt)}</p>{mode === "recorded" && <p>End time not logged</p>}</div>}
    </div>
  ) : (
    <div className="today-now">
      <div className="flex min-w-0 flex-col">
        <strong className="today-reading-words">No bloating entry yet.</strong>
        <span className="t-caption">{mode === "empty" ? "Nothing logged today. Start with how you feel, or what you ate." : "Log how you feel now, or that there has been none."}</span>
      </div>
    </div>
  );

  // 3. Next.
  const actions = mode === "ongoing" ? (
    <div className="today-actions">
      <Button full={false} data-focus-key="today-bloating" onClick={() => openLog("strength")}>Change strength</Button>
      <Button full={false} variant="secondary" onClick={() => openLog("end")}>It&apos;s gone</Button>
    </div>
  ) : mode === "empty" || mode === "waiting" ? (
    <div className="today-tiles">
      {tile("bloat", "Log bloating", "log", "today-bloating", true)}
      {tile("meal", "Add meal", "meal")}
      {tile("move", "Add activity", "activity")}
      <button type="button" data-press disabled={none.saving || none.state === "unknown"} onClick={noBloating}
        className="today-tile flex min-h-14 min-w-0 select-none items-center gap-2 rounded-md border border-dashed border-edge bg-subtle p-2.5 text-left font-semibold text-ink [overflow-wrap:anywhere] hover:border-control disabled:opacity-60">
        <CatTile cat="none" size={30} />{none.saving ? "Saving…" : "No bloating so far"}
      </button>
    </div>
  ) : (
    <div className="today-actions">
      <Button full={false} data-focus-key="today-bloating" onClick={() => openLog("log")}>{mode === "zero" ? "I feel bloated" : "I feel bloated again"}</Button>
      <Button full={false} variant="secondary" onClick={() => openLog("meal")}>Add meal</Button>
    </div>
  );

  const supporting = (
    <p className="today-support">
      {today.highest_logged !== null && mode !== "zero" && <span>Highest today <b className="tabular">{today.highest_logged}</b><span className="sr-only">.</span></span>}
      <span>Bloat Score: set tomorrow</span>
    </p>
  );

  return (
    <section aria-labelledby="feeling" className="today-card" data-mode={mode}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 id="feeling" className="today-card-title">Bloating now</h2>
        {mode === "ongoing" && <span className="today-pill" data-tone="live"><span aria-hidden className="today-pill-dot" />Ongoing</span>}
      </div>
      <div role="status">{now}</div>
      {/* Empty day: the logging actions lead, before the (still empty) day. */}
      {mode === "empty" && actions}
      {(mode === "empty" || mode === "waiting") && none.state !== "idle" && none.state !== "saved" && <SaveStatus state={none.state} error={none.error}
        onCheck={async () => { if ((await none.check()).ok) { savedToast("Noted: no bloating so far today."); notifyDiarySave({ date: today.date }); } }} />}
      {/* A genuinely empty day has nothing to draw: no blank ribbon and no zero counts, only the actions above.
          As soon as a meal or an activity is logged the ribbon comes back, with or without bloating. */}
      {mode !== "empty" && <div className="today-day">
        <p className="today-label">Today so far</p>
        {ribbon}
      </div>}
      {supporting}
      {mode !== "empty" && actions}
    </section>
  );
}
