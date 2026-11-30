// Public pages, sign-in with email and password (Supabase Auth in the real app), invitation activation, email
// verification, password recovery, expired sessions, and the resumable setup. Emails are simulated: they appear
// in the review page's mailbox and are never sent. Nothing reveals whether an address has an account.
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "cn";
import { ArrowLeft, Check, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { activities, options, question } from "@/lib/registry";
import { HOW_BLOAT_WORKS, INTENDED_USE, NHS_SOURCE_LABEL, TAGLINE, helpPage } from "@/lib/wording";
import { NOW, clock, useApp, useSave } from "../data/store";
import { Btn, Card, Choice, IconBtn, LinkBtn, Multi, Notice, PasswordField, SimTag, TextField, tween, useUi, Wave, FieldMessage } from "../kit/kit";

function Brand() {
  return <div className="flex items-center gap-2"><span className="inline-flex size-9 items-center justify-center rounded-[11px] bg-brand text-on-brand"><Wave size={22} /></span><span className="display text-[19px] font-bold">Bloat Buddy</span></div>;
}
/** The shared frame for sign-in screens: Brand, a card with the form, and a quiet footer. Desktop adds a side panel. */
function AuthFrame({ title, sub, children, back, foot }: { title: string; sub?: ReactNode; children: ReactNode; back?: () => void; foot?: ReactNode }) {
  const { desktop, reduce } = useUi();
  const form = (
    <motion.div initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={tween(reduce)} className="flex w-full max-w-[400px] flex-col gap-5">
      <div className="flex items-center justify-between">{back ? <IconBtn label="Back" onClick={back}><ArrowLeft className="size-5" /></IconBtn> : <Brand />}{back && <Brand />}</div>
      <div className="flex flex-col gap-1.5"><h1 className="display text-[28px] font-bold leading-[34px]">{title}</h1>{sub && <div className="text-[15px] leading-[22px] text-ink-2">{sub}</div>}</div>
      <Card className="flex flex-col gap-4 p-5">{children}</Card>
      {foot && <div className="text-center text-[13.5px] text-ink-2">{foot}</div>}
    </motion.div>
  );
  if (!desktop) return <div className="flex min-h-full flex-col items-center px-5 pb-10 pt-6">{form}</div>;
  return (
    <div className="grid min-h-full grid-cols-2">
      <div className="flex items-center justify-center px-10">{form}</div>
      <div className="m-4 flex flex-col justify-end gap-4 rounded-[28px] p-10" style={{ background: "linear-gradient(160deg, var(--sky-day), var(--brand-soft) 60%, var(--card))" }}>
        <p className="display max-w-[22ch] text-[30px] font-bold leading-9">{TAGLINE}</p>
        <p className="max-w-[44ch] text-[15px] text-ink-2">A diary, not a doctor. Your records stay yours: only you can read them, and you choose what goes into a report.</p>
      </div>
    </div>
  );
}

// ---------- Public pages ----------
export function StartPage() {
  const { go } = useApp();
  const { desktop } = useUi();
  return (
    <div className="flex flex-col pb-12">
      <header className="flex items-center justify-between px-5 py-4"><Brand /><Btn kind="outline" size="sm" onClick={() => go("signin")}>Sign in</Btn></header>
      <section className={cn("flex flex-col gap-5 px-5 pt-6", desktop && "mx-auto max-w-[980px] flex-row items-center gap-12 pt-14")}>
        <div className="flex flex-1 flex-col gap-4">
          <span className="w-fit rounded-full bg-brand-soft px-3 py-1 text-[13px] font-semibold text-brand-text">Invitation-only beta</span>
          <h1 className="display text-[34px] font-bold leading-[40px]">{TAGLINE}</h1>
          <p className="text-[16px] leading-6 text-ink-2">Log bloating as it happens, add meals and habits, and answer a few questions each morning. Patterns appear from your own records.</p>
          <div className="flex flex-wrap gap-2"><Btn size="lg" onClick={() => go("signin")}>Sign in</Btn><Btn kind="outline" size="lg" onClick={() => go("how")}>How it works</Btn></div>
          <p className="text-[13.5px] text-ink-2">Invited? Open the link in your invitation email to set your password.</p>
        </div>
        <Card className="flex flex-1 flex-col gap-3 p-5" aria-label="What a day looks like (sample)">
          <p className="text-[13px] font-semibold text-ink-2">A sample day</p>
          <div className="flex items-end gap-1.5" aria-hidden>{[0, 0, 2, 5, 7, 4, 0, 0, 3, 0].map((v, i) => <span key={i} className="flex-1 rounded-[4px]" style={{ height: 10 + v * 7, background: v ? `var(--s${v <= 3 ? 1 : v <= 6 ? 2 : 3})` : "var(--inset)" }} />)}</div>
          <div className="grid grid-cols-3 gap-2 text-center text-[13px]">{["Log it", "Review it", "See patterns"].map((t, i) => <div key={t} className="rounded-[14px] bg-inset px-2 py-3"><span className="display block text-[20px] font-bold text-brand-text">{i + 1}</span>{t}</div>)}</div>
        </Card>
      </section>
      <section className={cn("grid gap-3 px-5 pt-8", desktop && "mx-auto max-w-[980px] grid-cols-3")}>
        {[["Private by design", "Only you can read your records. Reports include only what you choose."], ["Fixed rules", "Comparisons need set day counts and never say what caused anything."], ["Medical help", "When to get help is adapted from the NHS, with its source."]].map(([t, d]) => <Card key={t} className="p-4"><p className="font-semibold">{t}</p><p className="text-[14px] text-ink-2">{d}</p></Card>)}
      </section>
      <footer className="flex flex-wrap gap-x-4 gap-y-2 px-5 pt-8 text-[13.5px] text-ink-2">
        {([["help", "When to get medical help"], ["how", "How it works"], ["privacy", "Privacy"], ["terms", "Terms"]] as const).map(([r, l]) => <button key={r} type="button" onClick={() => go(r)} className="underline-offset-2 hover:underline">{l}</button>)}
      </footer>
    </div>
  );
}
export function HelpPage() {
  const { s, back } = useApp();
  const h = helpPage(s.account.country);
  return (
    <div className="flex flex-col gap-3 px-4 pb-16 pt-4">
      <IconBtn label="Back" onClick={back}><ArrowLeft className="size-5" /></IconBtn>
      <h1 className="display text-[28px] font-bold">{h.title}</h1>
      <p className="text-[15px] text-ink-2">{h.intro}</p>
      {h.sections.map((sec) => (
        <Card key={sec.level} className={cn("flex flex-col gap-2 p-4", sec.level === "emergency" && "ring-2 ring-alert")}>
          <h2 className={cn("text-[16px] font-semibold", sec.level === "emergency" && "text-alert")}>{sec.heading}</h2>
          <ul className="list-disc pl-5 text-[15px] leading-6">{sec.items.map((i) => <li key={i}>{i}</li>)}</ul>
        </Card>
      ))}
      <p className="text-[13px] text-ink-2">{h.source}</p>
      <p className="text-[12.5px] font-semibold text-ink-3">{NHS_SOURCE_LABEL}</p>
    </div>
  );
}
export function HowPage() {
  const { back } = useApp();
  return (
    <div className="flex flex-col gap-4 px-4 pb-16 pt-4">
      <IconBtn label="Back" onClick={back}><ArrowLeft className="size-5" /></IconBtn>
      <h1 className="display text-[28px] font-bold">How Bloat Buddy works</h1>
      <ol className="flex flex-col gap-2">{HOW_BLOAT_WORKS.map((t, i) => <li key={t}><Card className="flex gap-3 p-4"><span className="display text-[22px] font-bold text-brand-text">{i + 1}</span><p className="text-[15px] leading-6">{t}</p></Card></li>)}</ol>
      <p className="text-[13.5px] text-ink-2">{INTENDED_USE}</p>
    </div>
  );
}
export function StubPage({ title }: { title: string }) {
  const { back } = useApp();
  return (
    <div className="flex flex-col gap-4 px-4 pb-16 pt-4">
      <IconBtn label="Back" onClick={back}><ArrowLeft className="size-5" /></IconBtn>
      <h1 className="display text-[28px] font-bold">{title}</h1>
      <Notice kind="sim" title="Placeholder in the prototype">The real page keeps the app&apos;s current preview text until you choose the legal text (D12).</Notice>
    </div>
  );
}
export function UnavailablePage() {
  const { go } = useApp();
  return (
    <AuthFrame title="Not available in your country yet" sub="This beta is open in the United States, Canada and India.">
      <p className="text-[15px]">Nothing about you has been saved.</p><Btn kind="outline" onClick={() => go("start")}>Back to the start page</Btn>
    </AuthFrame>
  );
}

// ---------- Sign in ----------
export function SignIn({ expired }: { expired?: boolean }) {
  const { s, set, go } = useApp();
  const sv = useSave();
  const [email, setEmail] = useState(s.account.email);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [fails, setFails] = useState(0);
  const submit = () => {
    if (!email.includes("@")) { setErr("Enter the email address your invitation went to."); return; }
    if (!pw) { setErr("Enter your password."); return; }
    setErr(null);
    sv.save(() => undefined, () => {
      if (pw === "wrong-password" || pw.length < 10) {
        const n = fails + 1; setFails(n); setPw(""); sv.reset();
        setErr(n >= 3 ? "Too many tries. Wait a minute, or reset your password." : "That email and password don't match. Check them and try again.");
        return;
      }
      set((x) => ({ ...x, auth: "signed_in", route: x.afterSignIn ?? (x.setupDone ? { name: "today" } : { name: "setup" }), afterSignIn: null, stack: [] }));
    });
  };
  const dest = s.afterSignIn?.name;
  return (
    <AuthFrame title={expired ? "Sign in again" : "Welcome back"} sub={expired ? <>You were signed out to keep your diary safe.{dest ? <> After signing in you&apos;ll go straight back to <b className="font-semibold text-ink">{dest === "history" ? "History" : dest === "patterns" ? "Patterns" : dest}</b>.</> : null}</> : "Sign in with the email your invitation went to."}
      foot={<>Bloat Buddy is invite-only for now. New accounts can&apos;t be created here.</>}>
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
        <TextField label="Email" id="email" type="email" autoComplete="username" inputMode="email" value={email} onChange={setEmail} />
        <PasswordField id="password" value={pw} onChange={setPw} autoComplete="current-password" message={err}
          action={<button type="button" onClick={() => go("forgot")} className="text-[13.5px] font-semibold text-brand-text hover:underline">Forgot password?</button>} />
        <Btn size="lg" type="submit" disabled={sv.busy} busy={sv.state === "pending"}>{sv.state === "pending" ? "Signing in…" : "Sign in"}</Btn>
        <p className="flex items-center gap-1.5 text-[12.5px] text-ink-2"><SimTag /> Any password of 10 or more characters works; &ldquo;wrong-password&rdquo; shows the error.</p>
      </form>
    </AuthFrame>
  );
}

// ---------- Invitation activation (Supabase invite link → set password) ----------
export function Activate() {
  const { s, set, go } = useApp();
  const sv = useSave();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [adult, setAdult] = useState(false);
  const [tried, setTried] = useState(false);
  const short = pw.length > 0 && pw.length < 10;
  const mismatch = pw2.length > 0 && pw !== pw2;
  const ok = pw.length >= 10 && pw === pw2 && adult;
  const submit = () => { setTried(true); if (ok) sv.save(() => set((x) => ({ ...x, auth: "signed_in", route: { name: "setup" }, stack: [] }))); };
  return (
    <AuthFrame title="Set up your account" sub="Your invitation is for this address. Choose a password to finish.">
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
        <TextField label="Email" id="email" value={s.account.email} onChange={() => undefined} readOnly autoComplete="username" />
        <PasswordField label="New password" id="new-password" value={pw} onChange={setPw} autoComplete="new-password" hint="At least 10 characters. A password manager can suggest one." message={short && tried ? "Use at least 10 characters." : null} />
        <PasswordField label="Type it again" id="confirm-password" value={pw2} onChange={setPw2} autoComplete="new-password" message={mismatch && tried ? "The two passwords are different." : null} />
        <label className="flex items-center gap-3 text-[15px]"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} className="size-5 accent-[var(--brand)]" />I am 18 or older</label>
        {tried && !adult && <FieldMessage>Bloat Buddy is for adults. Tick the box to confirm you are 18 or older.</FieldMessage>}
        <Btn size="lg" type="submit" disabled={sv.busy} busy={sv.state === "pending"}>{sv.state === "pending" ? "Saving…" : "Create password and continue"}</Btn>
        {sv.state === "failed" && <Notice kind="alert" title="Nothing was saved. Try again." />}
      </form>
      <LinkBtn onClick={() => go("link-expired", { kind: "invite" })}>See the expired invitation screen</LinkBtn>
    </AuthFrame>
  );
}

// ---------- Email verification: check your email, resend, delivery help ----------
export function Verify() {
  const { s, mailTo, go } = useApp();
  const [sent, setSent] = useState(1);
  const [cool, setCool] = useState(false);
  const resend = () => { if (cool) return; mailTo({ kind: "verify", to: s.account.email, subject: "Confirm your email for Bloat Buddy", route: { name: "today" } }); setSent((n) => n + 1); setCool(true); window.setTimeout(() => setCool(false), 4000); };
  return (
    <AuthFrame title="Check your email" sub={<>We sent a link to <b className="font-semibold text-ink">{s.account.email}</b>. Open it on this device to confirm your address.</>}>
      <div className="flex items-center gap-3 rounded-[16px] bg-brand-soft p-3"><Mail className="size-6 text-brand-text" /><p className="text-[14.5px]">{sent === 1 ? `Sent at ${clock(NOW)}.` : `Sent again (${sent} in total). Use the newest link.`}</p></div>
      <Btn kind="outline" onClick={resend} disabled={cool}>{cool ? "Sent. You can send another in a minute" : "Send the email again"}</Btn>
      <details className="rounded-[14px] bg-inset px-3.5 py-2.5 text-[14px]"><summary className="cursor-pointer font-semibold">Not arriving?</summary>
        <ul className="mt-2 list-disc pl-5 leading-6 text-ink-2"><li>It can take a few minutes.</li><li>Check spam or promotions.</li><li>Look for the Bloat Buddy sender (address set when email is configured).</li><li>Wrong address? Ask the person who invited you.</li></ul>
      </details>
      <p className="flex items-center gap-1.5 text-[12.5px] text-ink-2"><SimTag>Simulated email</SimTag> Links appear in the review page&apos;s mailbox. Nothing is sent.</p>
      <LinkBtn onClick={() => go("link-expired", { kind: "verify" })}>See the expired link screen</LinkBtn>
    </AuthFrame>
  );
}
export function LinkExpired({ kind }: { kind: string }) {
  const { go } = useApp();
  return (
    <AuthFrame title={kind === "invite" ? "This invitation has expired" : "This link has expired or was already used"} sub={kind === "invite" ? "Invitation links work for a limited time. Ask the person who invited you to send a new one." : "Links work once and for a limited time."}>
      {kind === "reset" ? <Btn onClick={() => go("forgot")}>Send a new reset link</Btn> : kind === "verify" ? <Btn onClick={() => go("verify")}>Send a new link</Btn> : <Btn kind="outline" onClick={() => go("start")}>Back to the start page</Btn>}
      <Btn kind="ghost" onClick={() => go("signin")}>Sign in instead</Btn>
    </AuthFrame>
  );
}

// ---------- Password recovery ----------
export function Forgot() {
  const { s, mailTo, go, back } = useApp();
  const sv = useSave();
  const [email, setEmail] = useState(s.account.email);
  const [err, setErr] = useState<string | null>(null);
  const submit = () => {
    if (!email.includes("@")) { setErr("Enter a valid email address."); return; }
    setErr(null);
    sv.save(() => mailTo({ kind: "reset", to: email, subject: "Reset your Bloat Buddy password", route: { name: "reset" } }), () => go("forgot-sent", { email }));
  };
  return (
    <AuthFrame title="Reset your password" sub="Enter your email. If it belongs to an account, we'll send a link to choose a new password." back={back}>
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
        <TextField label="Email" id="email" type="email" autoComplete="username" inputMode="email" value={email} onChange={setEmail} message={err} />
        <Btn size="lg" type="submit" disabled={sv.busy} busy={sv.state === "pending"}>{sv.state === "pending" ? "Sending…" : "Send reset link"}</Btn>
        {sv.state === "failed" && <Notice kind="alert" title="That didn't go through. Try again." />}
        {sv.state === "unknown" && <Notice kind="alert" title="Connection lost. If you don't get an email, send it again." action={<Btn kind="outline" size="sm" onClick={sv.check}>Check</Btn>} />}
      </form>
    </AuthFrame>
  );
}
export function ForgotSent({ email }: { email: string }) {
  const { go } = useApp();
  return (
    <AuthFrame title="Check your email" sub={<>If an account uses <b className="font-semibold text-ink">{email}</b>, a reset link is on its way. It works once, for a limited time.</>}>
      <Btn kind="outline" onClick={() => go("forgot")}>Send it again</Btn>
      <Btn kind="ghost" onClick={() => go("signin")}>Back to sign in</Btn>
      <p className="flex items-center gap-1.5 text-[12.5px] text-ink-2"><SimTag>Simulated email</SimTag> Open the link from the review page&apos;s mailbox.</p>
    </AuthFrame>
  );
}
export function Reset() {
  const { set, go } = useApp();
  const sv = useSave();
  const [pw, setPw] = useState("");
  const [tried, setTried] = useState(false);
  const submit = () => { setTried(true); if (pw.length >= 10) sv.save(() => set((x) => ({ ...x, auth: "signed_in" })), () => go("reset-done")); };
  return (
    <AuthFrame title="Choose a new password">
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
        <input type="email" autoComplete="username" value="alex@example.com" readOnly hidden />
        <PasswordField label="New password" id="new-password" value={pw} onChange={setPw} autoComplete="new-password" hint="At least 10 characters." message={tried && pw.length < 10 ? "Use at least 10 characters." : null} />
        <Btn size="lg" type="submit" disabled={sv.busy} busy={sv.state === "pending"}>{sv.state === "pending" ? "Saving…" : "Save new password"}</Btn>
        {sv.state === "failed" && <Notice kind="alert" title="Nothing was saved. Try again." />}
        {sv.state === "unknown" && <Notice kind="alert" title="Connection lost. We can't tell yet whether it changed." action={<Btn kind="outline" size="sm" onClick={sv.check}>Check save status</Btn>} />}
      </form>
      <LinkBtn onClick={() => go("link-expired", { kind: "reset" })}>See the expired reset link screen</LinkBtn>
    </AuthFrame>
  );
}
export function ResetDone() {
  const { s, go } = useApp();
  return (
    <AuthFrame title="Password changed" sub="You're signed in on this device. Other devices will ask you to sign in again.">
      <div className="flex justify-center py-2"><span className="inline-flex size-16 items-center justify-center rounded-full bg-brand-soft"><ShieldCheck className="size-8 text-brand-text" /></span></div>
      <Btn size="lg" onClick={() => go(s.setupDone ? "today" : "setup")}>Continue</Btn>
    </AuthFrame>
  );
}
export function SignedOut() {
  const { go } = useApp();
  return (
    <AuthFrame title="You're signed out" sub="Your diary stays saved in your account. Nothing was kept on this device.">
      <div className="flex justify-center py-2"><span className="inline-flex size-16 items-center justify-center rounded-full bg-inset"><LockKeyhole className="size-8 text-ink-2" /></span></div>
      <Btn size="lg" onClick={() => go("signin")}>Sign in</Btn>
    </AuthFrame>
  );
}

// ---------- Setup (plan screens 07 to 14), resumable, with a preferred name ----------
const STEPS = ["Your name", "Agreements", "Where you live", "About your bloating", "What you want to find out", "Other symptoms", "Your food", "Habits to follow", "How it works"];
export function Setup() {
  const { s, set, go } = useApp();
  const { reduce } = useUi();
  const sv = useSave();
  const step = s.setupStep;
  const [name, setName] = useState(s.account.name ?? "");
  const [agree, setAgree] = useState<Record<string, boolean>>({});
  const [country, setCountry] = useState<string | null>("IN");
  const [zone, setZone] = useState(true);
  const [units, setUnits] = useState<string | null>("metric");
  const [feel, setFeel] = useState<string | null>(null);
  const [often, setOften] = useState<string | null>(null);
  const [long, setLong] = useState<string | null>(null);
  const [goals, setGoals] = useState<string[]>([]);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [foods, setFoods] = useState<string[]>([]);
  const [prefs, setPrefs] = useState<string[]>([]);
  const [habits, setHabits] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const goTo = (n: number) => { setMsg(null); set((x) => ({ ...x, setupStep: n })); };
  const required = step === 1 ? ["CN-01", "CN-02", "CN-03", "HP-01"].every((k) => agree[k]) : step === 2 ? !!country && zone : true;
  const next = () => {
    if (!required) { setMsg(step === 1 ? "Tick each box to continue. They are needed to keep a health diary for you." : "Choose your country and confirm your time zone."); return; }
    if (step === 0) set((x) => ({ ...x, account: { ...x.account, name: name.trim() || null } }));
    if (step === 4) set((x) => ({ ...x, account: { ...x.account, goals } }));
    if (step === 7) set((x) => ({ ...x, account: { ...x.account, followed: habits } }));
    if (step === STEPS.length - 1) { sv.save(() => set((x) => ({ ...x, setupDone: true, route: { name: "today" }, stack: [] }))); return; }
    goTo(step + 1);
  };
  const optional = ![1, 2, 8].includes(step);
  const consent = (k: string, text: string) => (
    <label key={k} className="flex items-start gap-3 rounded-[14px] bg-inset px-3.5 py-3 text-[14.5px] leading-5">
      <input type="checkbox" checked={!!agree[k]} onChange={(e) => setAgree({ ...agree, [k]: e.target.checked })} className="mt-0.5 size-5 shrink-0 accent-[var(--brand)]" /><span>{text}</span>
    </label>
  );
  return (
    <div className="flex min-h-full flex-col px-5 pb-10 pt-5">
      <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col gap-5">
        <div className="flex items-center justify-between">
          {step > 0 ? <IconBtn label="Back" onClick={() => goTo(step - 1)}><ArrowLeft className="size-5" /></IconBtn> : <Brand />}
          <button type="button" onClick={() => set((x) => ({ ...x, auth: "signed_out", route: { name: "signed-out" }, stack: [] }))} className="text-[14px] font-semibold text-ink-2 hover:text-ink">Finish later</button>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex gap-1" aria-hidden>{STEPS.map((_, i) => <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors", i <= step ? "bg-brand" : "bg-hair")} />)}</div>
          <p className="text-[13px] font-semibold text-ink-2">Step {step + 1} of {STEPS.length} · {STEPS[step]}{optional ? " · optional" : ""}</p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -24 }} transition={tween(reduce)} className="flex flex-col gap-5">
            {step === 0 && <>
              <h1 className="display text-[28px] font-bold leading-9">What should we call you?</h1>
              <TextField label="Preferred name" id="given-name" autoComplete="given-name" value={name} onChange={(v) => setName(v.slice(0, 40))} hint="Shown on Today. Leave it empty if you prefer. You can change it in You." />
              {s.scenario === "new" && step === 0 && s.setupStep === 0 && null}
            </>}
            {step === 1 && <>
              <h1 className="display text-[28px] font-bold leading-9">Before you start</h1>
              {consent("CN-01", question("CN-01").prompt)}{consent("CN-02", question("CN-02").prompt)}{consent("CN-03", question("CN-03").prompt)}
              <div className="flex flex-col gap-2 rounded-[14px] ring-1 ring-hair p-3.5"><p className="text-[14.5px] font-semibold">{helpPage(country).title}</p><p className="text-[13.5px] text-ink-2">Bloat Buddy is a tracker. It can&apos;t tell you what is causing your symptoms or whether they are serious.</p><LinkBtn onClick={() => go("help")}>Read it</LinkBtn></div>
              {consent("HP-01", "I've read When to get medical help")}
              <p className="text-[12.5px] text-ink-2">Nothing here is ticked for you. AI checks of meals ask separately, the first time.</p>
            </>}
            {step === 2 && <>
              <h1 className="display text-[28px] font-bold leading-9">{question("ON-02").prompt}</h1>
              <Choice label="Country" value={country} onChange={setCountry} cols={3} options={[{ value: "US", label: "United States" }, { value: "CA", label: "Canada" }, { value: "IN", label: "India" }]} />
              <label className="flex items-start gap-3 rounded-[14px] bg-inset px-3.5 py-3 text-[14.5px]"><input type="checkbox" checked={zone} onChange={(e) => setZone(e.target.checked)} className="mt-0.5 size-5 accent-[var(--brand)]" /><span><b className="font-semibold">Time zone: India Standard Time</b><br /><span className="text-ink-2">Days start at midnight here. Change it later if you move.</span></span></label>
              <Choice label={question("ST-01").prompt} value={units} onChange={setUnits} cols={2} options={options("ST-01")} />
            </>}
            {step === 3 && <>
              <h1 className="display text-[28px] font-bold leading-9">About your bloating</h1>
              <Choice label={question("ON-06").prompt} value={feel} onChange={setFeel} options={options("ON-06")} />
              <Choice label={question("ON-07").prompt} value={often} onChange={setOften} options={options("ON-07")} />
              <Choice label={question("ON-08").prompt} value={long} onChange={setLong} options={options("ON-08")} />
            </>}
            {step === 4 && <><h1 className="display text-[28px] font-bold leading-9">{question("ON-16").prompt}</h1><Multi label="Choose up to 2" value={goals} onChange={setGoals} max={2} options={options("ON-16")} /></>}
            {step === 5 && <><h1 className="display text-[28px] font-bold leading-9">{question("ON-11").prompt}</h1><Multi label="Any that apply" value={symptoms} onChange={setSymptoms} options={options("ON-11")} /></>}
            {step === 6 && <><h1 className="display text-[28px] font-bold leading-9">Your food</h1><Multi label={question("ON-04").prompt} value={foods} onChange={setFoods} options={options("ON-04")} /><Multi label={question("ON-05").prompt} value={prefs} onChange={setPrefs} options={options("ON-05")} /></>}
            {step === 7 && <><h1 className="display text-[28px] font-bold leading-9">{question("ON-13").prompt}</h1><p className="text-[14.5px] text-ink-2">You can compare up to 3 habits you follow. Each morning you&apos;ll get one quick question per habit.</p><Multi label="Choose up to 3" value={habits} onChange={setHabits} max={3} options={activities.slice(0, 13).map((a) => ({ value: a.id, label: a.label }))} /></>}
            {step === 8 && <><h1 className="display text-[28px] font-bold leading-9">How Bloat Buddy works</h1><ol className="flex flex-col gap-2">{HOW_BLOAT_WORKS.slice(0, 4).map((t, i) => <li key={t} className="flex gap-3 rounded-[16px] bg-card p-3.5 shadow-card"><span className="display text-[20px] font-bold text-brand-text">{i + 1}</span><span className="text-[14.5px] leading-[21px]">{t}</span></li>)}</ol></>}
          </motion.div>
        </AnimatePresence>
        <div className="mt-auto flex flex-col gap-2 pt-4">
          {msg && <FieldMessage>{msg}</FieldMessage>}
          <Btn size="lg" onClick={next} busy={sv.state === "pending"} disabled={sv.busy}>{step === STEPS.length - 1 ? (sv.state === "pending" ? "Saving…" : "Go to Today") : "Continue"}</Btn>
          {optional && step !== 0 && <Btn kind="ghost" onClick={() => goTo(step + 1)}>Skip for now</Btn>}
          {sv.state === "failed" && <Notice kind="alert" title="Nothing was saved. Try again." />}
        </div>
      </div>
    </div>
  );
}
export const _a = { Check };
