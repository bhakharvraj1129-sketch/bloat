// The review page around the prototype: scenario and simulation controls (clearly labelled), a jump list of every
// screen and sheet, the simulated mailbox, and the app at phone or computer size without a decorative frame.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AppProvider, initialState, useApp, type AiMode, type BloatPreset, type Release, type RouteName, type SaveMode, type Scenario, type Sheet as SheetT, type State } from "../data/store";
import { toast } from "sonner";
import { ProtoApp } from "../shell";

type Opt<T extends string> = { value: T; label: string };
function Choice<T extends string>({ label, value, onChange, options, id, sim }: { label: string; value: T; onChange: (v: T) => void; options: Opt<T>[]; id: string; sim?: boolean }) {
  return (
    <fieldset className="choice">
      <legend>{label}{sim && <span className="simtag">Simulated</span>}</legend>
      <div>{options.map((o) => <label key={o.value} className={value === o.value ? "on" : undefined}><input type="radio" name={id} checked={value === o.value} onChange={() => onChange(o.value)} />{o.label}</label>)}</div>
    </fieldset>
  );
}

export const COVERAGE: { group: string; items: { label: string; route?: RouteName; params?: Record<string, string>; sheet?: SheetT; auth?: State["auth"]; release?: Release; scenario?: Scenario; preset?: BloatPreset }[] }[] = [
  { group: "Public", items: [{ label: "Start page", route: "start", auth: "signed_out" }, { label: "When to get medical help", route: "help" }, { label: "How it works", route: "how" }, { label: "Privacy", route: "privacy" }, { label: "Terms", route: "terms" }, { label: "Not available", route: "unavailable", auth: "signed_out" }] },
  { group: "Sign-in and account access", items: [
    { label: "Invitation: set password", route: "activate", auth: "invited" }, { label: "Invitation expired", route: "link-expired", params: { kind: "invite" }, auth: "invited" },
    { label: "Sign in", route: "signin", auth: "signed_out" }, { label: "Check your email", route: "verify", auth: "signed_in" }, { label: "Link expired", route: "link-expired", params: { kind: "verify" } },
    { label: "Forgot password", route: "forgot", auth: "signed_out" }, { label: "Reset link sent", route: "forgot-sent", auth: "signed_out" }, { label: "Choose new password", route: "reset", auth: "signed_out" }, { label: "Password changed", route: "reset-done", auth: "signed_in" },
    { label: "Session expired", route: "session-expired", auth: "expired" }, { label: "Signed out", route: "signed-out", auth: "signed_out" }] },
  { group: "Setup", items: [{ label: "Setup (resumable)", route: "setup", auth: "signed_in" }] },
  { group: "Today", items: [
    { label: "Nothing logged", route: "today", preset: "nothing" }, { label: "No bloating so far", route: "today", preset: "none" }, { label: "Ongoing", route: "today", preset: "ongoing" },
    { label: "Strength changed", route: "today", preset: "changed" }, { label: "Ended", route: "today", preset: "ended" }, { label: "Review due", route: "today", preset: "review" }, { label: "Profile", route: "profile" }] },
  { group: "Logging sheets", items: [
    { label: "Log bloating", sheet: { kind: "bloat" } }, { label: "Change strength / end", sheet: { kind: "episode", id: "e1" }, preset: "changed" }, { label: "Is it still happening?", sheet: { kind: "still" } },
    { label: "Add meal: by hand", sheet: { kind: "meal", mode: "manual" } }, { label: "Add meal: typed + AI", sheet: { kind: "meal", mode: "typed" }, release: "future" }, { label: "Add meal: photo + AI", sheet: { kind: "meal", mode: "photo" }, release: "future" },
    { label: "Edit a saved meal", sheet: { kind: "meal", id: "m2" } }, { label: "Habit", sheet: { kind: "habit" } }, { label: "Bowel movement", sheet: { kind: "bowel" } }, { label: "Exercise", sheet: { kind: "exercise" } }] },
  { group: "Review and history", items: [{ label: "Review yesterday", route: "review", params: { date: "2026-11-29" }, preset: "review" }, { label: "History", route: "history" }, { label: "Day detail", route: "day", params: { date: "2026-11-26" } }] },
  { group: "Patterns", items: [{ label: "Possible triggers", route: "patterns" }, { label: "Not enough data", route: "patterns", scenario: "insufficient" }, { label: "Your journey", route: "journey" }, { label: "Weekly report", route: "weekly" }] },
  { group: "Reports and data", items: [{ label: "Doctor report", route: "reports" }, { label: "Report preview", route: "report-preview", params: { days: "30", sections: "symptoms,meals,habits" } }, { label: "Export", route: "export" }] },
  { group: "Future release", items: [{ label: "Experiments", route: "experiments", release: "future" }, { label: "Experiment: Eat more slowly", route: "experiment", params: { key: "eat_more_slowly" }, release: "future" }, { label: "Swap safety check", route: "experiment", params: { key: "swap_onion_and_garlic", safety: "1" }, release: "future" }, { label: "Learn", route: "learn", release: "future" }, { label: "Article", route: "article", params: { id: "gas-foods" }, release: "future" }, { label: "Daily card", route: "card", release: "future" }] },
  { group: "You", items: [{ label: "You", route: "you" }, { label: "Appearance", route: "appearance" }, { label: "Logging", route: "logging" }, { label: "Privacy and consents", route: "privacy-settings" }, { label: "Account", route: "account" }, { label: "Health background", route: "health" }, { label: "Delete account", route: "delete" }] },
];

function Controls({ device, setDevice }: { device: "mobile" | "desktop"; setDevice: (d: "mobile" | "desktop") => void }) {
  const { s, set, reset } = useApp();
  const sim = (k: keyof State["sim"], v: string) => set((x) => ({ ...x, sim: { ...x.sim, [k]: v } }));
  return (
    <div className="toolbar" role="group" aria-label="Review controls">
      <Choice id="sc" label="Made-up account" value={s.scenario} onChange={(v) => reset({ scenario: v })} options={[{ value: "populated", label: "Alex, 40 days" }, { value: "insufficient", label: "Two weeks in" }, { value: "new", label: "New invitation" }]} />
      <Choice id="rl" label="Release" value={s.release} onChange={(v) => reset({ release: v })} options={[{ value: "beta", label: "Current beta" }, { value: "future", label: "Future release" }]} />
      <Choice id="ps" label="Today's bloating" value={s.preset} onChange={(v) => reset({ preset: v })} options={[{ value: "nothing", label: "Nothing logged" }, { value: "none", label: "No bloating" }, { value: "ongoing", label: "Ongoing" }, { value: "changed", label: "Changed" }, { value: "ended", label: "Ended" }, { value: "review", label: "Review due" }]} />
      <Choice id="sv" sim label="First save" value={s.sim.save} onChange={(v) => sim("save", v)} options={[{ value: "ok", label: "Works" }, { value: "fail", label: "Fails" }, { value: "lost-saved", label: "Lost, was saved" }, { value: "lost-unsaved", label: "Lost, not saved" }] as Opt<SaveMode>[]} />
      <Choice id="ai" sim label="AI check" value={s.sim.ai} onChange={(v) => sim("ai", v)} options={[{ value: "ok", label: "Suggests" }, { value: "ambiguous", label: "Two dishes" }, { value: "fail", label: "Fails" }, { value: "timeout", label: "Times out" }, { value: "unavailable", label: "Paused" }, { value: "limit", label: "Spending limit" }] as Opt<AiMode>[]} />
      <Choice id="cam" sim label="Camera" value={s.sim.camera} onChange={(v) => sim("camera", v)} options={[{ value: "allowed", label: "Allowed" }, { value: "denied", label: "Denied" }]} />
      <Choice id="th" label="Theme" value={s.settings.theme} onChange={(v) => set((x) => ({ ...x, settings: { ...x.settings, theme: v } }))} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "Device" }]} />
      <Choice id="dv" label="Size" value={device} onChange={setDevice} options={[{ value: "mobile", label: "Phone" }, { value: "desktop", label: "Computer" }]} />
      <fieldset className="choice"><legend>Settings in You</legend><div>
        <label className={s.settings.reduce ? "on" : undefined}><input type="checkbox" checked={s.settings.reduce} onChange={(e) => set((x) => ({ ...x, settings: { ...x.settings, reduce: e.target.checked } }))} />Reduce motion</label>
        <label className={s.settings.hideCharts ? "on" : undefined}><input type="checkbox" checked={s.settings.hideCharts} onChange={(e) => set((x) => ({ ...x, settings: { ...x.settings, hideCharts: e.target.checked } }))} />Hide charts</label>
      </div></fieldset>
      <button type="button" className="reset" onClick={() => reset()}>Start again</button>
    </div>
  );
}

function Jump() {
  const { s, set, reset } = useApp();
  const jump = (it: (typeof COVERAGE)[number]["items"][number]) => {
    const needsReset = (it.release && it.release !== s.release) || (it.scenario && it.scenario !== s.scenario) || (it.preset && it.preset !== s.preset) || (!it.scenario && s.scenario === "new" && it.route && !["start", "help", "how", "privacy", "terms", "unavailable", "activate", "link-expired", "signin", "forgot", "forgot-sent", "reset", "reset-done", "signed-out", "setup", "verify", "session-expired"].includes(it.route));
    if (needsReset) reset({ release: it.release ?? s.release, scenario: it.scenario ?? (s.scenario === "new" ? "populated" : s.scenario), preset: it.preset ?? s.preset });
    window.setTimeout(() => set((x) => {
      const auth = it.auth ?? (it.route && ["help", "how", "privacy", "terms", "link-expired"].includes(it.route) ? x.auth : "signed_in");
      return { ...x, auth, setupStep: it.route === "setup" ? x.setupStep : x.setupStep, setupDone: it.route === "setup" ? false : x.setupDone || auth === "signed_in",
        afterSignIn: it.route === "session-expired" ? { name: "history" } : x.afterSignIn,
        route: it.route ? { name: it.route, params: it.params } : x.route.name === "today" || !["today", "day", "history"].includes(x.route.name) ? { name: "today" } : x.route,
        stack: [], sheet: it.sheet ?? null };
    }), needsReset ? 30 : 0);
  };
  const cur = s.route.name;
  return (
    <nav className="jump" aria-label="Every screen and sheet">
      {COVERAGE.map((g) => (
        <div key={g.group}><h3>{g.group}</h3><ul>{g.items.map((it) => <li key={it.label}><button type="button" onClick={() => jump(it)} aria-current={(it.route === cur && !it.sheet) || (it.sheet && s.sheet?.kind === it.sheet.kind) ? "true" : undefined}>{it.label}{it.release === "future" && <span className="fut">future</span>}</button></li>)}</ul></div>
      ))}
    </nav>
  );
}
function Mailbox() {
  const { s, set } = useApp();
  return (
    <section className="mailbox" aria-label="Simulated mailbox">
      <h3>Mailbox <span className="simtag">Simulated: nothing is sent</span></h3>
      {s.mail.length === 0 ? <p className="muted">Invitation, verification and reset emails appear here.</p> : (
        <ul>{s.mail.slice(0, 5).map((m) => (
          <li key={m.id}><p><b>{m.subject}</b></p><p className="muted">To {m.to} · {m.at}</p>
            <button type="button" onClick={() => set((x) => ({ ...x, auth: m.kind === "invite" ? "invited" : m.kind === "reset" ? "signed_out" : x.auth, route: m.route, stack: [], sheet: null }))}>Open the link</button></li>
        ))}</ul>
      )}
    </section>
  );
}

function Stage({ device }: { device: "mobile" | "desktop" }) {
  const box = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(390);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  useLayoutEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setAvail(el.clientWidth)); ro.observe(el); setAvail(el.clientWidth); return () => ro.disconnect(); }, []);
  useEffect(() => { const m = window.matchMedia("(prefers-color-scheme: dark)"); const f = () => setSystemDark(m.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  const W = device === "mobile" ? 390 : 1280, H = device === "mobile" ? 844 : 800;
  const scale = Math.min(1, avail / W);
  return (
    <div ref={box} className="fit">
      <div className="screen-box" style={{ width: W * scale, height: H * scale }}>
        <div className="screen" style={{ width: W, height: H, transform: `scale(${scale})` }}><ProtoApp device={device} systemDark={systemDark} /></div>
      </div>
    </div>
  );
}

function Hooks() {
  const app = useApp();
  useEffect(() => { (window as unknown as { __proto: unknown }).__proto = { app: () => app, state: () => app.s, dismiss: () => toast.dismiss() }; });
  return null;
}

export function Review() {
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  useEffect(() => { (window as unknown as { __device: unknown }).__device = setDevice; }, []);
  return (
    <AppProvider initial={initialState()}>
      <Hooks />
      <Controls device={device} setDevice={setDevice} />
      <div className={device === "mobile" ? "stage" : "stage wide"}>
        <section className="live" aria-label="The prototype (interactive)"><Stage device={device} /></section>
        <aside className="side"><Jump /><Mailbox /></aside>
      </div>
    </AppProvider>
  );
}
