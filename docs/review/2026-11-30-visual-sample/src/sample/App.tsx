import { useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { Toaster, toast } from "sonner";
import { CalendarDays, Check, ChartColumn, House, Info, Plus, User } from "lucide-react";
import { cn } from "cn";
import { pastDays, todayEntries, type Entry, type Scenario } from "../../../2026-11-30-prototype/src/data";
import { AddMeal, type SaveMode } from "./AddMeal";
import { Patterns } from "./Patterns";
import { Today } from "./Today";
import { SampleCtx, tween } from "./parts";

export type Screen = "today" | "patterns";
export type SampleSettings = { scenario: Scenario; saveMode: SaveMode; hideCharts: boolean; reduce: boolean };
export type SampleApi = { go: (s: Screen) => void; openMeal: () => void; clearToasts: () => void };

/** The two-screen sample in a 390 x 844 phone-sized area, no decorative frame. */
export function SampleApp({ settings, onScreen, apiRef }: { settings: SampleSettings; onScreen: (k: Screen | "meal") => void; apiRef?: React.MutableRefObject<SampleApi | null> }) {
  const { scenario, saveMode, hideCharts, reduce } = settings;
  const days = useMemo(() => pastDays(scenario), [scenario]);
  const [screen, setScreen] = useState<Screen>("today");
  const [entries, setEntries] = useState<Entry[]>(() => todayEntries(scenario));
  const [meal, setMeal] = useState(false);
  const [mealRun, setMealRun] = useState(0);
  const [fresh, setFresh] = useState<string | null>(null);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => { onScreen(meal ? "meal" : screen); }, [meal, screen, onScreen]);
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [screen]);
  useEffect(() => { if (apiRef) apiRef.current = { go: setScreen, openMeal: () => { setScreen("today"); setMealRun((n) => n + 1); setMeal(true); }, clearToasts: () => toast.dismiss() }; }, [apiRef]);

  const openMeal = () => { setMealRun((n) => n + 1); setMeal(true); };
  // Sonner places custom toasts at the left of its 356 px column: a full-width wrapper centres the pill.
  const saved = (msg: string) => toast.custom(() => (
    <div className="sample flex w-[356px] justify-center"><div role="status" className="flex items-center gap-2.5 rounded-full bg-ink py-2.5 pl-3 pr-4 text-[15px] font-semibold text-white shadow-float">
      <span className="inline-flex size-6 items-center justify-center rounded-full bg-white/15"><Check className="size-4" strokeWidth={3} aria-hidden /></span>{msg}
    </div></div>
  ), { duration: 3200 });
  const info = (what: string) => toast.custom(() => (
    <div className="sample flex w-[356px] justify-center"><div role="status" className="flex items-center gap-2.5 rounded-full bg-card py-2.5 pl-3 pr-4 text-[14.5px] font-medium text-ink shadow-float ring-1 ring-edge">
      <Info className="size-[18px] text-ink-2" aria-hidden />&ldquo;{what}&rdquo; is not part of this sample.
    </div></div>
  ), { duration: 2600 });

  const onSaved = (e: Entry) => {
    setEntries((xs) => [...xs, e]);
    setFresh(`${e.kind}-${e.time}-${e.text}`);
    setMeal(false);
    setScreen("today");
    saved("Meal saved.");
  };

  const tabs = [
    { key: "today", label: "Today", icon: House },
    { key: "history", label: "History", icon: CalendarDays },
    { key: "patterns", label: "Patterns", icon: ChartColumn },
    { key: "you", label: "You", icon: User },
  ] as const;
  const pick = (k: (typeof tabs)[number]["key"]) => (k === "today" || k === "patterns" ? setScreen(k) : info(k === "history" ? "History" : "You"));

  return (
    <SampleCtx.Provider value={{ reduce, hideCharts }}>
      <MotionConfig reducedMotion={reduce ? "always" : "never"} transition={tween(reduce)}>
        <div ref={setRoot} className={cn("sample relative h-full overflow-hidden bg-ground", reduce && "reduce")} data-screen={screen}>
          <div ref={scroller} id="sample-main" className="absolute inset-0 overflow-y-auto overflow-x-hidden">
            {screen === "today"
              ? <Today scenario={scenario} days={days} entries={entries} fresh={fresh} openMeal={openMeal} goPatterns={() => setScreen("patterns")} info={info} saved={saved} />
              : <Patterns days={days} info={info} />}
          </div>

          <nav aria-label="Main" className="absolute inset-x-3.5 bottom-3.5 z-20 grid h-[62px] grid-cols-5 items-center rounded-full bg-card/95 px-1 shadow-float ring-1 ring-black/[0.03] backdrop-blur">
            {tabs.slice(0, 2).map((t) => <Tab key={t.key} t={t} on={screen === t.key} pick={pick} />)}
            <div className="flex justify-center">
              <button type="button" aria-label="Log bloating" onClick={() => info("Log bloating")}
                className="press -mt-1 inline-flex size-[50px] items-center justify-center rounded-full bg-card text-ink shadow-lift ring-1 ring-black/[0.04]">
                <Plus className="size-[26px]" strokeWidth={2.4} aria-hidden />
              </button>
            </div>
            {tabs.slice(2).map((t) => <Tab key={t.key} t={t} on={screen === t.key} pick={pick} />)}
          </nav>

          <AddMeal key={mealRun} open={meal} onClose={() => setMeal(false)} onSaved={onSaved} mode={saveMode} container={root} />
          <Toaster position="top-center" offset={14} toastOptions={{ unstyled: true }} />
        </div>
      </MotionConfig>
    </SampleCtx.Provider>
  );
}

function Tab({ t, on, pick }: { t: { key: "today" | "history" | "patterns" | "you"; label: string; icon: typeof House }; on: boolean; pick: (k: "today" | "history" | "patterns" | "you") => void }) {
  const Icon = t.icon;
  return (
    <button type="button" aria-current={on ? "page" : undefined} onClick={() => pick(t.key)}
      className={cn("press flex flex-col items-center gap-[3px] py-1 text-[11px] font-semibold", on ? "text-ink" : "text-ink-3")}>
      <Icon className="size-[22px]" strokeWidth={on ? 2.5 : 2} fill={on && t.key === "today" ? "currentColor" : "none"} fillOpacity={on ? 0.12 : 0} aria-hidden />
      {t.label}
    </button>
  );
}
