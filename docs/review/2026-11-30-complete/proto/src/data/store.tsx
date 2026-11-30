// The prototype's made-up account, its diary and a pretend server. Nothing here talks to a network.
// Days come from the rejected prototype's synthetic diary (same data as every earlier comparison);
// questions, thresholds and wording come from the app's own files.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { pastDays, type Day } from "../../../../2026-11-30-prototype/src/data";
import { addDays } from "@/lib/time";

export const TODAY = "2026-11-30";
export const NOW = 14 * 60 + 35; // 2:35 pm, minutes after midnight

export type Scenario = "populated" | "new" | "insufficient";
export type Release = "beta" | "future";
export type BloatPreset = "nothing" | "none" | "ongoing" | "changed" | "ended" | "review";
export type SaveMode = "ok" | "fail" | "lost-saved" | "lost-unsaved";
export type AiMode = "ok" | "ambiguous" | "fail" | "timeout" | "unavailable" | "limit";
export type Sim = { save: SaveMode; ai: AiMode; camera: "allowed" | "denied"; email: "delivered" | "slow" };

export type Sample = { at: number; strength: number };
export type Episode = { id: string; start: number; end: number | null; samples: Sample[]; feel: string[]; worries: string[]; suspicion: Suspicion | null };
export type Suspicion = { kind: "meal" | "activity" | "not_sure"; ref?: string; label?: string };
export type Answer = "had" | "didnt_have" | "not_sure" | "unknown";
export type Ingredient = { name: string; group: string; answer: Answer; source: "ai_confirmed" | "user_added" | "guess" | "dont_know"; label?: "seen_in_photo" | "usually_in_recipe" };
export type Meal = {
  id: string; at: number; text: string; source: "typed" | "photo" | "manual" | "recent";
  portion?: string; pace?: string; origin?: string; groups: Ingredient[];
  check: "none" | "checked" | "manual" | "skipped" | "failed"; photo?: boolean; editedAt?: number;
};
export type HabitTap = { id: string; at: number; habit: string };
export type Bowel = { id: string; at: number; form?: string };
export type Exercise = { id: string; at: number; kind: string; minutes: string };
export type DayLog = { noBloatingAt: number | null; episodes: Episode[]; meals: Meal[]; taps: HabitTap[]; bowels: Bowel[]; exercises: Exercise[] };
export type Mail = { id: string; kind: "invite" | "verify" | "reset"; to: string; subject: string; at: string; route: { name: RouteName; params?: Record<string, string> } };

export type Account = {
  name: string | null; email: string; country: "US" | "CA" | "IN"; region: string; zone: string; units: "metric" | "us";
  goals: string[]; followed: string[]; loggingMode: "full" | "keep_an_eye"; keepPhotos: boolean; aiConsent: boolean; consentedOn: string;
};
export type Settings = { theme: "system" | "light" | "dark"; reduce: boolean; hideCharts: boolean };
export type AuthState = "signed_in" | "signed_out" | "invited" | "expired";

export type RouteName =
  | "start" | "help" | "how" | "privacy" | "terms" | "unavailable"
  | "signin" | "activate" | "verify" | "link-expired" | "forgot" | "forgot-sent" | "reset" | "reset-done" | "session-expired" | "signed-out"
  | "setup" | "today" | "profile" | "day" | "review" | "history" | "patterns" | "journey" | "weekly"
  | "reports" | "report-preview" | "experiments" | "experiment" | "learn" | "article" | "card"
  | "you" | "appearance" | "logging" | "privacy-settings" | "account" | "export" | "delete" | "health";
export type Route = { name: RouteName; params?: Record<string, string> };

export type SheetKind = "bloat" | "episode" | "meal" | "habit" | "bowel" | "exercise" | "still";
export type Sheet = { kind: SheetKind; id?: string; mode?: "typed" | "photo" | "manual"; date?: string } | null;

export type State = {
  scenario: Scenario; release: Release; preset: BloatPreset; sim: Sim;
  auth: AuthState; account: Account; settings: Settings;
  days: Day[]; today: DayLog; reviewed: Record<string, number>;
  setupStep: number; setupDone: boolean;
  mail: Mail[]; route: Route; stack: Route[]; sheet: Sheet; afterSignIn: Route | null;
  reports: { id: string; from: string; to: string; link: string | null; revoked: boolean }[];
  experiment: { key: string; startedOn: string; day: number; answers: Record<string, string>; paused: boolean; ended: null | "done" | "early" } | null;
  hiddenCards: string[]; cardFeedback: Record<string, string>;
};

const ACCOUNT: Account = {
  name: "Alex", email: "alex@example.com", country: "IN", region: "Karnataka", zone: "Asia/Kolkata", units: "metric",
  goals: ["Which foods affect me", "Whether timing or habits matter"], followed: ["ACT-01", "ACT-02", "ACT-08"],
  loggingMode: "full", keepPhotos: false, aiConsent: true, consentedOn: "2026-10-21",
};

const ing = (name: string, group: string, answer: Answer, label?: Ingredient["label"]): Ingredient => ({ name, group, answer, source: "ai_confirmed", label });

export function seedToday(s: Scenario, preset: BloatPreset): DayLog {
  if (s === "new") return { noBloatingAt: null, episodes: [], meals: [], taps: [], bowels: [], exercises: [] };
  const meals: Meal[] = [
    { id: "m1", at: 8 * 60 + 10, text: "Poha with peanuts", source: "typed", portion: "medium", groups: [ing("Onion", "TAG-03", "had", "usually_in_recipe")], check: "checked" },
    { id: "m2", at: 13 * 60 + 10, text: "Rajma chawal", source: "typed", portion: "large", pace: "quickly", groups: [ing("Kidney beans", "TAG-04", "had", "usually_in_recipe"), ing("Onion and garlic", "TAG-03", "had", "usually_in_recipe"), ing("Chilli", "TAG-08", "not_sure", "usually_in_recipe")], check: "checked" },
  ];
  const taps: HabitTap[] = [{ id: "t1", at: 13 * 60 + 12, habit: "ACT-01" }];
  const bowels: Bowel[] = [{ id: "b1", at: 7 * 60 + 40, form: "Smooth and soft, like a sausage" }];
  const ep = (samples: Sample[], end: number | null): Episode[] => [{ id: "e1", start: samples[0]!.at, end, samples, feel: ["pressure_fullness"], worries: [], suspicion: null }];
  const base = { meals, taps, bowels, exercises: [] as Exercise[] };
  switch (preset) {
    case "nothing": return { ...base, noBloatingAt: null, episodes: [] };
    case "none": return { ...base, noBloatingAt: 12 * 60 + 30, episodes: [] };
    case "ongoing": return { ...base, noBloatingAt: null, episodes: ep([{ at: 13 * 60 + 40, strength: 5 }], null) };
    case "changed": return { ...base, noBloatingAt: null, episodes: ep([{ at: 13 * 60 + 40, strength: 5 }, { at: 14 * 60 + 20, strength: 7 }], null) };
    case "ended": return { ...base, noBloatingAt: null, episodes: ep([{ at: 13 * 60 + 40, strength: 5 }, { at: 14 * 60 + 5, strength: 4 }], 14 * 60 + 20) };
    case "review": return { ...base, meals: meals.slice(0, 1), taps: [], noBloatingAt: null, episodes: [] };
  }
}

export function seedDays(s: Scenario, preset: BloatPreset): Day[] {
  const days = pastDays(s === "populated" ? "full" : s === "insufficient" ? "twoWeeks" : "new");
  if (preset === "review" && days.length) {
    const y = days[days.length - 1]!;
    days[days.length - 1] = { ...y, status: "unconfirmed", score: null, highest: 4 };
  }
  return days;
}

export function initialState(o: Partial<Pick<State, "scenario" | "release" | "preset" | "sim">> = {}): State {
  const scenario = o.scenario ?? "populated";
  const preset = o.preset ?? "changed";
  const fresh = scenario === "new";
  return {
    scenario, release: o.release ?? "beta", preset, sim: o.sim ?? { save: "ok", ai: "ok", camera: "allowed", email: "delivered" },
    auth: fresh ? "invited" : "signed_in", account: fresh ? { ...ACCOUNT, name: null, goals: [], followed: [] } : ACCOUNT,
    settings: { theme: "light", reduce: false, hideCharts: false },
    days: seedDays(scenario, preset), today: seedToday(scenario, preset), reviewed: {},
    setupStep: 0, setupDone: !fresh,
    mail: fresh ? [{ id: "mail-invite", kind: "invite", to: "alex@example.com", subject: "You're invited to the Bloat Buddy beta", at: "Today, 9:02 am", route: { name: "activate" } }] : [],
    route: fresh ? { name: "start" } : { name: "today" }, stack: [], sheet: null, afterSignIn: null,
    reports: scenario === "populated" ? [{ id: "r1", from: "2026-10-31", to: "2026-11-29", link: "bloat.app/share/7Hq2", revoked: false }] : [],
    experiment: null, hiddenCards: [], cardFeedback: {},
  };
}

// ---------- The pretend server: a save is "saved" only when it answers ----------
export const SERVER_MS = 900;
export type SaveState = "idle" | "pending" | "saved" | "failed" | "unknown" | "checking";

type Ctx = {
  s: State;
  set: (fn: (s: State) => State) => void;
  go: (name: RouteName, params?: Record<string, string>) => void;
  back: () => void;
  replace: (name: RouteName, params?: Record<string, string>) => void;
  open: (sheet: Sheet) => void;
  close: () => void;
  reset: (o?: Partial<Pick<State, "scenario" | "release" | "preset" | "sim">>) => void;
  mailTo: (m: Omit<Mail, "id" | "at">) => void;
};
const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error("no app");
  return c;
};

const SIGNED_IN: RouteName[] = ["setup", "today", "profile", "day", "review", "history", "patterns", "journey", "weekly", "reports", "report-preview", "experiments", "experiment", "learn", "article", "card", "you", "appearance", "logging", "privacy-settings", "account", "export", "delete", "health"];
export const needsSignIn = (n: RouteName) => SIGNED_IN.includes(n);

export function AppProvider({ initial, children }: { initial: State; children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const set = useCallback((fn: (s: State) => State) => setS(fn), []);
  const go = useCallback((name: RouteName, params?: Record<string, string>) => setS((x) => {
    if (needsSignIn(name) && x.auth !== "signed_in") return { ...x, afterSignIn: { name, params }, stack: [...x.stack, x.route], route: { name: x.auth === "expired" ? "session-expired" : "signin" } };
    return { ...x, stack: [...x.stack, x.route].slice(-30), route: { name, params }, sheet: null };
  }), []);
  const back = useCallback(() => setS((x) => (x.stack.length ? { ...x, route: x.stack[x.stack.length - 1]!, stack: x.stack.slice(0, -1) } : x)), []);
  const replace = useCallback((name: RouteName, params?: Record<string, string>) => setS((x) => ({ ...x, route: { name, params } })), []);
  const open = useCallback((sheet: Sheet) => setS((x) => ({ ...x, sheet })), []);
  const close = useCallback(() => setS((x) => ({ ...x, sheet: null })), []);
  const reset = useCallback((o?: Partial<Pick<State, "scenario" | "release" | "preset" | "sim">>) => setS((x) => {
    const n = initialState({ scenario: o?.scenario ?? x.scenario, release: o?.release ?? x.release, preset: o?.preset ?? x.preset, sim: o?.sim ?? x.sim });
    return { ...n, settings: x.settings, route: o?.scenario && o.scenario !== x.scenario ? n.route : x.auth === "signed_in" && n.auth === "signed_in" ? x.route : n.route };
  }), []);
  const mailTo = useCallback((m: Omit<Mail, "id" | "at">) => setS((x) => ({ ...x, mail: [{ ...m, id: `mail-${x.mail.length + 1}-${Date.now()}`, at: "Just now" }, ...x.mail] })), []);
  const value = useMemo(() => ({ s, set, go, back, replace, open, close, reset, mailTo }), [s, set, go, back, replace, open, close, reset, mailTo]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

/**
 * One save with the server's honest outcomes. The first attempt follows the review setting (works, fails,
 * connection lost after or before saving); a retry always reaches the server. While a save is pending, more
 * taps are ignored, so a double tap cannot save twice.
 */
export function useSave() {
  const { s } = useApp();
  const [state, setState] = useState<SaveState>("idle");
  const attempts = useRef(0);
  const pending = useRef<null | (() => void)>(null);
  const busy = useRef(false);
  const save = useCallback((apply: () => void, onSaved?: () => void) => {
    if (busy.current) return;
    busy.current = true;
    const mode = attempts.current === 0 ? s.sim.save : "ok";
    attempts.current += 1;
    setState("pending");
    window.setTimeout(() => {
      busy.current = false;
      if (mode === "ok") { apply(); setState("saved"); onSaved?.(); return; }
      if (mode === "fail") { setState("failed"); return; }
      if (mode === "lost-saved") { apply(); pending.current = () => { setState("saved"); onSaved?.(); }; setState("unknown"); return; }
      pending.current = () => setState("failed");
      setState("unknown");
    }, SERVER_MS);
  }, [s.sim.save]);
  const check = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setState("checking");
    window.setTimeout(() => { busy.current = false; const p = pending.current; pending.current = null; if (p) p(); else setState("failed"); }, 700);
  }, []);
  const reset = useCallback(() => { attempts.current = 0; pending.current = null; busy.current = false; setState("idle"); }, []);
  return { state, save, check, reset, busy: state === "pending" || state === "checking" };
}

// ---------- Small helpers ----------
export const clock = (m: number) => {
  const h = Math.floor(m / 60) % 24, mm = m % 60;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(mm).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};
export const duration = (a: number, b: number) => {
  const m = Math.max(0, b - a);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ""}`.trim();
};
export const highestOf = (log: DayLog) => log.episodes.reduce<number | null>((h, e) => e.samples.reduce<number | null>((x, p) => (x === null || p.strength > x ? p.strength : x), h), null);
export const openEpisode = (log: DayLog) => log.episodes.find((e) => e.end === null) ?? null;
export const yesterday = addDays(TODAY, -1);
export const uid = () => Math.random().toString(36).slice(2, 9);
export const firstName = (a: Account) => a.name?.trim() || null;
export const daypart = (m: number) => (m < 12 * 60 ? "morning" : m < 17 * 60 ? "afternoon" : "evening");
