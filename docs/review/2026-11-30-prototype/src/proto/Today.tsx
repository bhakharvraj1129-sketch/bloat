import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, Droplet, Footprints, Utensils, Sparkles, FileText, LineChart, CalendarRange, FlaskConical, Lightbulb } from "lucide-react";
import { TODAY, addDays, counts, dayNum, longDate, monthDay, triggers, weekdayLetter, type Day, type Entry, type Scenario } from "../data";
import { Button, Logo, ScoreMark, Section, cx, tween, useProto } from "./ui";

type Props = {
  scenario: Scenario; days: Day[]; entries: Entry[]; fresh: string | null;
  openMeal: () => void; openDay: (date: string) => void; goPatterns: () => void; info: (what: string) => void; saved: (msg: string) => void;
};

export function Today(p: Props) {
  const { desk } = useProto();
  const so = <TodaySoFar {...p} />;
  return desk ? (
    <div className="desk-cols">
      <div className="desk-main"><div className="page"><Header /><Summary {...p} /><Week {...p} /><Patterns {...p} /><CardOfDay info={p.info} /></div></div>
      <aside className="panel" aria-label="Today so far">{so}</aside>
    </div>
  ) : (
    <div className="page"><Header /><Summary {...p} /><Week {...p} />{so}<Patterns {...p} /><CardOfDay info={p.info} /></div>
  );
}

function Header() {
  const { desk } = useProto();
  return (
    <header className="head">
      <div className="head-text"><p className="t-date">{longDate(TODAY)}</p><h1 className="t-title">Today</h1></div>
      {!desk && <span className="mark" aria-hidden><Logo /></span>}
    </header>
  );
}

/** The day's summary leads: the highest strength logged so far, or the question when nothing is logged. */
function Summary({ entries, info, saved }: Props) {
  const { reduce } = useProto();
  const bloats = entries.filter((e) => e.kind === "bloating");
  const highest = bloats.length ? Math.max(...bloats.map((b) => b.strength ?? 0)) : null;
  const [none, setNone] = useState<"idle" | "saving" | "done">("idle");
  return (
    <section className="card stack" aria-labelledby="sum">
      {highest !== null ? (
        <>
          <div className="row-between" style={{ alignItems: "flex-end" }}>
            <div className="stack-s">
              <p className="t-label" id="sum">Highest logged so far</p>
              <p role="img" aria-label={`${highest} out of 10`}><span className="t-hero">{highest}</span> <span className="t-unit">/ 10</span></p>
            </div>
            <p className="t-strong" style={{ textAlign: "right" }}>{bloats.length} {bloats.length === 1 ? "episode" : "episodes"} · 40 min</p>
          </div>
          <Button className="full lg" onClick={() => info("Log bloating")}>I feel bloated</Button>
          <p className="t-cap">Tomorrow morning, a short review sets today&apos;s Bloat Score.</p>
        </>
      ) : (
        <>
          <div className="stack-s">
            <h2 className="t-section" id="sum">How are you feeling?</h2>
            {entries.length === 0 && none !== "done" && <p className="t-meta">Nothing logged yet today.</p>}
          </div>
          <Button className="full lg" onClick={() => info("Log bloating")}>I feel bloated</Button>
          <AnimatePresence initial={false}>
            {none !== "done" && (
              <motion.div exit={{ opacity: 0, height: 0 }} transition={tween(reduce)} style={{ overflow: "hidden" }}>
                <Button variant="tonal" className="full" busy={none === "saving"} disabled={none === "saving"}
                  onClick={() => { setNone("saving"); setTimeout(() => { setNone("done"); saved("Noted: no bloating so far today."); }, 900); }}>
                  {none === "saving" ? "Saving…" : "No bloating so far today"}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
          {none === "done" && <p className="t-cap">Tomorrow morning, a short review sets today&apos;s Bloat Score.</p>}
        </>
      )}
    </section>
  );
}

/** Last 7 days: each day shows its mark, and opens in History. */
function Week({ days, entries, openDay }: Props) {
  const dates = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6));
  const todayHigh = entries.filter((e) => e.kind === "bloating").reduce<number | null>((m, e) => Math.max(m ?? 0, e.strength ?? 0), null);
  return (
    <section className="card stack" aria-labelledby="wk">
      <div className="row-between">
        <h2 className="t-label" id="wk">Last 7 days</h2>
        <button type="button" className="link t-meta" onClick={() => openDay(addDays(TODAY, -1))}>History</button>
      </div>
      <div className="week">
        {dates.map((d) => {
          const day = days.find((x) => x.date === d);
          const isToday = d === TODAY;
          const mark = isToday
            ? (todayHigh !== null ? <ScoreMark value={todayHigh} kind="unconfirmed" /> : entries.length ? <ScoreMark value={null} /> : <ScoreMark value={null} kind="empty" />)
            : !day || day.status === "none" ? <ScoreMark value={null} kind="empty" />
              : day.status === "unconfirmed" ? <ScoreMark value={day.highest} kind="unconfirmed" />
                : <ScoreMark value={day.score} />;
          return (
            <button key={d} type="button" className={cx("wday", isToday && "today")} onClick={() => openDay(isToday ? addDays(TODAY, -1) : d)}
              aria-label={`${longDate(d)}${isToday ? ", today" : ""}`}>
              <span className="l" aria-hidden>{weekdayLetter(d)}</span>
              <span className="d tab" aria-hidden>{dayNum(d)}</span>
              {mark}
            </button>
          );
        })}
      </div>
      <p className="t-cap">Numbers are Bloat Scores. Dashed: highest logged, not yet confirmed. ?: no score.</p>
    </section>
  );
}

function TodaySoFar({ entries, fresh, openMeal, info }: Props) {
  const { reduce, desk } = useProto();
  const sorted = [...entries].sort((a, b) => toMin(a.time) - toMin(b.time));
  return (
    <Section title="Today so far" id="tsf" action={sorted.length ? <button type="button" className="link t-meta" onClick={() => info("Edit today's entries")}>Edit</button> : undefined}>
      <div className="group">
        {sorted.length === 0 ? (
          <div className="rowi"><span className="t-meta">Entries appear here as you add them.</span></div>
        ) : (
          <motion.ul layout={!reduce} style={{ listStyle: "none", margin: 0, padding: 0 }}>
            <AnimatePresence initial={false}>
              {sorted.map((e) => {
                const key = `${e.kind}-${e.time}-${e.text}`;
                return (
                  <motion.li key={key} layout={!reduce} initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={tween(reduce)}
                    className={cx("rowi", fresh === key && "fresh")} style={{ overflow: "hidden" }}>
                    <span className="t-meta tab" style={{ width: 64, flexShrink: 0 }}>{e.time}</span>
                    <span className="icon-dot" aria-hidden>{e.kind === "meal" ? <Utensils size={18} /> : <Logo size={18} />}</span>
                    <span className="grow"><span>{e.kind === "bloating" ? `Bloating, strongest ${e.strength}` : e.text}</span><span className="t-cap">{e.kind === "meal" ? "Meal" : "1:40 to 2:20 pm"}</span></span>
                    {e.kind === "bloating" && <ScoreMark value={e.strength ?? null} label={`Strength ${e.strength}`} />}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        )}
        <div className="adds" role="group" aria-label="Add to today" style={desk ? { padding: "12px 16px 16px" } : undefined}>
          <Button variant="tonal" className="add" onClick={openMeal}><Utensils size={20} aria-hidden />Meal</Button>
          <Button variant="tonal" className="add" onClick={() => info("Add activity")}><Footprints size={20} aria-hidden />Activity</Button>
          <Button variant="tonal" className="add" onClick={() => info("Log bowel movement")}><Droplet size={20} aria-hidden />Bowel movement</Button>
        </div>
      </div>
    </Section>
  );
}

function Patterns({ days, scenario, goPatterns, info }: Props) {
  const t = triggers(days);
  const c = counts(days);
  const rows: Array<{ icon: React.ReactNode; title: string; sub?: string; go: () => void }> = [
    { icon: <Sparkles size={18} />, title: "Possible triggers", sub: t.worth.length ? `${t.worth.length} worth watching` : `${t.confirmed} of ${t.needed} confirmed days`, go: goPatterns },
    { icon: <LineChart size={18} />, title: "Your journey", sub: c.logged ? `${c.logged} days logged since ${monthDay(days[0]?.date ?? TODAY)}` : undefined, go: () => info("Your journey") },
    { icon: <CalendarRange size={18} />, title: "Weekly report", sub: scenario === "new" ? undefined : `${monthDay(addDays(TODAY, -7))} to ${dayNum(addDays(TODAY, -1))}`, go: () => info("Weekly report") },
    { icon: <FileText size={18} />, title: "Doctor report", go: () => info("Doctor report") },
    { icon: <FlaskConical size={18} />, title: "Experiments", go: () => info("Experiments") },
  ];
  return (
    <Section title="Your patterns" id="yp">
      <nav className="group" aria-label="Your patterns">
        {rows.map((r) => (
          <button key={r.title} type="button" className="rowi" onClick={r.go}>
            <span className="icon-dot" aria-hidden>{r.icon}</span>
            <span className="grow"><span className="t-strong">{r.title}</span>{r.sub && <span className="t-cap">{r.sub}</span>}</span>
            <ChevronRight size={20} className="chev" aria-hidden />
          </button>
        ))}
      </nav>
    </Section>
  );
}

function CardOfDay({ info }: { info: (w: string) => void }) {
  return (
    <button type="button" className="group rowi" style={{ borderRadius: "var(--r-card)", background: "var(--surface)" }} onClick={() => info("Today's card")}>
      <span className="icon-dot" aria-hidden style={{ background: "var(--brand-tint)", color: "var(--brand-text)" }}><Lightbulb size={18} /></span>
      <span className="grow"><span className="t-label">Today&apos;s card · Tip</span><span className="t-strong">Eat more slowly</span></span>
      <ChevronRight size={20} className="chev" aria-hidden />
    </button>
  );
}

function toMin(t: string) { const m = /^(\d{1,2}):(\d{2}) (am|pm)$/.exec(t); return m ? (Number(m[1]) % 12 + (m[3] === "pm" ? 12 : 0)) * 60 + Number(m[2]) : 0; }
