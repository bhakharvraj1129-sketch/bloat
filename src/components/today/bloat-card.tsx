"use client";
// Today's bloating card (design v3, D43). States: nothing logged, no bloating so far, ongoing, strength changed,
// ended, and a review due for yesterday. Highest logged stays apart from the Bloat Score, which the next
// morning's review sets. Saves are only shown as saved after the server answers (SaveStatus, toasts).
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { Button, Caption, Card, SaveStatus, cx } from "@/components/ui";
import { CatTile } from "@/components/cat";
import { formatClock, formatDuration } from "@/lib/time";
import { useNow, type SaveState } from "@/lib/client/hooks";
import type { ApiFailure } from "@/lib/client/api";
import type { State } from "./types";
import { DayRibbon, type RibbonEpisode } from "./ribbon";

type NoneSave = { state: SaveState; error: ApiFailure | null; saving: boolean };

function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "brand" }) {
  return <span className={cx("inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-[0.8125rem] font-semibold", tone === "brand" ? "bg-brand-tint text-brand-text" : "bg-subtle text-ink-muted")}>{children}</span>;
}

export function BloatCard({ state, change, none, onLog, onOngoing, onEnd, onNone, onNoneCheck }: {
  state: State; change: string | null; none: NoneSave; onLog: () => void; onOngoing: () => void; onEnd: () => void; onNone: () => void; onNoneCheck: () => void;
}) {
  const { today, profile, open_episode: ep } = state;
  const clockNow = useNow(); // ticks, so "Ongoing · 55 min" and the ribbon's Now move on by themselves
  const clock = (iso: string) => formatClock(Date.parse(iso), profile.time_zone, profile.units);
  const episodes = state.timeline.filter((t) => t.kind === "episode");
  const last = episodes[episodes.length - 1] ?? null;
  const kind = ep ? (ep.samples.length > 1 ? "changed" : "ongoing") : episodes.length ? "ended" : today.provisional_zero ? "none" : "nothing";
  const highest = today.highest_logged;
  const ribbon: RibbonEpisode[] = episodes.filter((e) => e.at).map((e) => ({
    start: Date.parse(e.at!), end: e.ended_at ? Date.parse(e.ended_at) : null,
    samples: (e.samples ?? []).map((s) => ({ at: Date.parse(s.observed_at), strength: s.strength })),
  }));
  const meals = state.timeline.filter((t) => t.kind === "meal" && t.at).map((t) => Date.parse(t.at!));
  const acts = state.timeline.filter((t) => t.kind === "activity" && t.at).map((t) => Date.parse(t.at!));
  const now = ep ? ep.samples[ep.samples.length - 1]?.strength ?? ep.current_strength : null;
  const chip = kind === "nothing" ? <Pill>Nothing logged yet</Pill>
    : kind === "none" ? <Pill tone="brand">No bloating so far</Pill>
    : kind === "ended" ? <Pill>{last?.ended_at ? `Ended ${clock(last.ended_at)}` : "Ended"}</Pill>
    : <Pill tone="brand"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />Ongoing · {formatDuration(clockNow - Date.parse(ep!.started_at))}</Pill>;

  return (
    <Card as="section" aria-labelledby="feeling" className="flex flex-col gap-4 p-4 md:p-5" >
      {state.pending_review && (
        <Link href={`/review/${state.pending_review.date}`} data-press className="flex items-center gap-3 rounded-[16px] bg-pattern-tint p-3 text-ink no-underline">
          <CatTile cat="review" size={40} />
          <span className="min-w-0 grow"><span className="block font-semibold">Review yesterday</span><span className="block t-caption">A few quick questions set your Bloat Score{state.pending_review.highest_logged !== null ? `. Highest logged: ${state.pending_review.highest_logged}` : ""}</span></span>
          <ChevronRight size={18} aria-hidden className="shrink-0" />
        </Link>
      )}
      <div className="flex items-center justify-between gap-2">
        <h2 id="feeling" className="t-section">Bloating today</h2>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={kind} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>{chip}</motion.span>
        </AnimatePresence>
      </div>

      {/* The day ribbon is the standout: the whole day at a glance, first and large. */}
      <DayRibbon episodes={ribbon} meals={meals} activities={acts} now={clockNow} zone={profile.time_zone} units={profile.units} label="Today" height={112} noBloatingAt={kind === "none" && today.no_bloating_at ? Date.parse(today.no_bloating_at) : null} />

      {/* Three figures, never confused: the strength now, the highest logged today (a number you logged), and the
          Bloat Score, which only the next morning's review sets, so Today shows it as words in a dashed box. */}
      {(kind === "ongoing" || kind === "changed") && ep && (
        <div className="@container"><div className="grid grid-cols-2 gap-2 @max-[17rem]:grid-cols-1">
          <button type="button" data-focus-key="today-bloating" onClick={onOngoing} aria-label={`Bloating ongoing since ${clock(ep.started_at)}, strength ${now ?? "unknown"}. Open`}
            className="flex flex-col items-start gap-0.5 rounded-[16px] bg-brand-tint p-3 text-left text-ink" data-press>
            <span className="text-[0.75rem] font-semibold text-brand-text">Strength now</span>
            <span className="flex items-baseline gap-1"><span className="font-display text-[2rem] font-bold leading-none tabular">{now ?? "–"}</span><span className="text-[0.8125rem] font-semibold text-ink-faint">/ 10</span></span>
            <span className="text-[0.75rem] text-ink-muted">since {clock(ep.started_at)}</span>
          </button>
          <div className="flex flex-col items-start gap-0.5 rounded-[16px] bg-subtle p-3">
            <span className="text-[0.75rem] font-semibold text-ink-muted">Highest so far</span>
            <span className="font-display text-[2rem] font-bold leading-none tabular">{highest ?? "–"}</span>
            <span className="text-[0.75rem] text-ink-muted">logged today</span>
          </div>
          <BloatScoreTile />
        </div></div>
      )}
      {kind === "ended" && (
        <div className="@container"><div className="grid grid-cols-2 gap-2 @max-[17rem]:grid-cols-1">
          <div className="flex flex-col items-start gap-0.5 rounded-[16px] bg-subtle p-3">
            <span className="text-[0.75rem] font-semibold text-ink-muted">Highest logged so far</span>
            <span className="flex items-baseline gap-1" role="img" aria-label={`${highest ?? 0} out of 10`}><span className="font-display text-[2rem] font-bold leading-none tabular">{highest ?? "–"}</span><span className="text-[0.8125rem] font-semibold text-ink-faint">/ 10</span></span>
          </div>
          <div className="flex flex-col items-start gap-0.5 rounded-[16px] bg-subtle p-3">
            <span className="text-[0.75rem] font-semibold text-ink-muted">{today.episodes === 1 ? "Episode" : "Episodes"}</span>
            <span className="font-display text-[2rem] font-bold leading-none tabular">{today.episodes}</span>
            <span className="text-[0.75rem] text-ink-muted">{formatDuration(today.duration_ms)}</span>
          </div>
          <BloatScoreTile />
        </div></div>
      )}
      {kind === "nothing" && <p className="text-ink-muted">Nothing logged yet today. How is your tummy right now? Days without bloating count too.</p>}
      {kind === "none" && <p className="text-ink-muted">Noted for today. If it starts later, log it here.</p>}

      <AnimatePresence initial={false}>
        {change && (
          <motion.p key={change} role="status" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden rounded-[12px] bg-brand-tint px-3 py-2 text-[0.875rem] font-medium">{change}</motion.p>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {kind === "nothing" && (
          <>
            <Button full={false} className="sm:flex-1" data-focus-key="today-bloating" onClick={onLog}>I feel bloated</Button>
            <Button full={false} className="sm:flex-1" variant="secondary" data-focus-key="today-bloating" disabled={none.saving} onClick={onNone}>{none.saving ? "Saving…" : "No bloating so far today"}</Button>
          </>
        )}
        {kind === "none" && <Button data-focus-key="today-bloating" onClick={onLog}>I feel bloated</Button>}
        {(kind === "ongoing" || kind === "changed") && (
          <>
            {/* Side by side, as in the design; they stack only when the words don't fit (zoom, larger text). */}
            <div className="flex flex-wrap gap-2">
              <Button full={false} className="min-w-fit flex-1" onClick={onOngoing}>Change strength</Button>
              <Button full={false} className="min-w-fit flex-1" variant="secondary" onClick={onEnd}>It&apos;s gone</Button>
            </div>
          </>
        )}
        {kind === "ended" && (
          <>
            <Button full={false} className="sm:flex-1" variant="secondary" data-focus-key="today-bloating" onClick={onLog}>I feel bloated again</Button>
            <Link href={`/day/${today.date}`} className="inline-flex min-h-12 items-center justify-center rounded-pill px-4 font-semibold text-brand-text no-underline hover:bg-brand-tint">Edit times</Link>
          </>
        )}
      </div>
      {kind === "nothing" && <SaveStatus state={none.state === "saved" ? "idle" : none.state} error={none.error} onCheck={onNoneCheck} />}
      {kind !== "nothing" && kind !== "none" && <Caption>Tomorrow morning, a short review sets today&apos;s Bloat Score.</Caption>}
    </Card>
  );
}

/** The Bloat Score is never a number on Today: the next morning's review sets it. Dashed, in words. */
function BloatScoreTile() {
  return (
    <div className="col-span-full flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 rounded-[16px] border-[1.5px] border-dashed border-control px-3 py-2.5">
      <span className="text-[0.8125rem] font-semibold text-ink-muted">Bloat Score</span>
      <span className="text-[0.875rem] text-ink"><b className="font-semibold">Set tomorrow</b> by the morning review</span>
    </div>
  );
}
