import { useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { Toaster, toast } from "sonner";
import { CalendarDays, Check, ChartColumn, House, Info, LifeBuoy, Plus, User } from "lucide-react";
import { TODAY, addDays, pastDays, todayEntries, type Entry, type Scenario } from "../data";
import { AddMeal, type SaveMode } from "./AddMeal";
import { History } from "./History";
import { Patterns } from "./Patterns";
import { Today } from "./Today";
import { Logo, ProtoCtx, cx, tween } from "./ui";

export type Screen = "today" | "history" | "patterns";
export type ProtoSettings = { scenario: Scenario; desk: boolean; saveMode: SaveMode; hideCharts: boolean; reduce: boolean };
export type ProtoApi = { go: (s: Screen) => void; openMeal: () => void; select: (d: string) => void };

/** The prototype app. `onAbout` tells the review page which screen (or the meal sheet) is in view. */
export function ProtoApp({ settings, onAbout, apiRef }: { settings: ProtoSettings; onAbout: (k: Screen | "meal") => void; apiRef?: React.MutableRefObject<ProtoApi | null> }) {
  const { scenario, desk, saveMode, hideCharts, reduce } = settings;
  const days = useMemo(() => pastDays(scenario), [scenario]);
  const [screen, setScreen] = useState<Screen>("today");
  const [entries, setEntries] = useState<Entry[]>(() => todayEntries(scenario));
  const [selected, setSelected] = useState<string | null>(addDays(TODAY, -1));
  const [meal, setMeal] = useState(false);
  const [mealRun, setMealRun] = useState(0);
  const openMeal = () => { setMealRun((n) => n + 1); setMeal(true); };
  const [fresh, setFresh] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => { onAbout(meal ? "meal" : screen); }, [meal, screen, onAbout]);
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [screen]);

  const go = (s: Screen) => setScreen(s);
  const openDay = (d: string) => { setSelected(d); setScreen("history"); };
  const saved = (msg: string) => toast.custom(() => <div className="toast" role="status"><Check size={18} strokeWidth={3} color="var(--inverse-accent)" aria-hidden />{msg}</div>, { duration: 3200 });
  const info = (what: string) => toast.custom(() => <div className="toast info" role="status"><Info size={18} aria-hidden />&ldquo;{what}&rdquo; is not part of this prototype.</div>, { duration: 2600 });

  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = { go: setScreen, openMeal: () => { setScreen("today"); setMealRun((n) => n + 1); setMeal(true); }, select: (d) => { setSelected(d); setScreen("history"); } };
  }, [apiRef]);

  const onSaved = (e: Entry) => {
    setEntries((xs) => [...xs, e]);
    setFresh(`${e.kind}-${e.time}-${e.text}`);
    setMeal(false);
    setScreen("today");
    saved("Meal saved.");
  };

  const nav: Array<{ key: Screen | "you"; label: string; icon: React.ReactNode }> = [
    { key: "today", label: "Today", icon: <House size={22} aria-hidden /> },
    { key: "history", label: "History", icon: <CalendarDays size={22} aria-hidden /> },
    { key: "patterns", label: "Patterns", icon: <ChartColumn size={22} aria-hidden /> },
    { key: "you", label: "You", icon: <User size={22} aria-hidden /> },
  ];
  const pick = (k: Screen | "you") => (k === "you" ? info("You") : go(k));

  const content = screen === "today"
    ? <Today scenario={scenario} days={days} entries={entries} fresh={fresh} openMeal={openMeal} openDay={openDay} goPatterns={() => go("patterns")} info={info} saved={saved} />
    : screen === "history" ? <History days={days} selected={selected} select={setSelected} info={info} />
      : <Patterns days={days} info={info} />;

  return (
    <ProtoCtx.Provider value={{ reduce, desk, hideCharts }}>
      <MotionConfig reducedMotion={reduce ? "always" : "never"} transition={tween(reduce)}>
        <div ref={root} className={cx("bb", desk && "desk", reduce && "reduce")} data-screen={screen}>
          <div className="shell">
            {desk && (
              <nav className="side" aria-label="Main">
                <div className="brand"><span className="mark" aria-hidden><Logo /></span>Bloat Buddy</div>
                <button type="button" className="btn btn-primary full" onClick={() => info("Log bloating")}><Plus size={20} aria-hidden />Log bloating</button>
                <div className="snav">
                  {nav.map((n) => (
                    <button key={n.key} type="button" className="sitem" aria-current={screen === n.key ? "page" : undefined} onClick={() => pick(n.key)}>
                      {screen === n.key && <motion.span layoutId="side-pill" className="pill" transition={tween(reduce)} />}
                      {n.icon}{n.label}
                    </button>
                  ))}
                </div>
                <button type="button" className="side-foot link" style={{ color: "var(--ink)", fontWeight: 500 }} onClick={() => info("When to get medical help")}><LifeBuoy size={18} aria-hidden />When to get medical help</button>
              </nav>
            )}
            <main ref={scroller} className="scroll" id="proto-main">{content}</main>
          </div>
          {!desk && (
            <nav className="tabbar" aria-label="Main">
              {nav.slice(0, 2).map((n) => <Tab key={n.key} n={n} on={screen === n.key} pick={pick} reduce={reduce} />)}
              <button type="button" className="tb tb-log" aria-label="Log bloating" onClick={() => info("Log bloating")}><span className="ic"><Plus size={26} aria-hidden /></span>Log</button>
              {nav.slice(2).map((n) => <Tab key={n.key} n={n} on={screen === n.key} pick={pick} reduce={reduce} />)}
            </nav>
          )}
          <AddMeal key={mealRun} open={meal} onClose={() => setMeal(false)} onSaved={onSaved} mode={saveMode} />
          <Toaster position={desk ? "bottom-right" : "top-center"} offset={desk ? 24 : 16} toastOptions={{ unstyled: true }} />
        </div>
      </MotionConfig>
    </ProtoCtx.Provider>
  );
}

function Tab({ n, on, pick, reduce }: { n: { key: Screen | "you"; label: string; icon: React.ReactNode }; on: boolean; pick: (k: Screen | "you") => void; reduce: boolean }) {
  return (
    <button type="button" className="tb" aria-current={on ? "page" : undefined} onClick={() => pick(n.key)}>
      <span className="ic">{on && <motion.span layoutId="tab-pill" className="pill" transition={tween(reduce)} />}{n.icon}</span>{n.label}
    </button>
  );
}
