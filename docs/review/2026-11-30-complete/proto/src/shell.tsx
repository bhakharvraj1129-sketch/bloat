// The app frame: theme, motion settings, navigation (bottom bar on phones, sidebar on computers), page
// transitions, the sheet host and toasts.
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Toaster } from "sonner";
import { cn } from "cn";
import { CalendarDays, ChartColumn, FileText, FlaskConical, BookOpen, House, Plus, User } from "lucide-react";
import { DUR } from "@/lib/motion";
import { firstName, useApp, type RouteName } from "./data/store";
import { CatTile, Sheet, UiCtx, tween, Wave } from "./kit/kit";
import { BowelSheet, EpisodeSheet, ExerciseSheet, HabitSheet, LogBloatingSheet, StillSheet, TodayScreen } from "./screens/today";
import { MealSheet } from "./screens/meal";
import { DayScreen, HistoryScreen, PatternsScreen, ReviewScreen } from "./screens/analytics";
import { Activate, Forgot, ForgotSent, HelpPage, HowPage, LinkExpired, Reset, ResetDone, Setup, SignIn, SignedOut, StartPage, StubPage, UnavailablePage, Verify } from "./screens/auth";
import { AccountScreen, AppearanceScreen, ArticleScreen, CardScreen, DeleteScreen, ExperimentScreen, ExperimentsScreen, ExportScreen, HealthScreen, LearnScreen, LoggingScreen, PrivacySettings, ProfileScreen, ReportPreview, ReportsScreen, YouScreen } from "./screens/more";

const APP_ROUTES: RouteName[] = ["today", "profile", "day", "history", "patterns", "journey", "weekly", "reports", "report-preview", "experiments", "experiment", "learn", "article", "card", "you", "appearance", "logging", "privacy-settings", "account", "export", "delete", "health"];
const tabOf = (n: RouteName) => (["history", "day"].includes(n) ? "history" : ["patterns", "journey", "weekly"].includes(n) ? "patterns" : ["reports", "report-preview", "export"].includes(n) ? "reports" : ["experiments", "experiment"].includes(n) ? "experiments" : ["learn", "article", "card"].includes(n) ? "learn" : ["you", "appearance", "logging", "privacy-settings", "account", "delete", "health", "profile"].includes(n) ? "you" : "today");

export function ProtoApp({ device, systemDark }: { device: "mobile" | "desktop"; systemDark: boolean }) {
  const { s, go, close, open } = useApp();
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const [change, setChange] = useState<{ text: string } | null>(null);
  const [chooser, setChooser] = useState(false);
  const dark = s.settings.theme === "dark" || (s.settings.theme === "system" && systemDark);
  const reduce = s.settings.reduce;
  const desktop = device === "desktop";
  const r = s.route;
  const inApp = APP_ROUTES.includes(r.name) && s.auth === "signed_in";
  useEffect(() => { if (!change) return; const t = window.setTimeout(() => setChange(null), 7000); return () => window.clearTimeout(t); }, [change]);
  useEffect(() => { root?.querySelector("#proto-main")?.scrollTo({ top: 0 }); }, [r, root]);
  const saved = (text: string) => { close(); setChange({ text }); if (r.name !== "today") go("today"); };

  const screen = (() => {
    const p = r.params ?? {};
    switch (r.name) {
      case "start": return <StartPage />;
      case "help": return <HelpPage />;
      case "how": return <HowPage />;
      case "privacy": return <StubPage title="Privacy" />;
      case "terms": return <StubPage title="Terms" />;
      case "unavailable": return <UnavailablePage />;
      case "signin": return <SignIn />;
      case "session-expired": return <SignIn expired />;
      case "activate": return <Activate />;
      case "verify": return <Verify />;
      case "link-expired": return <LinkExpired kind={p.kind ?? "verify"} />;
      case "forgot": return <Forgot />;
      case "forgot-sent": return <ForgotSent email={p.email ?? s.account.email} />;
      case "reset": return <Reset />;
      case "reset-done": return <ResetDone />;
      case "signed-out": return <SignedOut />;
      case "setup": return <Setup />;
      case "today": return <TodayScreen change={change} />;
      case "profile": return <ProfileScreen />;
      case "day": return <DayScreen date={p.date!} />;
      case "review": return <ReviewScreen date={p.date!} />;
      case "history": return <HistoryScreen />;
      case "patterns": return <PatternsScreen tab="triggers" />;
      case "journey": return <PatternsScreen tab="journey" />;
      case "weekly": return <PatternsScreen tab="weekly" />;
      case "reports": return <ReportsScreen />;
      case "report-preview": return <ReportPreview days={p.days ?? "30"} sections={p.sections ?? ""} />;
      case "experiments": return <ExperimentsScreen />;
      case "experiment": return <ExperimentScreen k={p.key!} safety={p.safety} />;
      case "learn": return <LearnScreen />;
      case "article": return <ArticleScreen id={p.id!} />;
      case "card": return <CardScreen />;
      case "you": return <YouScreen />;
      case "appearance": return <AppearanceScreen />;
      case "logging": return <LoggingScreen />;
      case "privacy-settings": return <PrivacySettings />;
      case "account": return <AccountScreen />;
      case "export": return <ExportScreen />;
      case "delete": return <DeleteScreen />;
      case "health": return <HealthScreen />;
    }
  })();

  const sh = s.sheet;
  return (
    <UiCtx.Provider value={{ reduce, hideCharts: s.settings.hideCharts, desktop, container: root }}>
      <MotionConfig reducedMotion={reduce ? "always" : "never"} transition={tween(reduce)}>
        <div ref={setRoot} className={cn("app relative flex h-full overflow-hidden", dark && "dark", reduce && "reduce")} data-route={r.name} data-device={device}>
          {inApp && desktop && <Sidebar onLog={() => setChooser(true)} />}
          <div id="proto-main" className="relative h-full min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.main key={`${r.name}-${JSON.stringify(r.params ?? {})}`} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={tween(reduce, DUR.base)} className={cn("min-h-full", desktop && inApp && "mx-auto max-w-[1080px]")}>
                {screen}
              </motion.main>
            </AnimatePresence>
          </div>
          {inApp && !desktop && <TabBar onLog={() => setChooser(true)} />}

          {/* Sheets */}
          <LogBloatingSheet key={`b${sh?.kind === "bloat"}`} open={sh?.kind === "bloat"} onClose={close} onSaved={saved} />
          {sh?.kind === "episode" && <EpisodeSheet id={sh.id!} open onClose={close} onSaved={saved} />}
          {sh?.kind === "meal" && <MealSheet key={sh.id ?? sh.mode ?? "m"} open onClose={close} startMode={sh.mode} id={sh.id} />}
          <HabitSheet key={`h${sh?.kind === "habit"}`} open={sh?.kind === "habit"} onClose={close} />
          <BowelSheet key={`w${sh?.kind === "bowel"}`} open={sh?.kind === "bowel"} onClose={close} />
          <ExerciseSheet key={`x${sh?.kind === "exercise"}`} open={sh?.kind === "exercise"} onClose={close} />
          <StillSheet open={sh?.kind === "still"} onClose={close} />
          <Sheet open={chooser} title="What do you want to log?" onClose={() => setChooser(false)} dirty={false} busy={false}>
            <div className="grid grid-cols-2 gap-2">
              {([["bloat", "Bloating", () => open({ kind: "bloat" })], ["meal", "Meal", () => open({ kind: "meal", mode: s.release === "future" ? "typed" : "manual" })], ["move", "Habit", () => open({ kind: "habit" })], ["bowel", "Bowel movement", () => open({ kind: "bowel" })], ["exercise", "Exercise", () => open({ kind: "exercise" })]] as const).map(([cat, l, fn]) => (
                <button key={cat} type="button" onClick={() => { setChooser(false); window.setTimeout(fn, reduce ? 0 : 180); }} className="press flex items-center gap-3 rounded-[18px] bg-inset p-3 text-left text-[15px] font-semibold"><CatTile cat={cat} />{l}</button>
              ))}
            </div>
          </Sheet>
          <Toaster position="top-center" offset={14} toastOptions={{ unstyled: true }} />
        </div>
      </MotionConfig>
    </UiCtx.Provider>
  );
}

function TabBar({ onLog }: { onLog: () => void }) {
  const { s, go } = useApp();
  const { reduce } = { reduce: s.settings.reduce };
  const cur = tabOf(s.route.name);
  const tabs = [["today", "Today", House], ["history", "History", CalendarDays], ["patterns", "Patterns", ChartColumn], ["you", "You", User]] as const;
  const item = ([k, l, I]: (typeof tabs)[number]) => (
    <button key={k} type="button" aria-current={cur === k ? "page" : undefined} onClick={() => go(k)} className={cn("press relative flex flex-col items-center gap-[3px] py-1 text-[11px] font-semibold", cur === k ? "text-brand-text" : "text-ink-3")}>
      {cur === k && <motion.span layoutId="tab-pill" transition={tween(reduce)} className="absolute -top-1 h-1 w-6 rounded-full bg-brand" />}
      <I className="size-[22px]" strokeWidth={cur === k ? 2.5 : 2} aria-hidden />{l}
    </button>
  );
  return (
    <nav aria-label="Main" className="absolute inset-x-3 bottom-3 z-20 grid h-[64px] grid-cols-5 items-center rounded-[24px] bg-card/95 px-1 shadow-float ring-1 ring-black/[0.03] backdrop-blur">
      {tabs.slice(0, 2).map(item)}
      <div className="flex justify-center"><button type="button" aria-label="Log something" onClick={onLog} className="press -mt-1 inline-flex size-[52px] items-center justify-center rounded-full bg-brand text-on-brand shadow-lift"><Plus className="size-[26px]" strokeWidth={2.4} /></button></div>
      {tabs.slice(2).map(item)}
    </nav>
  );
}
function Sidebar({ onLog }: { onLog: () => void }) {
  const { s, go } = useApp();
  const cur = tabOf(s.route.name);
  const name = firstName(s.account);
  const items: [RouteName, string, typeof House][] = [["today", "Today", House], ["history", "History", CalendarDays], ["patterns", "Patterns", ChartColumn], ["reports", "Reports", FileText]];
  if (s.release === "future") items.push(["experiments", "Experiments", FlaskConical], ["learn", "Learn", BookOpen]);
  items.push(["you", "You", User]);
  return (
    <aside className="flex w-[232px] shrink-0 flex-col gap-1 border-r border-hair bg-card px-3 py-5">
      <div className="flex items-center gap-2 px-2 pb-4"><span className="inline-flex size-8 items-center justify-center rounded-[10px] bg-brand text-on-brand"><Wave size={20} /></span><span className="display text-[17px] font-bold">Bloat Buddy</span></div>
      <button type="button" onClick={onLog} className="press mb-3 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-semibold text-on-brand"><Plus className="size-5" />Log</button>
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {items.map(([k, l, I]) => (
          <button key={k} type="button" aria-current={cur === k ? "page" : undefined} onClick={() => go(k)} className={cn("press flex h-10 items-center gap-3 rounded-[12px] px-3 text-[14.5px] font-semibold", cur === k ? "bg-brand-soft text-brand-text" : "text-ink-2 hover:bg-inset")}><I className="size-[19px]" />{l}</button>
        ))}
      </nav>
      <button type="button" onClick={() => go("profile")} className="press mt-auto flex items-center gap-2.5 rounded-[14px] p-2 text-left hover:bg-inset">
        <span className="inline-flex size-9 items-center justify-center rounded-full bg-brand text-[15px] font-bold text-on-brand">{(name ?? "?").slice(0, 1)}</span>
        <span className="min-w-0"><span className="block truncate text-[14px] font-semibold">{name ?? "Your profile"}</span><span className="block truncate text-[12px] text-ink-2">{s.account.email}</span></span>
      </button>
    </aside>
  );
}
export type { ReactNode };
