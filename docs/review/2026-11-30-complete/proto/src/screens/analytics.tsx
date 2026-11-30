// History, day detail, the morning review and Patterns (Possible triggers with Balloons, Your journey, Weekly report).
// Every figure comes from the synthetic diary through the same functions as the earlier comparisons; nothing new
// is judged or labelled "high".
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "cn";
import { ChevronLeft, ChevronRight, FlaskConical, FileText } from "lucide-react";
import { halvesState } from "@/lib/balloons";
import { BALLOON, COMPARISON_LINE, FOLLOWED_ONLY_NOTE, HALVES_SENTENCE, HALVES_SHORT, TRIGGERS_FOOTER, balloonPosition, needText, waitingText } from "@/lib/wording";
import { doctorLine as doctorCfg, options, question } from "@/lib/registry";
import { addDays } from "@/lib/time";
import { counts, doctorLine, longDate, monthDay, range, sevenDay, shortDate, triggers, usual, type Item } from "../../../../2026-11-30-prototype/src/data";
import { clock, TODAY, NOW, useApp, useSave, yesterday, type DayLog } from "../data/store";
import { Btn, Card, Choice, Empty, KV, LinkBtn, Notice, Pill, Row, SaveBar, savedToast, ScoreDot, ScreenHead, SectionHead, Segmented, tween, useUi } from "../kit/kit";
import { Balloon, ChartGate, DayRibbon, Doughnut, HourBars, MonthCalendar, ScoreBars, ScoreKey, Table, TrendLine, type BarDay } from "../kit/charts";
import { StrengthPicker, Timeline } from "./today";

const signed = (n: number | null) => (n === null ? "–" : `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(1)}`);
const toBar = (d: { date: string; score: number | null; highest: number | null; status: string }): BarDay => ({ ...d, label: monthDay(d.date) });

// ---------- History (plan 26): chart, calendar or list; a selected day with its details ----------
export function HistoryScreen() {
  const { s, go } = useApp();
  const { desktop } = useUi();
  const [view, setView] = useState<"chart" | "calendar" | "list">("chart");
  const [period, setPeriod] = useState<"week" | "month" | "all">("month");
  const days = s.days;
  const [sel, setSel] = useState<string | null>(days.length ? days[days.length - 1]!.date : null);
  const shown = period === "week" ? days.slice(-7) : period === "month" ? days.slice(-30) : days;
  const bars = shown.map(toBar);
  const seven = sevenDay(days);
  const dl = doctorLine(days);
  const c = counts(days);
  const selDay = days.find((d) => d.date === sel) ?? null;
  const month = (sel ?? TODAY).slice(0, 7);
  const map = useMemo(() => new Map(days.map((d) => [d.date, toBar(d)])), [days]);
  if (!days.length) return (<div className="flex flex-col gap-4 pb-32"><ScreenHead title="History" /><div className="px-4"><Empty cat="review" title="Days you log fill in here">Each day gets its Bloat Score from the next morning&apos;s short review. Days without bloating count too.</Empty></div></div>);

  const detail = selDay && (
    <Card className="flex flex-col gap-2 p-4" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <div><p className="text-[13px] font-medium text-ink-2">{longDate(selDay.date)}</p><p className="text-[16px] font-semibold">{selDay.score !== null ? `Bloat Score ${selDay.score}` : selDay.status === "unconfirmed" ? `Highest logged ${selDay.highest}, not confirmed` : "No score"}</p></div>
        {selDay.score !== null ? <ScoreDot value={selDay.score} size={40} /> : selDay.status === "unconfirmed" ? <ScoreDot value={selDay.highest} kind="unconfirmed" size={40} /> : <ScoreDot value={null} size={40} />}
      </div>
      <p className="text-[13.5px] text-ink-2">{selDay.status === "late" ? "Reviewed late: counts in your history, not in comparisons." : selDay.status === "confirmed" ? "Confirmed by the morning review." : selDay.status === "unconfirmed" ? "Review this day to set its Bloat Score." : "Nothing was logged."}</p>
      <div className="flex gap-2 pt-1">
        <Btn kind="outline" size="sm" onClick={() => go("day", { date: selDay.date })}>Open day</Btn>
        {selDay.status === "unconfirmed" && <Btn size="sm" onClick={() => go("review", { date: selDay.date })}>Review this day</Btn>}
      </div>
    </Card>
  );

  const body = (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="7-day average" value={seven.available ? String(seven.value) : "–"} note={seven.available ? `${seven.days} days` : `${seven.days} of ${seven.needed} days`} />
        <Stat label="Confirmed days" value={String(c.confirmed)} note={`of ${days.length}`} />
        <Stat label="Your usual" value={usual(days) !== null ? String(usual(days)) : "–"} note={usual(days) !== null ? "typical day" : "after 14 days"} />
      </div>
      {dl.show && <Notice kind="info" title={doctorCfg.sentence} action={<LinkBtn onClick={() => go("reports")}>Make a doctor report</LinkBtn>}>Bloating on {dl.days} of the last {dl.window} days.</Notice>}
      <Card className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Segmented label="View" value={view} onChange={setView} options={[{ value: "chart", label: "Chart" }, { value: "calendar", label: "Calendar" }, { value: "list", label: "List" }]} className="w-[230px]" />
          {view === "chart" && <Segmented label="Period" value={period} onChange={setPeriod} options={[{ value: "week", label: "W" }, { value: "month", label: "M" }, { value: "all", label: "All" }]} className="w-[132px]" />}
        </div>
        {view === "chart" && (
          <ChartGate words={<p>{bars.filter((b) => b.score !== null).length} scored days from {monthDay(bars[0]!.date)} to {monthDay(bars[bars.length - 1]!.date)}; the selected day is {selDay ? longDate(selDay.date) : "none"}.</p>}>
            <div className="flex items-baseline justify-between"><p className="text-[13px] font-medium text-ink-2">{range(bars[0]!.date, bars[bars.length - 1]!.date)}</p><p className="text-[13px] font-semibold tnum">{selDay ? `${shortDate(selDay.date)}: ${selDay.score ?? (selDay.status === "unconfirmed" ? `${selDay.highest} (not confirmed)` : "?")}` : ""}</p></div>
            <ScoreBars days={bars} selected={sel} onSelect={setSel} />
            <ScoreKey />
          </ChartGate>
        )}
        {view === "calendar" && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between"><p className="text-[15px] font-semibold">{new Date(`${month}-15T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</p>
              <div className="flex gap-1"><button type="button" aria-label="Previous month" onClick={() => setSel(addDays(`${month}-01`, -1))} className="press inline-flex size-9 items-center justify-center rounded-full bg-inset"><ChevronLeft className="size-4" /></button><button type="button" aria-label="Next month" disabled={month >= TODAY.slice(0, 7)} onClick={() => setSel(addDays(`${month}-28`, 5))} className="press inline-flex size-9 items-center justify-center rounded-full bg-inset disabled:opacity-40"><ChevronRight className="size-4" /></button></div></div>
            <MonthCalendar month={month} days={map} selected={sel} onSelect={setSel} />
            <ScoreKey />
          </div>
        )}
        {view === "list" && (
          <ul className="flex flex-col divide-y divide-hair">
            {[...days].reverse().slice(0, 21).map((d) => (
              <li key={d.date}><button type="button" onClick={() => setSel(d.date)} className={cn("press flex w-full items-center justify-between gap-3 py-2.5 text-left", sel === d.date && "font-semibold")}>
                <span className="text-[14.5px]">{longDate(d.date)}</span>
                <span className="flex items-center gap-2 text-[13px] text-ink-2">{d.status === "late" && "Reviewed late"}{d.status === "unconfirmed" && "Not confirmed"}{d.score !== null ? <ScoreDot value={d.score} /> : d.status === "unconfirmed" ? <ScoreDot value={d.highest} kind="unconfirmed" /> : <ScoreDot value={null} />}</span>
              </button></li>
            ))}
          </ul>
        )}
        <Table caption="Daily Bloat Scores" head={["Day", "Bloat Score", "Status"]} rows={[...shown].reverse().map((d) => [longDate(d.date), d.score ?? (d.status === "unconfirmed" ? `${d.highest} (highest, not confirmed)` : "?"), d.status])} />
      </Card>
      {!desktop && detail}
    </div>
  );
  return (
    <div className="flex flex-col gap-2 pb-32">
      <ScreenHead title="History" sub={`${days.length} days since ${monthDay(days[0]!.date)}`} />
      {desktop ? <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-6 px-4">{body}<aside className="flex flex-col gap-4">{detail}<DayPreview date={sel} /></aside></div> : <div className="px-4">{body}</div>}
    </div>
  );
}
function DayPreview({ date }: { date: string | null }) {
  const { s } = useApp();
  const d = s.days.find((x) => x.date === date);
  if (!d || !d.entries.length) return null;
  return <Timeline title="On this day" log={entriesLog(d.entries)} />;
}
export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return <Card className="flex flex-col gap-0.5 px-3 py-3"><span className="text-[12.5px] font-medium text-ink-2">{label}</span><span className="display text-[24px] font-bold leading-7 tnum">{value}</span>{note && <span className="text-[12px] text-ink-3">{note}</span>}</Card>;
}
/** A past day's synthetic entries, shaped like a day log for the ribbon and the timeline. */
export function entriesLog(entries: { kind: string; time: string; text: string; strength?: number }[]): DayLog {
  const toM = (t: string) => { const m = /^(\d{1,2}):(\d{2}) (am|pm)$/.exec(t)!; return (Number(m[1]) % 12 + (m[3] === "pm" ? 12 : 0)) * 60 + Number(m[2]); };
  return {
    noBloatingAt: null, taps: [], bowels: [], exercises: [],
    meals: entries.filter((e) => e.kind === "meal").map((e, i) => ({ id: `pm${i}`, at: toM(e.time), text: e.text, source: "typed" as const, groups: [], check: "none" as const })),
    episodes: entries.filter((e) => e.kind === "bloating").map((e, i) => ({ id: `pe${i}`, start: toM(e.time), end: toM(e.time) + 50, samples: [{ at: toM(e.time), strength: e.strength ?? 3 }], feel: [], worries: [], suspicion: null })),
  };
}

// ---------- Day detail (plan 27) ----------
export function DayScreen({ date }: { date: string }) {
  const { s, go, back, open } = useApp();
  const d = s.days.find((x) => x.date === date);
  const isToday = date === TODAY;
  const log = isToday ? s.today : d ? entriesLog(d.entries) : null;
  const prev = addDays(date, -1), next = addDays(date, 1);
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title={isToday ? "Today" : longDate(date)} back={back} sub={d ? (d.score !== null ? `Bloat Score ${d.score}${d.status === "late" ? ", reviewed late" : ""}` : d.status === "unconfirmed" ? `Highest logged ${d.highest}. Not confirmed yet.` : "Nothing logged") : isToday ? "In progress" : "No record"}
        actions={<><button type="button" aria-label="Previous day" onClick={() => go("day", { date: prev })} className="press inline-flex size-10 items-center justify-center rounded-full bg-card shadow-card"><ChevronLeft className="size-5" /></button><button type="button" aria-label="Next day" disabled={next > TODAY} onClick={() => go(next === TODAY ? "today" : "day", { date: next })} className="press inline-flex size-10 items-center justify-center rounded-full bg-card shadow-card disabled:opacity-40"><ChevronRight className="size-5" /></button></>} />
      <div className="flex flex-col gap-4 px-4">
        {log && (log.episodes.length || log.meals.length) ? <Card className="p-4"><DayRibbon log={log} now={isToday ? NOW : null} label={longDate(date)} /></Card> : null}
        {d?.status === "unconfirmed" && <Notice title="This day's Bloat Score isn't set yet." action={<Btn size="sm" onClick={() => go("review", { date })}>Review this day</Btn>} />}
        {log ? <Timeline title="Entries" log={log} onEdit={isToday ? (kind, id) => open({ kind, id }) : undefined} /> : <Empty title="Nothing logged on this day" />}
        {!isToday && log && <Notice>Editing a past day changes its record. Doctor reports made before the change show the old record until you make a new one.</Notice>}
      </div>
    </div>
  );
}

// ---------- Review yesterday (plan 25): sets the Bloat Score ----------
export function ReviewScreen({ date }: { date: string }) {
  const { s, set, back } = useApp();
  const d = s.days.find((x) => x.date === date);
  const sv = useSave();
  const [strongest, setStrongest] = useState<number | null>(null);
  const [none, setNone] = useState(false);
  const [cover, setCover] = useState<string | null>(null);
  const [food, setFood] = useState<string | null>(null);
  const [habits, setHabits] = useState<Record<string, string>>({});
  const [weekly, setWeekly] = useState<string | null>(null);
  const followed = s.account.followed;
  const fill = (t: string) => t.replace("[date]", longDate(date));
  const ready = (strongest !== null || none) && cover !== null;
  const done = s.reviewed[date] !== undefined;
  const score = none ? 0 : strongest;
  const save = () => sv.save(() => set((x) => ({ ...x, reviewed: { ...x.reviewed, [date]: score! }, days: x.days.map((dd) => (dd.date === date ? { ...dd, status: date === yesterday ? "confirmed" : "late", score: score! } : dd)) })), () => savedToast(`Bloat Score for ${longDate(date).split(" ")[0]} set: ${score}.`));
  if (done) return (
    <div className="flex flex-col gap-4 pb-32"><ScreenHead title="Review saved" back={back} />
      <div className="flex flex-col items-center gap-3 px-6 pt-6 text-center"><ScoreDot value={s.reviewed[date]!} size={84} /><p className="display text-[22px] font-bold">Bloat Score {s.reviewed[date]}</p><p className="text-[15px] text-ink-2">{longDate(date)} is confirmed. It now counts in your history and comparisons.</p><Btn onClick={back}>Done</Btn></div></div>
  );
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Review yesterday" back={back} sub={`${longDate(date)}. Highest logged: ${d?.highest ?? "none"}. "Mostly" is a fine answer.`} />
      <div className="flex flex-col gap-6 px-4">
        <Card className="flex flex-col gap-4 p-4">
          <StrengthPicker value={none ? null : strongest} onChange={(v) => { setStrongest(v); setNone(false); }} label={fill(question("DY-01").prompt)} />
          <button type="button" aria-pressed={none} onClick={() => { setNone(!none); setStrongest(null); }} className={cn("press h-11 rounded-full text-[15px] font-semibold ring-1", none ? "bg-brand text-on-brand ring-brand" : "bg-card ring-edge")}>No bloating that day</button>
        </Card>
        <Card className="flex flex-col gap-5 p-4">
          <Choice label={fill(question("DY-02").prompt)} value={cover} onChange={setCover} cols={1} options={options("DY-02")} />
          <Choice label={fill(question("DY-03").prompt)} hint="(optional)" value={food} onChange={setFood} cols={1} options={options("DY-03")} />
        </Card>
        {followed.length > 0 && <Card className="flex flex-col gap-5 p-4">{followed.map((h) => <Choice key={h} label={fill(question("DY-04").prompt).replace("[selected activity]", activityLabel(h).toLowerCase())} value={habits[h] ?? null} onChange={(v) => setHabits({ ...habits, [h]: v ?? "" })} cols={2} options={options("DY-04").filter((o) => o.value !== "skip")} />)}</Card>}
        {date === yesterday && <Card className="p-4"><Choice label={question("WK-01").prompt} hint="(once a week, optional)" value={weekly} onChange={setWeekly} cols={2} options={options("WK-01").filter((o) => o.value !== "skip")} /></Card>}
        <SaveBar state={sv.state} onSave={save} onCheck={sv.check} label="Save review" disabled={!ready} note={!ready ? "Answer the first two questions to save." : undefined} />
      </div>
    </div>
  );
}
const activityLabel = (id: string) => ({ "ACT-01": "Ate quickly", "ACT-02": "Talked a lot while eating", "ACT-08": "Walked after a meal" } as Record<string, string>)[id] ?? id;

// ---------- Patterns: Possible triggers (Balloons), Your journey, Weekly report ----------
export function PatternsScreen({ tab }: { tab: "triggers" | "journey" | "weekly" }) {
  const { s, go } = useApp();
  const t = useMemo(() => triggers(s.days), [s.days]);
  return (
    <div className="flex flex-col gap-2 pb-32">
      <ScreenHead title="Patterns" sub={t.from ? range(t.from, t.to) : "Nothing to compare yet"} />
      <div className="px-4"><Segmented label="Patterns" value={tab} onChange={(v) => go(v === "triggers" ? "patterns" : v)} options={[{ value: "triggers", label: "Possible triggers" }, { value: "journey", label: "Your journey" }, { value: "weekly", label: "Weekly report" }]} /></div>
      <div className="px-4 pt-2">{tab === "triggers" ? <Triggers t={t} /> : tab === "journey" ? <Journey /> : <Weekly />}</div>
    </div>
  );
}

function Triggers({ t }: { t: ReturnType<typeof triggers> }) {
  const { go } = useApp();
  const deck = [...t.worth, ...t.noClear];
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const { reduce, desktop } = useUi();
  if (t.confirmed < t.needed || !deck.length) return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col items-center gap-3 px-5 py-6 text-center">
        <Balloon value={null} label="Waiting" days={t.confirmed} />
        <p className="display text-[20px] font-bold">Your patterns are on their way</p>
        <p className="text-[15px]"><b className="display text-[26px] tnum">{t.confirmed}</b> of {t.needed} confirmed days</p>
        <p className="max-w-[36ch] text-[14px] text-ink-2">{waitingText(t.confirmed, t.needed)}</p>
      </Card>
      <NotEnough list={t.notEnough} />
    </div>
  );
  const it = deck[Math.min(i, deck.length - 1)]!;
  const move = (d: number) => { setDir(d); setI((x) => (x + d + deck.length) % deck.length); };
  const hs = halvesState(it.first_half, it.second_half);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[13.5px] text-ink-2">{t.examined} groups examined; differences can appear by chance.</p>
      <div className={cn(desktop && "grid grid-cols-[minmax(0,1fr)_300px] gap-5")}>
        <div className="flex flex-col gap-3">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.article key={it.id} tabIndex={0} aria-label={balloonPosition(i + 1, deck.length, it.label)} className="bcard flex flex-col gap-4 rounded-[24px] bg-card p-4 shadow-lift outline-none focus-visible:ring-2 focus-visible:ring-brand"
              initial={reduce ? false : { x: dir * 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={reduce ? undefined : { x: -dir * 60, opacity: 0 }} transition={tween(reduce)}
              drag={reduce ? false : "x"} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.2} onDragEnd={(_, p) => { if (p.offset.x < -60) move(1); if (p.offset.x > 60) move(-1); }}
              onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
              <div className="flex items-center justify-between gap-2"><h3 className="text-[17px] font-semibold">{it.label}</h3><Pill tone={it.section === "worth_watching" ? "brand" : "neutral"}>{it.section === "worth_watching" ? BALLOON.worth : BALLOON.noClear}</Pill></div>
              <ChartGate words={<ul className="flex flex-col gap-1 tnum"><li>{BALLOON.with}: {it.mean_with?.toFixed(1) ?? BALLOON.noAverage} on {it.with_days} days</li><li>{BALLOON.without}: {it.mean_without?.toFixed(1) ?? BALLOON.noAverage} on {it.without_days} days</li><li>{HALVES_SENTENCE[hs]}</li></ul>}>
                <div className="flex items-end justify-around rounded-[18px] px-2 pb-3 pt-5" style={{ background: "linear-gradient(180deg, var(--brand-soft) 0%, transparent 100%)" }}>
                  <Balloon value={it.mean_with} label={BALLOON.with} days={it.with_days} />
                  <Balloon value={it.mean_without} label={BALLOON.without} days={it.without_days} flip />
                </div>
              </ChartGate>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hair pt-3">
                <p className="text-[15px]"><b className="display text-[24px] tnum">{signed(it.difference)}</b> <span className="text-ink-2">{BALLOON.withIt}</span></p>
                <Pill>{HALVES_SHORT[hs]}</Pill>
              </div>
              {it.experiment && <Btn kind="secondary" size="sm" onClick={() => go("experiments")}><FlaskConical className="size-4" />Try an experiment: {it.experiment.name}</Btn>}
              <p className="text-[13px] text-ink-2">{COMPARISON_LINE}</p>
            </motion.article>
          </AnimatePresence>
          <div className="flex items-center justify-between">
            <button type="button" aria-label={BALLOON.previous} onClick={() => move(-1)} className="press inline-flex size-10 items-center justify-center rounded-full bg-card shadow-card"><ChevronLeft className="size-5" /></button>
            <div className="flex items-center gap-1.5" aria-hidden>{deck.map((d, k) => <span key={d.id} className={cn("h-1.5 rounded-full transition-all", k === i ? "w-5 bg-ink" : "w-1.5 bg-edge")} />)}</div>
            <span className="text-[13px] text-ink-2 tnum">{i + 1} of {deck.length}</span>
            <button type="button" aria-label={BALLOON.next} onClick={() => move(1)} className="press inline-flex size-10 items-center justify-center rounded-full bg-card shadow-card"><ChevronRight className="size-5" /></button>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <SectionHead title={`${BALLOON.worth} · ${t.worth.length}`} />
          {t.worth.length ? t.worth.map((w) => <Row key={w.id} cat="pattern" title={w.label} sub={`${w.mean_with?.toFixed(1)} with, ${w.mean_without?.toFixed(1)} without`} value={signed(w.difference)} onClick={() => { setI(deck.indexOf(w)); }} selected={deck[i]?.id === w.id} />) : <p className="text-[14px] text-ink-2">{BALLOON.worthEmpty}</p>}
          <SectionHead title={`${BALLOON.noClear} · ${t.noClear.length}`} />
          {t.noClear.map((w) => <Row key={w.id} cat="none" title={w.label} value={signed(w.difference)} onClick={() => setI(deck.indexOf(w))} selected={deck[i]?.id === w.id} />)}
        </div>
      </div>
      <Table caption={BALLOON.tableCaption} head={[...BALLOON.tableHead]} rows={deck.map((d) => [d.label, d.mean_with?.toFixed(1) ?? "–", d.with_days, d.mean_without?.toFixed(1) ?? "–", d.without_days, signed(d.difference), HALVES_SHORT[halvesState(d.first_half, d.second_half)]])} />
      <NotEnough list={t.notEnough} />
      <p className="text-[13px] text-ink-2">{FOLLOWED_ONLY_NOTE}</p>
      <p className="text-[13px] text-ink-2">{TRIGGERS_FOOTER}</p>
    </div>
  );
}
function NotEnough({ list }: { list: Item[] }) {
  if (!list.length) return null;
  return (
    <details className="rounded-[16px] bg-card px-4 py-3 shadow-card">
      <summary className="cursor-pointer text-[15px] font-semibold">Not enough data yet · {list.length}</summary>
      <ul className="mt-2 flex flex-col divide-y divide-hair">{list.map((n) => <li key={n.id} className="py-2"><p className="text-[14.5px] font-medium">{n.label}</p><p className="text-[13px] text-ink-2">{needText(n)}</p></li>)}</ul>
    </details>
  );
}

function Journey() {
  const { s } = useApp();
  const days = s.days;
  const u = usual(days);
  const c = counts(days);
  if (days.length < 3) return <Empty cat="pattern" title="Your journey starts with a few days">A line of your weekly averages appears here, with gaps where days are missing.</Empty>;
  // Rolling 7-day average of confirmed scores; a gap when fewer than 4 of the 7 days are scored.
  const points = days.map((d, k) => {
    const win = days.slice(Math.max(0, k - 6), k + 1).filter((x) => x.score !== null);
    return { label: monthDay(d.date), v: win.length >= 4 ? Math.round((win.reduce((a, x) => a + (x.score ?? 0), 0) / win.length) * 10) / 10 : null };
  });
  const last28 = days.slice(-28);
  const parts = [
    { label: "Confirmed", n: last28.filter((d) => d.status === "confirmed").length, color: "var(--brand)" },
    { label: "Reviewed late", n: last28.filter((d) => d.status === "late").length, color: "var(--s2)" },
    { label: "Not confirmed", n: last28.filter((d) => d.status === "unconfirmed").length, color: "var(--edge)" },
    { label: "Nothing logged", n: last28.filter((d) => d.status === "none").length, color: "var(--inset)" },
  ];
  const starts = days.flatMap((d) => d.entries.filter((e) => e.kind === "bloating").map((e) => e.time));
  const band = (t: string) => { const h = (Number(t.split(":")[0]) % 12) + (t.endsWith("pm") ? 12 : 0); return h < 12 ? 0 : h < 17 ? 1 : h < 21 ? 2 : 3; };
  const bands = ["Morning", "Afternoon", "Evening", "Night"].map((l, k) => ({ label: l, n: starts.filter((t) => band(t) === k).length }));
  const gaps = points.filter((p) => p.v === null).length;
  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3 p-4">
        <SectionHead title="Weekly average over time" desc="Each point is the average of the 7 days up to it. A gap means fewer than 4 of those days had a score." />
        <ChartGate words={<p>{points.filter((p) => p.v !== null).length} points, {gaps} gaps. Latest: {points[points.length - 1]!.v ?? "no average"}. Your usual: {u ?? "not yet"}.</p>}>
          <TrendLine points={points} usual={u} />
        </ChartGate>
        <Table caption="Weekly average by day" head={["Day", "7-day average"]} rows={points.slice().reverse().map((p) => [p.label, p.v ?? "gap"])} />
      </Card>
      <Card className="flex flex-col gap-3 p-4">
        <SectionHead title="How complete the last 28 days are" desc="Each day falls in exactly one part." />
        <ChartGate words={<p>{parts.map((p) => `${p.label}: ${p.n}`).join(", ")} of 28.</p>}>
          <Doughnut parts={parts} total={last28.length} center={<><span className="display text-[24px] font-bold tnum">{c.confirmed}</span><span className="text-[11.5px] text-ink-2">confirmed</span></>} />
        </ChartGate>
      </Card>
      <Card className="flex flex-col gap-3 p-4">
        <SectionHead title="When bloating started" desc={`${starts.length} logged starts, by part of the day.`} />
        <ChartGate words={<p>{bands.map((b) => `${b.label} ${b.n}`).join(", ")}.</p>}><HourBars bands={bands} /></ChartGate>
      </Card>
    </div>
  );
}

function Weekly() {
  const { s, go } = useApp();
  const days = s.days;
  const week = days.slice(-7), prev = days.slice(-14, -7);
  const avg = (xs: typeof days) => { const sc = xs.filter((d) => d.score !== null); return sc.length >= 4 ? Math.round((sc.reduce((a, d) => a + (d.score ?? 0), 0) / sc.length) * 10) / 10 : null; };
  const a = avg(week), b = avg(prev);
  const [sel, setSel] = useState<string | null>(week[week.length - 1]?.date ?? null);
  if (week.length < 7) return <Empty cat="review" title="Your first weekly report comes after 7 days" />;
  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3 p-4">
        <p className="text-[13px] font-medium text-ink-2">{range(week[0]!.date, week[6]!.date)}</p>
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Average" value={a !== null ? String(a) : "–"} note={a !== null ? `${week.filter((d) => d.score !== null).length} scored days` : "needs 4 days"} />
          <Stat label="Week before" value={b !== null ? String(b) : "–"} />
          <Stat label="Change" value={a !== null && b !== null ? signed(Math.round((a - b) * 10) / 10) : "–"} note={a !== null && b !== null ? "points" : "not comparable"} />
        </div>
        <ChartGate words={<p>{week.map((d) => `${shortDate(d.date)} ${d.score ?? "?"}`).join(", ")}.</p>}><ScoreBars days={week.map(toBar)} selected={sel} onSelect={setSel} height={150} /></ChartGate>
        <p className="text-[13px] text-ink-2">{COMPARISON_LINE}</p>
      </Card>
      <Row cat="pattern" title="Possible triggers this period" sub="See the balloons" chevron onClick={() => go("patterns")} />
      <Row icon={<span className="inline-flex size-9 items-center justify-center rounded-[11px] bg-inset"><FileText className="size-5 text-ink-2" /></span>} title="Doctor report" sub="Share your records with a doctor" chevron onClick={() => go("reports")} />
    </div>
  );
}
export const _k = { KV, clock };
