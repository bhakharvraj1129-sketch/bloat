// Today as a personal daily home, and the logging sheets for bloating, habits, bowel movements and exercise.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "cn";
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Sparkles } from "lucide-react";
import { activities, label as qLabel, options, question } from "@/lib/registry";
import { commonSymptomSentence, helpPage, levelSentence, NHS_SOURCE_LABEL } from "@/lib/wording";
import { addDays } from "@/lib/time";
import { longDate, triggers } from "../../../../2026-11-30-prototype/src/data";
import {
  clock, duration, firstName, highestOf, NOW, openEpisode, TODAY, uid, useApp, useSave, yesterday, daypart,
  type DayLog, type Episode, type SaveState,
} from "../data/store";
import { Btn, Card, CatTile, Choice, LinkBtn, Multi, Notice, noteToast, Pill, Row, SaveBar, savedToast, ScoreDot, SectionHead, Sheet, tween, useUi, scoreFill, scoreInk } from "../kit/kit";
import { DayRibbon } from "../kit/charts";

const EP01 = question("EP-01");
const anchors = (EP01.input.anchors ?? {}) as Record<string, string>;

// ---------- Strength picker: ten steps on the fixed scale; the number is always shown ----------
export function StrengthPicker({ value, onChange, label = EP01.prompt }: { value: number | null; onChange: (v: number) => void; label?: string }) {
  const { reduce } = useUi();
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-[15px] font-semibold">{label}</legend>
      <div className="flex items-end justify-between gap-3">
        <div className="flex items-baseline gap-1" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={value ?? "none"} initial={reduce ? false : { y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={tween(reduce, 0.15)}
              className="display text-[44px] font-bold leading-none tnum">{value ?? "–"}</motion.span>
          </AnimatePresence>
          <span className="text-[16px] font-semibold text-ink-3">/ 10</span>
        </div>
        <p className="max-w-[16ch] pb-1 text-right text-[13.5px] text-ink-2">{value === 1 ? anchors["1"] : value === 10 ? anchors["10"] : value ? "Your own sense of it, not a danger scale" : "Choose a number"}</p>
      </div>
      <div role="radiogroup" aria-label={label} className="grid grid-cols-10 gap-1"
        onKeyDown={(e) => { if (e.key === "ArrowRight") onChange(Math.min(10, (value ?? 0) + 1)); if (e.key === "ArrowLeft") onChange(Math.max(1, (value ?? 2) - 1)); }}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
          const on = value !== null && n <= value;
          return (
            <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n}${anchors[String(n)] ? `, ${anchors[String(n)]}` : ""}`} tabIndex={value === n || (value === null && n === 1) ? 0 : -1} onClick={() => onChange(n)}
              className={cn("press flex h-12 items-end justify-center rounded-[10px] pb-1.5 text-[13px] font-semibold tnum ring-1", on ? "ring-transparent" : "bg-inset text-ink-2 ring-hair", value === n && "ring-2 ring-ink")}
              style={on ? { background: scoreFill(n), color: scoreInk(n), transitionDelay: reduce ? "0ms" : `${(n - 1) * 12}ms` } : undefined}>{n}</button>
          );
        })}
      </div>
      <div className="flex justify-between text-[12px] text-ink-3"><span>{anchors["1"]}</span><span>{anchors["10"]}</span></div>
    </fieldset>
  );
}

// ---------- The bloating component ----------
type Change = { text: string } | null;
export function BloatCard({ log, change, onReview }: { log: DayLog; change: Change; onReview?: () => void }) {
  const { s, set, open } = useApp();
  const { reduce } = useUi();
  const ep = openEpisode(log);
  const last = log.episodes[log.episodes.length - 1] ?? null;
  const high = highestOf(log);
  const quick = useSave();
  const [quickWhat, setQuickWhat] = useState<"none" | "end" | null>(null);
  const yDay = s.days.find((d) => d.date === yesterday);
  const reviewDue = !!yDay && yDay.status === "unconfirmed" && s.reviewed[yesterday] === undefined;
  const state = ep ? (ep.samples.length > 1 ? "changed" : "ongoing") : last ? "ended" : log.noBloatingAt !== null ? "none" : "nothing";

  const markNone = () => { setQuickWhat("none"); quick.save(() => set((x) => ({ ...x, today: { ...x.today, noBloatingAt: NOW } })), () => savedToast("Noted: no bloating so far today.")); };
  const endNow = () => {
    if (!ep) return;
    setQuickWhat("end");
    quick.save(() => set((x) => ({ ...x, today: { ...x.today, episodes: x.today.episodes.map((e) => (e.id === ep.id ? { ...e, end: NOW } : e)) } })), () => savedToast("Bloating ended at 2:35 pm."));
  };
  useEffect(() => { if (quick.state === "saved") { const t = window.setTimeout(() => { quick.reset(); setQuickWhat(null); }, 400); return () => window.clearTimeout(t); } }, [quick.state, quick]);

  const chip = state === "nothing" ? <Pill>Nothing logged yet</Pill>
    : state === "none" ? <Pill tone="brand">No bloating so far</Pill>
    : state === "ended" ? <Pill>Ended {clock(last!.end!)}</Pill>
    : <Pill tone="brand"><span className="size-1.5 rounded-full bg-brand" />Ongoing · {duration(ep!.start, NOW)}</Pill>;

  return (
    <Card className="flex flex-col gap-4 p-4" aria-labelledby="bloat-title" data-state={state}>
      {reviewDue && (
        <div className="flex items-center gap-3 rounded-[16px] bg-pattern-soft p-3">
          <CatTile cat="review" size={40} />
          <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold">Review yesterday</p><p className="text-[13.5px] text-ink-2">Sunday&apos;s Bloat Score is set by a short review. Highest logged: {yDay?.highest}.</p></div>
          <Btn size="sm" onClick={onReview}>Review</Btn>
        </div>
      )}
      <div className="flex items-center justify-between gap-2">
        <h2 id="bloat-title" className="text-[17px] font-semibold">Bloating today</h2>
        <AnimatePresence mode="wait" initial={false}><motion.span key={state} initial={reduce ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={tween(reduce, 0.15)}>{chip}</motion.span></AnimatePresence>
      </div>

      {(state === "ongoing" || state === "changed" || state === "ended") && (
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[13px] font-medium text-ink-2">{state === "ended" ? "Highest logged" : "Strength now"}</p>
            <div className="flex items-baseline gap-1">
              <span className="display text-[46px] font-bold leading-none tnum">{state === "ended" ? high : ep!.samples[ep!.samples.length - 1]!.strength}</span>
              <span className="text-[16px] font-semibold text-ink-3">/ 10</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 pb-1 text-right text-[13.5px] text-ink-2">
            {state === "ended" ? <span>{duration(last!.start, last!.end!)} · {clock(last!.start)} to {clock(last!.end!)}</span> : <span>Started {clock(ep!.start)}</span>}
            {state !== "ended" && high !== null && <span>Highest so far <b className="font-semibold text-ink tnum">{high}</b></span>}
            <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-ink-3 px-2 py-0.5 text-[12px] font-semibold">Bloat Score: set tomorrow</span>
          </div>
        </div>
      )}
      {state === "nothing" && <p className="text-[15px] leading-5 text-ink-2">How is your tummy right now? Logging both kinds of day keeps your patterns fair.</p>}
      {state === "none" && <p className="text-[15px] leading-5 text-ink-2">Noted at {clock(log.noBloatingAt!)}. If it starts later, log it here.</p>}

      <DayRibbon log={log} now={NOW} />

      <AnimatePresence initial={false}>
        {change && (
          <motion.p key={change.text} initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={tween(reduce)}
            className="overflow-hidden rounded-[12px] bg-brand-soft px-3 py-2 text-[14px] font-medium text-ink" role="status">{change.text}</motion.p>
        )}
      </AnimatePresence>

      {quick.state !== "idle" && quick.state !== "saved" && (
        <QuickStatus state={quick.state} onCheck={quick.check} onRetry={() => (quickWhat === "end" ? endNow() : markNone())} />
      )}

      <div className="flex flex-wrap gap-2">
        {state === "nothing" && <><Btn onClick={() => open({ kind: "bloat" })}>I feel bloated</Btn><Btn kind="outline" onClick={markNone} disabled={quick.busy} busy={quick.state === "pending"}>{quick.state === "pending" ? "Saving…" : "No bloating so far today"}</Btn></>}
        {state === "none" && <Btn onClick={() => open({ kind: "bloat" })}>I feel bloated</Btn>}
        {(state === "ongoing" || state === "changed") && <><Btn onClick={() => open({ kind: "episode", id: ep!.id })}>Change strength</Btn><Btn kind="outline" onClick={endNow} disabled={quick.busy} busy={quick.state === "pending"}>{quick.state === "pending" ? "Saving…" : "It's gone"}</Btn></>}
        {state === "ended" && <><Btn kind="outline" onClick={() => open({ kind: "bloat" })}>I feel bloated again</Btn><LinkBtn onClick={() => open({ kind: "episode", id: last!.id })}>Edit times</LinkBtn></>}
      </div>
    </Card>
  );
}
function QuickStatus({ state, onCheck, onRetry }: { state: SaveState; onCheck: () => void; onRetry: () => void }) {
  if (state === "pending") return <p role="status" className="text-[13.5px] text-ink-2">Saving… nothing is shown as saved until the server answers.</p>;
  if (state === "checking") return <p role="status" className="text-[13.5px] text-ink-2">Checking…</p>;
  if (state === "unknown") return <Notice kind="alert" title="Connection lost. We can't tell yet whether this was saved." action={<Btn kind="outline" size="sm" onClick={onCheck}>Check save status</Btn>} />;
  if (state === "failed") return <Notice kind="alert" title="Nothing was saved. Try again." action={<Btn kind="outline" size="sm" onClick={onRetry}>Try again</Btn>} />;
  return null;
}

// ---------- Today screen ----------
export function TodayScreen({ change }: { change: Change }) {
  const { s, go, open } = useApp();
  const { desktop } = useUi();
  const name = firstName(s.account);
  const part = daypart(NOW);
  const week = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6)), []);
  const byDate = useMemo(() => new Map(s.days.map((d) => [d.date, d])), [s.days]);
  const t = useMemo(() => triggers(s.days), [s.days]);
  const worth = t.worth;
  const confirmedThisWeek = week.slice(0, 6).map((d) => byDate.get(d)).filter((d) => d && d.score !== null);
  const avg = confirmedThisWeek.length >= 4 ? Math.round((confirmedThisWeek.reduce((a, d) => a + (d!.score ?? 0), 0) / confirmedThisWeek.length) * 10) / 10 : null;
  const sky = part === "morning" ? "var(--sky-morning)" : part === "afternoon" ? "var(--sky-day)" : "var(--sky-evening)";
  const greeting = name ? `Hey, ${name}` : "Hey there";

  const head = (
    <div className="flex flex-col gap-3 px-4 pb-1 pt-4" style={{ background: `linear-gradient(180deg, ${sky} 0%, var(--ground) 100%)` }}>
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => go("profile")} aria-label="Your profile" className="press inline-flex size-11 items-center justify-center rounded-full bg-brand text-[17px] font-bold text-on-brand shadow-card">{(name ?? "A").slice(0, 1).toUpperCase()}</button>
        <button type="button" onClick={() => go("history")} aria-label="History calendar" className="press inline-flex size-10 items-center justify-center rounded-full bg-card text-ink-2 shadow-card"><CalendarDays className="size-5" /></button>
      </div>
      <div>
        <h1 className="display text-[30px] font-bold leading-[36px]">{greeting}</h1>
        <p className="text-[15px] text-ink-2">Good {part}. {longDate(TODAY).replace(/^(\w+) /, "$1, ")}</p>
      </div>
      <WeekStrip week={week} byDate={byDate} onPick={(d) => (d === TODAY ? null : go("day", { date: d }))} />
    </div>
  );

  const quickLog = (
    <section aria-labelledby="ql" className="flex flex-col gap-2">
      <SectionHead title="Log" id="ql" />
      <div className="grid grid-cols-4 gap-2">
        {([["bloat", "Bloating", () => open({ kind: "bloat" })], ["meal", "Meal", () => open({ kind: "meal", mode: s.release === "future" ? "typed" : "manual" })], ["move", "Habit", () => open({ kind: "habit" })], ["bowel", "Bowel", () => open({ kind: "bowel" })]] as const).map(([cat, l, fn]) => (
          <button key={cat} type="button" onClick={fn} className="press flex flex-col items-center gap-2 rounded-[18px] bg-card px-1 pb-2.5 pt-3 text-[13px] font-semibold shadow-card hover:bg-inset/60">
            <CatTile cat={cat} size={40} />{l}
          </button>
        ))}
      </div>
    </section>
  );

  const timeline = <Timeline log={s.today} onEdit={(kind, id) => open({ kind, id })} />;

  const insights = (
    <section aria-labelledby="ins" className="flex flex-col gap-2">
      <SectionHead title="For you" id="ins" />
      {avg !== null ? <Row cat="review" title="This week" sub={`Average Bloat Score ${avg} on ${confirmedThisWeek.length} confirmed days`} chevron onClick={() => go("history")} />
        : <Row cat="review" title="This week" sub={`${confirmedThisWeek.length} of 4 confirmed days needed for a weekly average`} chevron onClick={() => go("history")} />}
      {worth.length > 0 ? <Row cat="pattern" title="Possible triggers" sub={`${worth.length} worth watching: ${worth.map((w) => w.label).join(", ")}`} chevron onClick={() => go("patterns")} />
        : <Row cat="pattern" title="Possible triggers" sub={`${t.confirmed} of ${t.needed} confirmed days so far`} chevron onClick={() => go("patterns")} />}
      {s.release === "future" && <Row cat="learn" title="Today's card" sub="Eat more slowly" chevron onClick={() => go("card")} />}
    </section>
  );

  if (desktop) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-6 px-6 pb-10 pt-2">
        <div className="flex flex-col gap-5">{head}<div className="flex flex-col gap-5 px-4"><BloatCard log={s.today} change={change} onReview={() => go("review", { date: yesterday })} />{quickLog}{timeline}</div></div>
        <aside className="flex flex-col gap-5 pt-6">{insights}<NextAction /></aside>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5 pb-32">
      {head}
      <div className="flex flex-col gap-5 px-4">
        <BloatCard log={s.today} change={change} onReview={() => go("review", { date: yesterday })} />
        {quickLog}
        {timeline}
        {insights}
        <NextAction />
      </div>
    </div>
  );
}
function NextAction() {
  const { s } = useApp();
  if (s.scenario === "new" || s.days.length < 3) return <Notice title="Your first patterns">Log for 14 days with a morning review, and Possible triggers starts comparing. Days without bloating count too.</Notice>;
  return null;
}

function WeekStrip({ week, byDate, onPick }: { week: string[]; byDate: Map<string, { score: number | null; status: string; highest: number | null }>; onPick: (d: string) => void }) {
  return (
    <div className="-mx-4 border-y border-hair/80 bg-card/40 px-2 py-2">
      <div className="grid grid-cols-7" role="list" aria-label="This week">
        {week.map((d) => {
          const day = byDate.get(d);
          const today = d === TODAY;
          return (
            <button key={d} type="button" role="listitem" onClick={() => onPick(d)} aria-current={today ? "date" : undefined}
              aria-label={`${longDate(d)}${today ? ", today" : day ? (day.score !== null ? `, Bloat Score ${day.score}` : day.status === "unconfirmed" ? `, highest ${day.highest}, not confirmed` : ", no score") : ", nothing logged"}`}
              className={cn("press mx-auto flex w-[44px] flex-col items-center gap-1 rounded-[22px] py-1.5", today && "bg-card shadow-lift")}>
              <span className="text-[11.5px] font-semibold text-ink-3">{longDate(d).slice(0, 3)}</span>
              <span className={cn("text-[14px] font-semibold tnum", today && "text-brand-text")}>{Number(d.slice(8))}</span>
              {today ? <span className="size-[24px] rounded-full border-2 border-brand/50" /> : day ? (day.score !== null ? <ScoreDot value={day.score} size={24} /> : day.status === "unconfirmed" ? <ScoreDot value={day.highest} kind="unconfirmed" size={24} /> : <ScoreDot value={null} size={24} />) : <ScoreDot value={null} kind="empty" size={24} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Timeline({ log, onEdit, title = "Today so far" }: { log: DayLog; onEdit?: (kind: "meal" | "episode" | "habit" | "bowel", id: string) => void; title?: string }) {
  const items = [
    ...log.episodes.map((e) => ({ at: e.start, key: e.id, cat: "bloat" as const, title: e.end ? "Bloating" : "Bloating, ongoing", sub: `Strength ${e.samples.map((p) => p.strength).join(" → ")}${e.end ? ` · until ${clock(e.end)}` : ""}${e.suspicion?.label ? ` · Your suspicion: ${e.suspicion.label}` : ""}`, kind: "episode" as const })),
    ...log.meals.map((m) => ({ at: m.at, key: m.id, cat: "meal" as const, title: m.text, sub: m.groups.length ? `${m.groups.filter((g) => g.answer === "had").length} food groups had${m.check === "manual" ? " · added by you" : ""}` : m.check === "skipped" ? "Saved without food groups" : "No food groups yet", kind: "meal" as const })),
    ...log.taps.map((t) => ({ at: t.at, key: t.id, cat: "move" as const, title: activities.find((a) => a.id === t.habit)?.label ?? t.habit, sub: "Habit", kind: "habit" as const })),
    ...log.bowels.map((b) => ({ at: b.at, key: b.id, cat: "bowel" as const, title: "Bowel movement", sub: b.form ?? "No details", kind: "bowel" as const })),
    ...(log.noBloatingAt !== null ? [{ at: log.noBloatingAt, key: "none", cat: "none" as const, title: "No bloating so far", sub: "Noted", kind: null }] : []),
  ].sort((a, b) => a.at - b.at);
  return (
    <section aria-labelledby="tl" className="flex flex-col gap-2">
      <SectionHead title={title} id="tl" />
      {items.length === 0 ? <Card className="px-4 py-5 text-center text-[14.5px] text-ink-2">Entries appear here as you add them.</Card> : (
        <ol className="relative flex flex-col gap-2">
          <span aria-hidden className="absolute bottom-3 left-[62px] top-3 w-px bg-hair" />
          <AnimatePresence initial={false}>
            {items.map((it) => (
              <motion.li key={it.key} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-3">
                <span className="w-[50px] shrink-0 text-right text-[12.5px] font-semibold text-ink-2 tnum">{clock(it.at)}</span>
                <div className="relative z-[1] min-w-0 flex-1">
                  <Row cat={it.cat} title={it.title} sub={it.sub} chevron={!!it.kind && !!onEdit} onClick={it.kind && onEdit ? () => onEdit(it.kind!, it.key) : undefined} />
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      )}
    </section>
  );
}

// ---------- Log bloating (plan screen 16), with the optional suspicion question (D21) ----------
const FEEL = options("EP-03").filter((o) => o.value !== "skip");
const ALSO = options("EP-08");
const WORRY = question("EP-08a");
const SUSPECT = question("EP-04");

export function LogBloatingSheet({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (text: string) => void }) {
  const { s, set, go } = useApp();
  const sv = useSave();
  const [strength, setStrength] = useState<number | null>(null);
  const [when, setWhen] = useState<string | null>("now");
  const [at, setAt] = useState("14:20");
  const [feel, setFeel] = useState<string[]>([]);
  const [also, setAlso] = useState<string[]>([]);
  const [worry, setWorry] = useState<string[]>([]);
  const [suspect, setSuspect] = useState<string | null>(null);
  const [entry, setEntry] = useState<string | null>(null);
  const dirty = strength !== null || feel.length > 0 || worry.length > 0;
  const start = when === "now" ? NOW : Number(at.slice(0, 2)) * 60 + Number(at.slice(3));
  const candidates = [...s.today.meals.filter((m) => m.at <= start).map((m) => ({ id: m.id, label: `${m.text}, ${clock(m.at)}`, kind: "meal" as const })),
    ...s.today.taps.filter((t) => t.at <= start).map((t) => ({ id: t.id, label: `${activities.find((a) => a.id === t.habit)?.label}, ${clock(t.at)}`, kind: "activity" as const }))];
  const country = s.account.country;
  const saveIt = () => {
    if (strength === null) return;
    const ep: Episode = { id: uid(), start, end: null, samples: [{ at: start, strength }], feel, worries: worry,
      suspicion: suspect === "choose_an_entry" && entry ? { kind: candidates.find((c) => c.id === entry)!.kind, ref: entry, label: candidates.find((c) => c.id === entry)!.label.split(",")[0] } : suspect === "not_sure" ? { kind: "not_sure" } : null };
    sv.save(() => set((x) => ({ ...x, today: { ...x.today, noBloatingAt: null, episodes: [...x.today.episodes.filter((e) => e.end !== null), ...x.today.episodes.filter((e) => e.end === null).map((e) => ({ ...e, end: start })), ep] } })),
      () => { savedToast("Bloating logged."); onSaved(`Strength ${strength} logged at ${clock(start)}.`); });
  };
  return (
    <Sheet open={open} title="Log bloating" onClose={onClose} dirty={dirty && sv.state !== "saved"} busy={sv.busy}
      footer={<SaveBar state={sv.state} onSave={saveIt} onCheck={sv.check} disabled={strength === null} note={strength === null ? "Choose a strength to save." : undefined} />}>
      <StrengthPicker value={strength} onChange={setStrength} />
      <Choice label={question("EP-02").prompt} value={when} onChange={setWhen} cols={3} options={options("EP-02").map((o) => ({ value: o.value === "choose_earlier_time" ? "earlier" : o.value === "approximate_time" ? "approx" : o.value, label: o.label }))} />
      {when && when !== "now" && (
        <label className="flex items-center justify-between gap-3 rounded-[14px] bg-inset px-3.5 py-2.5 text-[15px]"><span className="font-semibold">{when === "approx" ? "Roughly" : "Started at"}</span>
          <input type="time" value={at} max="14:35" onChange={(e) => setAt(e.target.value)} className="rounded-[10px] bg-card px-2 py-1.5 text-[15px] ring-1 ring-edge" /></label>
      )}
      <Multi label={question("EP-03").prompt} hint="(optional)" value={feel} onChange={setFeel} options={FEEL} />
      <div className="flex flex-col gap-2">
        <Multi label={question("EP-08").prompt} hint="(optional)" value={also} onChange={setAlso} options={ALSO} />
        {also.map((c) => commonSymptomSentence(c)).filter(Boolean).slice(0, 1).map((t) => <Notice key={t} title={t!}>{NHS_SOURCE_LABEL}</Notice>)}
      </div>
      <div className="flex flex-col gap-2">
        <Multi label={WORRY.prompt} hint="(optional)" value={worry} onChange={(v) => setWorry(v.includes("none") && !worry.includes("none") ? ["none"] : v.filter((x) => x !== "none"))} options={WORRY.input.options ?? []} />
        {worry.filter((w) => w !== "none").map((w) => (
          <Notice key={w} kind="alert" title={`${qLabel("EP-08a", w)}: ${levelSentence(WORRY.nhs_level![w]!, country)}`} action={<LinkBtn onClick={() => go("help")}>{helpPage(country).title}</LinkBtn>}>{NHS_SOURCE_LABEL}</Notice>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <Choice label={SUSPECT.prompt} hint="(optional)" value={suspect} onChange={(v) => { setSuspect(v); setEntry(null); }} cols={3} options={SUSPECT.input.options ?? []} />
        {suspect === "choose_an_entry" && (candidates.length ? (
          <Choice label="Which entry?" value={entry} onChange={setEntry} cols={1} options={candidates.map((c) => ({ value: c.id, label: c.label }))} />
        ) : <Notice>Nothing logged today before {clock(start)}. Choose Not sure or Skip.</Notice>)}
        <p className="text-[13px] text-ink-2">This stays your own suspicion. It is shown with this record and is never counted as a cause or used to change your comparisons.</p>
      </div>
    </Sheet>
  );
}

// ---------- Ongoing bloating: change strength or end it (plan screens 17 and 18) ----------
export function EpisodeSheet({ id, open, onClose, onSaved }: { id: string; open: boolean; onClose: () => void; onSaved: (text: string) => void }) {
  const { s, set } = useApp();
  const ep = s.today.episodes.find((e) => e.id === id);
  const sv = useSave();
  const [mode, setMode] = useState<"strength" | "end">(ep?.end ? "end" : "strength");
  const [strength, setStrength] = useState<number | null>(null);
  const [endWhen, setEndWhen] = useState<string | null>("now");
  const [eased, setEased] = useState<string | null>(null);
  if (!ep) return null;
  const cur = ep.samples[ep.samples.length - 1]!.strength;
  const dirty = (mode === "strength" && strength !== null) || (mode === "end" && eased !== null);
  const saveIt = () => {
    if (mode === "strength" && strength !== null) {
      sv.save(() => set((x) => ({ ...x, today: { ...x.today, episodes: x.today.episodes.map((e) => (e.id === id ? { ...e, samples: [...e.samples, { at: NOW, strength }] } : e)) } })),
        () => { savedToast("Strength updated."); onSaved(strength === cur ? `Strength still ${cur} at 2:35 pm.` : `Strength ${cur} → ${strength} at 2:35 pm.${strength > (highestOf(s.today) ?? 0) ? " That's your highest today." : ""}`); });
    } else if (mode === "end") {
      const end = endWhen === "unknown" ? NOW : NOW;
      sv.save(() => set((x) => ({ ...x, today: { ...x.today, episodes: x.today.episodes.map((e) => (e.id === id ? { ...e, end } : e)) } })),
        () => { savedToast("Bloating ended."); onSaved(`Ended at ${clock(end)}, after ${duration(ep.start, end)}. Highest logged ${highestOf(s.today)}.`); });
    }
  };
  return (
    <Sheet open={open} title={ep.end ? "Bloating" : "Bloating ongoing"} desc={`Started ${clock(ep.start)} · strength ${ep.samples.map((p) => p.strength).join(" → ")}`} onClose={onClose} dirty={dirty && sv.state !== "saved"} busy={sv.busy}
      footer={<SaveBar state={sv.state} onSave={saveIt} onCheck={sv.check} label={mode === "end" ? "Save end time" : "Save strength"} disabled={mode === "strength" && strength === null} />}>
      {!ep.end && (
        <div role="tablist" aria-label="What to change" className="grid grid-cols-2 gap-2">
          {(["strength", "end"] as const).map((m) => <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => setMode(m)} className={cn("press h-11 rounded-full text-[15px] font-semibold", mode === m ? "bg-ink text-card" : "bg-inset text-ink-2")}>{m === "strength" ? "Change strength" : "It's gone"}</button>)}
        </div>
      )}
      {mode === "strength" && !ep.end ? <StrengthPicker value={strength} onChange={setStrength} label="How strong is it now?" /> : (
        <>
          <Choice label={question("EP-06").prompt} value={endWhen} onChange={setEndWhen} cols={2} options={options("EP-06").map((o) => ({ value: o.value === "i_do_not_know" ? "unknown" : o.value, label: o.label }))} />
          <Choice label={question("EP-09").prompt} hint="(optional)" value={eased} onChange={setEased} cols={2} options={options("EP-09")} />
        </>
      )}
    </Sheet>
  );
}

// ---------- Habit taps, bowel movement, exercise (plan screens 22 to 24) ----------
export function HabitSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { s, set, open: openSheet } = useApp();
  const sv = useSave();
  const [pick, setPick] = useState<string | null>(null);
  const list = activities.filter((a) => !["ACT-14", "ACT-15", "ACT-16"].includes(a.id));
  const followed = list.filter((a) => s.account.followed.includes(a.id));
  const others = list.filter((a) => !s.account.followed.includes(a.id));
  const saveIt = () => pick && sv.save(() => set((x) => ({ ...x, today: { ...x.today, taps: [...x.today.taps, { id: uid(), at: NOW, habit: pick }] } })), () => { savedToast("Habit added for today."); onClose(); });
  return (
    <Sheet open={open} title="Add a habit" desc="Counts for today, stamped with the time you save it." onClose={onClose} dirty={!!pick && sv.state !== "saved"} busy={sv.busy}
      footer={<SaveBar state={sv.state} onSave={saveIt} onCheck={sv.check} disabled={!pick} label="Add for today" />}>
      {followed.length > 0 && <Choice label="Habits you follow" value={pick} onChange={setPick} cols={1} options={followed.map((a) => ({ value: a.id, label: a.label }))} />}
      <Choice label="Other habits" value={pick} onChange={setPick} cols={2} options={others.slice(0, 12).map((a) => ({ value: a.id, label: a.label }))} />
      <Row cat="exercise" title="Log exercise" sub="Kind, length, effort and timing" chevron onClick={() => openSheet({ kind: "exercise" })} />
    </Sheet>
  );
}
export function BowelSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { set } = useApp();
  const sv = useSave();
  const [form, setForm] = useState<string | null>(null);
  const [strain, setStrain] = useState<string | null>(null);
  const [complete, setComplete] = useState<string | null>(null);
  const saveIt = () => sv.save(() => set((x) => ({ ...x, today: { ...x.today, bowels: [...x.today.bowels, { id: uid(), at: NOW, form: form ? qLabel("BW-02", form) : undefined }] } })), () => { savedToast("Bowel movement saved."); onClose(); });
  return (
    <Sheet open={open} title="Bowel movement" desc="Saved for now, 2:35 pm. Every detail is optional." onClose={onClose} dirty={!!(form || strain || complete) && sv.state !== "saved"} busy={sv.busy}
      footer={<SaveBar state={sv.state} onSave={saveIt} onCheck={sv.check} />}>
      <Choice label={question("BW-02").prompt} hint="(optional)" value={form} onChange={setForm} cols={1} options={options("BW-02").filter((o) => o.value !== "skip")} />
      <Choice label={question("BW-03").prompt} hint="(optional)" value={strain} onChange={setStrain} cols={3} options={options("BW-03").filter((o) => o.value !== "skip")} />
      <Choice label={question("BW-04").prompt} hint="(optional)" value={complete} onChange={setComplete} cols={3} options={options("BW-04").filter((o) => o.value !== "skip")} />
    </Sheet>
  );
}
export function ExerciseSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { set } = useApp();
  const sv = useSave();
  const [kind, setKind] = useState<string | null>(null);
  const [len, setLen] = useState<string | null>(null);
  const [hard, setHard] = useState<string | null>(null);
  const [near, setNear] = useState<string | null>(null);
  const saveIt = () => kind && sv.save(() => set((x) => ({ ...x, today: { ...x.today, exercises: [...x.today.exercises, { id: uid(), at: NOW, kind, minutes: len ?? "" }], taps: [...x.today.taps, { id: uid(), at: NOW, habit: "ACT-09" }] } })), () => { savedToast("Exercise saved."); onClose(); });
  return (
    <Sheet open={open} title="Log exercise" onClose={onClose} dirty={!!kind && sv.state !== "saved"} busy={sv.busy} footer={<SaveBar state={sv.state} onSave={saveIt} onCheck={sv.check} disabled={!kind} />}>
      <Choice label={question("EX-01").prompt} value={kind} onChange={setKind} cols={3} options={options("EX-01")} />
      <Choice label={question("EX-03").prompt} hint="(optional)" value={len} onChange={setLen} cols={3} options={options("EX-03").filter((o) => o.value !== "enter_minutes")} />
      <Choice label={question("EX-04").prompt} hint="(optional)" value={hard} onChange={setHard} cols={2} options={options("EX-04")} />
      <Choice label={question("EX-05").prompt} hint="(optional)" value={near} onChange={setNear} cols={2} options={options("EX-05")} />
    </Sheet>
  );
}
export function StillSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const sv = useSave();
  const [a, setA] = useState<string | null>(null);
  return (
    <Sheet open={open} title={question("EP-07").prompt} desc="Bloating has been open for 8 hours or more." onClose={onClose} dirty={false} busy={sv.busy}
      footer={<SaveBar state={sv.state} onSave={() => sv.save(() => undefined, () => { noteToast(a === "no" ? "Choose when it ended." : "Kept open. We'll ask again later."); onClose(); })} onCheck={sv.check} disabled={!a} label="Save answer" />}>
      <Choice label="Your answer" value={a} onChange={setA} cols={3} options={options("EP-07")} />
      <p className="text-[13.5px] text-ink-2">Not sure keeps it open. Nothing is turned into a No.</p>
    </Sheet>
  );
}

export function SoonBadge({ children }: { children: ReactNode }) { return <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-pattern"><Sparkles className="size-3.5" />{children}</span>; }
export { ChevronLeft, ChevronRight, Plus };
