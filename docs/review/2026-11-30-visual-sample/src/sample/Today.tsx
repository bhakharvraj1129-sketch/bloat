import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, ChevronRight, Lightbulb, Plus, Sparkles } from "lucide-react";
import { cn } from "cn";
import { TODAY, addDays, dayNum, longDate, triggers, type Day, type Entry, type Scenario } from "../../../2026-11-30-prototype/src/data";
import { Button } from "../ui/button";
import { CatIcon, GroupLabel, Row, ScoreDot, SectionHead, tween, useSample } from "./parts";

type Props = {
  scenario: Scenario; days: Day[]; entries: Entry[]; fresh: string | null;
  openMeal: () => void; goPatterns: () => void; info: (what: string) => void; saved: (msg: string) => void;
};

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const weekday = (iso: string) => WEEKDAY[new Date(`${iso}T12:00:00Z`).getUTCDay()] ?? "";
const toMin = (t: string) => { const m = /^(\d{1,2}):(\d{2}) (am|pm)$/.exec(t); return m ? (Number(m[1]) % 12 + (m[3] === "pm" ? 12 : 0)) * 60 + Number(m[2]) : 0; };

/** Today in the Bevel Journal composition: a white header band with the week, then diary rows on grey. */
export function Today(p: Props) {
  const longToday = longDate(TODAY).replace(/^(\w+) /, "$1, ");
  return (
    <div className="pb-32">
      <header className="bg-card px-[18px] pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[27px] font-[700] leading-[32px] tracking-[-0.028em]">Today</h1>
            <p className="mt-0.5 text-[15px] font-medium text-ink-2">{longToday}</p>
          </div>
          <div className="flex items-center gap-2 pt-1.5">
            <Button variant="outline" onClick={p.goPatterns}
              className="press h-[32px] gap-1.5 rounded-[11px] border-edge bg-card px-3 text-[14.5px] font-semibold text-ink shadow-card hover:bg-fill active:translate-y-0">
              <Sparkles className="size-4 text-ink-2" aria-hidden />Patterns
            </Button>
            <Button variant="outline" size="icon" aria-label="History" onClick={() => p.info("History")}
              className="press size-[32px] rounded-[11px] border-edge bg-card text-ink-2 shadow-card hover:bg-fill active:translate-y-0">
              <CalendarDays className="size-[17px]" aria-hidden />
            </Button>
          </div>
        </div>
        <Week {...p} />
      </header>
      <div className="flex flex-col gap-7 px-[18px] pt-6">
        <Summary {...p} />
        <AddRows {...p} />
        <SoFar {...p} />
        <More {...p} />
      </div>
    </div>
  );
}

/** The week strip: weekday names between hairlines, then each day's mark. Today sits in a raised white capsule. */
function Week({ days, entries, info }: Props) {
  const dates = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6));
  const todayHigh = entries.filter((e) => e.kind === "bloating").reduce<number | null>((m, e) => Math.max(m ?? 0, e.strength ?? 0), null);
  return (
    <div className="-mx-[18px] mt-4">
      <div className="grid grid-cols-7 border-y border-hair py-[6px] text-center text-[12px] font-medium text-ink-3" aria-hidden>
        {dates.map((d) => <span key={d}>{weekday(d)}</span>)}
      </div>
      <div className="grid grid-cols-7 px-1 pb-3 pt-2">
        {dates.map((d) => {
          const day = days.find((x) => x.date === d);
          const isToday = d === TODAY;
          const mark = isToday
            ? (todayHigh !== null ? <ScoreDot value={todayHigh} kind="unconfirmed" /> : entries.length ? <ScoreDot value={null} /> : <ScoreDot value={null} kind="empty" />)
            : !day || day.status === "none" ? <ScoreDot value={null} kind="empty" />
              : day.status === "unconfirmed" ? <ScoreDot value={day.highest} kind="unconfirmed" /> : <ScoreDot value={day.score} />;
          return (
            <button key={d} type="button" onClick={() => info(`${longDate(d)} in History`)} aria-label={`${longDate(d)}${isToday ? ", today" : ""}`}
              className={cn("press mx-auto flex w-[44px] flex-col items-center gap-[6px] rounded-[22px] py-[7px]", isToday ? "bg-card shadow-lift" : "hover:bg-fill/70")}>
              <span className="text-[14px] font-semibold tnum text-ink">{dayNum(d)}</span>
              {mark}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** The day's summary leads (Oura's priority), in a compact tile. */
function Summary({ entries, info, saved }: Props) {
  const { reduce } = useSample();
  const bloats = entries.filter((e) => e.kind === "bloating");
  const highest = bloats.length ? Math.max(...bloats.map((b) => b.strength ?? 0)) : null;
  const [none, setNone] = useState<"idle" | "saving" | "done">("idle");
  return (
    <section aria-labelledby="sum" className="flex flex-col gap-3">
      <SectionHead id="sum" title={highest !== null ? "Bloating today" : "How are you feeling?"}
        desc={highest !== null || none === "done" ? "Tomorrow morning, a short review sets today's Bloat Score." : entries.length === 0 ? "Nothing logged yet today." : undefined} />
      <div className="rounded-[20px] bg-card p-4 shadow-card">
        {highest !== null && (
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[13.5px] font-semibold text-ink-2">Highest logged so far</p>
              <p className="mt-1" role="img" aria-label={`${highest} out of 10`}>
                <span className="text-[42px] font-[700] leading-none tracking-[-0.035em] tnum">{highest}</span>
                <span className="ml-1 text-[17px] font-medium text-ink-2">/ 10</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[15px] font-semibold">{bloats.length} {bloats.length === 1 ? "episode" : "episodes"} · 40 min</p>
              <p className="text-[13.5px] text-ink-2 tnum">1:40 to 2:20 pm</p>
            </div>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Button onClick={() => info("Log bloating")} className="press h-[48px] w-full rounded-[14px] bg-ink text-[15.5px] font-semibold text-white hover:bg-ink/90 active:translate-y-0">I feel bloated</Button>
          <AnimatePresence initial={false}>
            {highest === null && none !== "done" && (
              <motion.div exit={{ opacity: 0, height: 0 }} transition={tween(reduce)} className="overflow-hidden">
                <Button variant="outline" disabled={none === "saving"} aria-busy={none === "saving" || undefined}
                  onClick={() => { setNone("saving"); setTimeout(() => { setNone("done"); saved("Noted: no bloating so far today."); }, 900); }}
                  className="press h-[48px] w-full rounded-[14px] border-edge bg-card text-[15.5px] font-semibold text-ink hover:bg-fill active:translate-y-0">
                  {none === "saving" && <span className="spin size-4 rounded-full border-2 border-ink-3 border-t-transparent" aria-hidden />}
                  {none === "saving" ? "Saving…" : "No bloating so far today"}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/** Adding, in the reference's row style: each kind with today's count and an add control. */
function AddRows({ entries, openMeal, info }: Props) {
  const meals = entries.filter((e) => e.kind === "meal").length;
  const add = <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-[9px] border border-edge bg-card text-ink-2 shadow-[0_1px_1px_rgb(16_24_40/0.04)]"><Plus className="size-[17px]" /></span>;
  return (
    <section aria-labelledby="add" className="flex flex-col gap-2">
      <GroupLabel><span id="add">Add to today</span></GroupLabel>
      <Row icon={<CatIcon kind="meal" />} title="Meal" value={meals ? `${meals} today` : undefined} action={add} onClick={openMeal} />
      <Row icon={<CatIcon kind="move" />} title="Activity" action={add} onClick={() => info("Add activity")} />
      <Row icon={<CatIcon kind="bowel" />} title="Bowel movement" action={add} onClick={() => info("Log bowel movement")} />
    </section>
  );
}

function SoFar({ entries, fresh, info }: Props) {
  const { reduce } = useSample();
  const sorted = [...entries].sort((a, b) => toMin(a.time) - toMin(b.time));
  const go = <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-[9px] border border-edge bg-card text-ink-2"><ChevronRight className="size-[17px]" /></span>;
  return (
    <section aria-labelledby="sofar" className="flex flex-col gap-2">
      <GroupLabel action={sorted.length ? <button type="button" className="text-[14px] font-semibold text-ink underline-offset-4 hover:underline" onClick={() => info("Edit today's entries")}>Edit</button> : undefined}>
        <span id="sofar">Today so far</span>
      </GroupLabel>
      {sorted.length === 0 ? (
        <p className="rounded-[16px] border border-dashed border-edge px-4 py-4 text-[14.5px] text-ink-2">Entries appear here as you add them.</p>
      ) : (
        <motion.ul layout={!reduce} className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {sorted.map((e) => {
              const key = `${e.kind}-${e.time}-${e.text}`;
              return (
                <motion.li key={key} layout={!reduce} initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={tween(reduce)}>
                  <Row icon={<CatIcon kind={e.kind === "meal" ? "meal" : "bloat"} />} highlight={fresh === key}
                    title={e.kind === "bloating" ? `Bloating, strongest ${e.strength}` : e.text}
                    sub={e.kind === "bloating" ? "1:40 to 2:20 pm" : e.time}
                    value={e.kind === "bloating" ? <ScoreDot value={e.strength ?? null} size={28} label={`Strength ${e.strength}`} /> : undefined}
                    action={go} onClick={() => info(e.kind === "meal" ? "This meal" : "This bloating record")} />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      )}
    </section>
  );
}

function More({ days, goPatterns, info }: Props) {
  const t = triggers(days);
  const go = <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-[9px] border border-edge bg-card text-ink-2"><ChevronRight className="size-[17px]" /></span>;
  return (
    <section aria-labelledby="more" className="flex flex-col gap-2">
      <GroupLabel><span id="more">Patterns and tips</span></GroupLabel>
      <Row icon={<Sparkles className="size-[20px] text-ink" strokeWidth={2} aria-hidden />} title="Possible triggers"
        sub={t.worth.length ? `${t.worth.length} worth watching` : `${t.confirmed} of ${t.needed} confirmed days`} action={go} onClick={goPatterns} />
      <Row icon={<Lightbulb className="size-[20px] text-ink" strokeWidth={2} aria-hidden />} title="Eat more slowly" sub="Today's card · Tip" action={go} onClick={() => info("Today's card")} />
    </section>
  );
}
