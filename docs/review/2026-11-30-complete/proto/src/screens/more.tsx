// Doctor reports, sharing and export; experiments; Learn and daily cards; You, settings and the profile.
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "cn";
import { Copy, Download, FileText, Link2, LogOut, Moon, Pause, Play, Sun, Monitor, Trash2, Check } from "lucide-react";
import { DOCTOR_SECTION_NAMES, DOCTOR_SECTIONS } from "@/lib/domain/report-privacy";
import { EXPERIMENTS, PAUSED_FOR_REVIEW } from "@/lib/domain/experiments";
import { DOWNLOAD_NOTE, STOP_IF_WORSE, KIWI_WARNING, DELETE_UNFINISHED, CONSENT_VERSION } from "@/lib/wording";
import { activities, options, question, thresholds } from "@/lib/registry";
import { ARTICLES } from "@content/articles";
import { CARD_FOOTER, publishedCards } from "@content/cards";
import { counts, longDate, monthDay, triggers } from "../../../../2026-11-30-prototype/src/data";
import { addDays } from "@/lib/time";
import { TODAY, firstName, useApp, useSave, uid } from "../data/store";
import { Balloon, ChartGate } from "../kit/charts";
import { Btn, Card, CatTile, Choice, Empty, KV, LinkBtn, Multi, Notice, noteToast, Pill, Row, SaveBar, savedToast, ScreenHead, SectionHead, Segmented, SimTag, TextField, tween, useUi } from "../kit/kit";
import { Switch } from "../ui/switch";

// ---------- Doctor report (plan 37) ----------
export function ReportsScreen() {
  const { s, set, go, back } = useApp();
  const [days, setDays] = useState<string>("30");
  const [who, setWho] = useState("");
  const [sections, setSections] = useState<string[]>([...DOCTOR_SECTIONS].filter((k) => !["family", "tests", "experiments"].includes(k)));
  const prep = useSave();
  const pdf = useSave();
  const share = useSave();
  const [expires, setExpires] = useState<string>("14");
  const [consent, setConsent] = useState(false);
  const [copied, setCopied] = useState(false);
  const enough = s.days.filter((d) => d.status !== "none").length >= 3;
  const from = addDays(TODAY, -Number(days)), to = addDays(TODAY, -1);
  const active = s.reports.find((r) => !r.revoked && r.link);
  const makePreview = () => prep.save(() => undefined, () => go("report-preview", { days, sections: sections.join(",") }));
  const createLink = () => share.save(() => set((x) => ({ ...x, reports: [{ id: uid(), from, to, link: `bloat.app/share/${Math.random().toString(36).slice(2, 6)}`, revoked: false }, ...x.reports.map((r) => ({ ...r }))] })), () => savedToast("Link ready."));
  const revoke = (id: string) => set((x) => ({ ...x, reports: x.reports.map((r) => (r.id === id ? { ...r, revoked: true } : r)) }));
  if (!enough) return <div className="flex flex-col gap-3 pb-32"><ScreenHead title="Doctor report" back={back} /><div className="px-4"><Empty cat="review" title="A few days first">A report needs at least a few logged days to be useful. Keep logging and come back.</Empty></div></div>;
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Doctor report" back={back} sub="A report of your own records to bring to an appointment. Everything in it is self-reported." />
      <div className="flex flex-col gap-4 px-4">
        <Card className="flex flex-col gap-5 p-4">
          <Choice label="Date range" hint="(up to 92 days)" value={days} onChange={(v) => v && setDays(v)} cols={3} options={[{ value: "30", label: "30 days" }, { value: "60", label: "60 days" }, { value: "92", label: "92 days" }]} />
          <TextField label="Who is it for? (optional)" id="who" value={who} onChange={setWho} placeholder="For example: my GP" />
          <Multi label="Sections to include" value={sections} onChange={setSections} options={DOCTOR_SECTIONS.map((k) => ({ value: k, label: DOCTOR_SECTION_NAMES[k] }))} />
          <p className="text-[13px] text-ink-2">Sections you switched off are left out of every part of the report, including the summary.</p>
          <SaveBar state={prep.state} onSave={makePreview} onCheck={prep.check} label="Preview report" savingLabel="Preparing…" />
        </Card>
        <Card className="flex flex-col gap-3 p-4">
          <SectionHead title="Download" desc={DOWNLOAD_NOTE} />
          <SaveBar state={pdf.state} onSave={() => pdf.save(() => undefined, () => noteToast("Simulated: the PDF would download now."))} onCheck={pdf.check} label="Download PDF" savingLabel="Preparing PDF…" />
          {pdf.state === "failed" && <p className="text-[13.5px] text-ink-2">The PDF couldn&apos;t be made just now. Nothing was downloaded. Try again.</p>}
        </Card>
        <Card className="flex flex-col gap-3 p-4">
          <SectionHead title="Share by link" desc="A doctor can open it without an account. You can revoke it at any time." />
          {active ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 rounded-[14px] bg-inset px-3 py-2.5"><Link2 className="size-4 text-ink-2" /><span className="min-w-0 flex-1 truncate text-[14.5px] font-medium tnum">{active.link}</span>
                <Btn kind="outline" size="sm" onClick={() => { setCopied(true); savedToast("Link copied."); }}>{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? "Copied" : "Copy link"}</Btn></div>
              <p className="text-[13px] text-ink-2">Covers {monthDay(active.from)} to {monthDay(active.to)}. Works for {expires} days.</p>
              <Btn kind="ghost" className="text-alert hover:bg-alert-soft" onClick={() => revoke(active.id)}>Revoke link</Btn>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {s.reports.some((r) => r.revoked) && <Notice title="The link has been revoked. It no longer opens the report." />}
              <Choice label="Link works for" value={expires} onChange={(v) => v && setExpires(v)} cols={3} options={[{ value: "7", label: "7 days" }, { value: "14", label: "14 days" }, { value: "30", label: "30 days" }]} />
              <label className="flex items-start gap-3 rounded-[14px] bg-inset px-3.5 py-3 text-[14px]"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 accent-[var(--brand)]" />I understand anyone with the link can read this report until it expires or I revoke it.</label>
              <SaveBar state={share.state} onSave={createLink} onCheck={share.check} label="Create share link" savingLabel="Creating link…" disabled={!consent} />
            </div>
          )}
        </Card>
        <Row cat="review" title="Export all your data" sub="Every record, as a file you keep" chevron onClick={() => go("export")} />
      </div>
    </div>
  );
}
export function ReportPreview({ days, sections }: { days: string; sections: string }) {
  const { s, back } = useApp();
  const inc = sections.split(",").filter(Boolean);
  const from = addDays(TODAY, -Number(days));
  const ds = s.days.filter((d) => d.date >= from);
  const c = counts(ds);
  const bloat = ds.filter((d) => (d.highest ?? 0) > 0).length;
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Preview" back={back} sub="Everything the PDF and the shared link will contain." />
      <div className="px-4">
        <article className="flex flex-col gap-4 rounded-[10px] bg-white p-6 text-[#14191a] shadow-lift" aria-label="Report preview">
          <header className="flex items-start justify-between border-b border-[#e4e6e2] pb-3"><div><p className="text-[18px] font-bold">Bloat Buddy record</p><p className="text-[13px] text-[#4c575a]">{longDate(from)} to {longDate(addDays(TODAY, -1))} · self-reported</p></div><FileText className="size-6 text-[#4c575a]" /></header>
          <section><h2 className="text-[14px] font-bold">Summary</h2><p className="text-[13.5px]">Bloating on {bloat} of {ds.length} days. {c.confirmed} days confirmed by a morning review, {c.late} reviewed late.</p></section>
          {inc.map((k) => <section key={k}><h2 className="text-[14px] font-bold">{DOCTOR_SECTION_NAMES[k as keyof typeof DOCTOR_SECTION_NAMES]}</h2><p className="text-[13px] text-[#4c575a]">Included. Shows the records for this period, exactly as logged.</p></section>)}
          <p className="border-t border-[#e4e6e2] pt-3 text-[12px] text-[#4c575a]">A wellness record, not a diagnosis. Static copy: it does not change after it is made.</p>
        </article>
      </div>
    </div>
  );
}
export function ExportScreen() {
  const { back } = useApp();
  const sv = useSave();
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Export your data" back={back} sub="Every record in your account, as a file you keep." />
      <div className="flex flex-col gap-3 px-4">
        <Card className="flex flex-col gap-3 p-4">
          <KV k="Includes" v="Bloating, meals, food groups, habits, bowel movements, exercise, reviews, settings" />
          <KV k="Leaves out" v="Meal photos (download them separately)" />
          <p className="text-[13.5px] text-ink-2">{DOWNLOAD_NOTE}</p>
          {sv.state === "saved" ? <Notice kind="ok" title="Your file is ready." action={<Btn size="sm" onClick={() => noteToast("Simulated: the file would download now.")}><Download className="size-4" />Download</Btn>} />
            : <SaveBar state={sv.state} onSave={() => sv.save(() => undefined)} onCheck={sv.check} label="Prepare export" savingLabel="Preparing…" />}
        </Card>
      </div>
    </div>
  );
}

// ---------- Experiments (plan 31 to 33) ----------
export function ExperimentsScreen() {
  const { s, go, back } = useApp();
  const t = useMemo(() => triggers(s.days), [s.days]);
  const priorOk = t.confirmed >= thresholds.experiment_prior_confirmed_min;
  if (s.release === "beta") return <div className="flex flex-col gap-3 pb-32"><ScreenHead title="Experiments" back={back} /><div className="px-4"><Empty cat="experiment" title="Off in this beta round">Experiments are built and switched off for this round. They come back in a later release.</Empty></div></div>;
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Experiments" back={back} sub="Try one change for a week and compare your days. Fixed instructions, from public health sources." />
      <div className="flex flex-col gap-2 px-4">
        {s.experiment && !s.experiment.ended && <Row cat="experiment" title={EXPERIMENTS.find((e) => e.key === s.experiment!.key)?.name ?? ""} sub={`Day ${s.experiment.day} of 7${s.experiment.paused ? " · paused" : ""}`} chevron onClick={() => go("experiment", { key: s.experiment!.key })} selected />}
        {!priorOk && <Notice title={`Experiments need ${thresholds.experiment_prior_confirmed_min} confirmed days first`}>You have {t.confirmed}. They compare days you try it with days you don&apos;t.</Notice>}
        <SectionHead title="Habits" />
        {EXPERIMENTS.filter((e) => e.type === "habit").map((e) => <Row key={e.key} cat="experiment" title={e.name} sub={e.key === "kiwifruit_for_regularity" ? PAUSED_FOR_REVIEW : `${e.days} days · ${e.source}`} chevron={e.key !== "kiwifruit_for_regularity" && priorOk} onClick={e.key !== "kiwifruit_for_regularity" && priorOk ? () => go("experiment", { key: e.key }) : undefined} />)}
        <SectionHead title="Swaps" desc="Like-for-like swaps, for up to 2 weeks, after a short safety check." />
        {EXPERIMENTS.filter((e) => e.type === "swap").slice(0, 3).map((e) => <Row key={e.key} cat="experiment" title={e.name} sub={`${e.days} days · ${e.source}`} chevron={priorOk} onClick={priorOk ? () => go("experiment", { key: e.key, safety: "1" }) : undefined} />)}
      </div>
    </div>
  );
}
export function ExperimentScreen({ k, safety }: { k: string; safety?: string }) {
  const { s, set, back } = useApp();
  const def = EXPERIMENTS.find((e) => e.key === k)!;
  const ex = s.experiment?.key === k ? s.experiment : null;
  const [fx, setFx] = useState<Record<string, string>>({});
  const [passed, setPassed] = useState(!safety);
  const [answer, setAnswer] = useState<string | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const [ending, setEnding] = useState(false);
  const sv = useSave();
  const start = () => sv.save(() => set((x) => ({ ...x, experiment: { key: k, startedOn: TODAY, day: 1, answers: {}, paused: false, ended: null } })), () => savedToast("Experiment started."));
  const fxIds = ["FX-01", "FX-02", "FX-03", "FX-04"];
  const blocked = fxIds.some((f) => fx[f] === "yes");
  if (!passed) return (
    <div className="flex flex-col gap-3 pb-32"><ScreenHead title="A quick safety check" back={back} sub={def.name} />
      <div className="flex flex-col gap-5 px-4">
        {fxIds.map((f) => <Choice key={f} label={question(f).prompt} value={fx[f] ?? null} onChange={(v) => setFx({ ...fx, [f]: v ?? "" })} cols={2} options={options(f)} />)}
        {blocked ? <Notice kind="info" title="This swap isn't offered to you.">Talk to a doctor or dietitian before changing what you eat. Habit experiments are still open.</Notice>
          : <Btn size="lg" disabled={fxIds.some((f) => !fx[f])} onClick={() => setPassed(true)}>Continue</Btn>}
      </div>
    </div>
  );
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title={def.name} back={back} sub={`${def.days} days · source: ${def.source}`} />
      <div className="flex flex-col gap-4 px-4">
        <Card className="flex flex-col gap-2 p-4"><p className="text-[15px] leading-6">{def.instruction}</p><p className="text-[13.5px] font-semibold text-alert">{STOP_IF_WORSE}</p>{k === "kiwifruit_for_regularity" && <p className="text-[13.5px]">{KIWI_WARNING}</p>}</Card>
        {!ex ? <SaveBar state={sv.state} onSave={start} onCheck={sv.check} label="Start today" /> : (
          <>
            <Card className="flex flex-col gap-3 p-4">
              <div className="flex items-center justify-between"><p className="text-[15px] font-semibold">Day {ex.day} of 7</p>{ex.paused ? <Pill>Paused</Pill> : <Pill tone="brand">Active</Pill>}</div>
              <div className="grid grid-cols-7 gap-1" aria-label="Days">{Array.from({ length: 7 }, (_, i) => <span key={i} className={cn("h-2 rounded-full", i < ex.day ? "bg-brand" : "bg-hair")} />)}</div>
              {ex.ended ? null : <Choice label={question("XP-02").prompt.replace("[experiment]", def.name.toLowerCase())} value={answer ?? ex.answers[TODAY] ?? null} onChange={(v) => { setAnswer(v); if (v) set((x) => ({ ...x, experiment: x.experiment ? { ...x.experiment, answers: { ...x.experiment.answers, [TODAY]: v } } : null })); }} cols={3} options={options("XP-02")} />}
            </Card>
            {ex.ended ? <ExperimentResult /> : (
              <div className="flex flex-wrap gap-2">
                <Btn kind="outline" onClick={() => set((x) => ({ ...x, experiment: x.experiment ? { ...x.experiment, paused: !x.experiment.paused } : null }))}>{ex.paused ? <><Play className="size-4" />Resume</> : <><Pause className="size-4" />Pause</>}</Btn>
                <Btn kind="outline" onClick={() => set((x) => ({ ...x, experiment: x.experiment ? { ...x.experiment, day: 7, ended: "done" } : null }))}>Skip to the result (review)</Btn>
                <Btn kind="ghost" className="text-alert hover:bg-alert-soft" onClick={() => setEnding(true)}>End early</Btn>
              </div>
            )}
            {ending && !ex.ended && <Card className="flex flex-col gap-3 p-4"><Choice label={question("XP-03").prompt} value={why} onChange={setWhy} cols={1} options={options("XP-03")} /><Btn disabled={!why} onClick={() => set((x) => ({ ...x, experiment: x.experiment ? { ...x.experiment, ended: "early" } : null }))}>End experiment</Btn></Card>}
          </>
        )}
      </div>
    </div>
  );
}
function ExperimentResult() {
  const { s } = useApp();
  if (s.experiment?.ended === "early") return <Notice title="Ended early">No result is worked out for an experiment ended early. If you felt worse, see When to get medical help.</Notice>;
  const enough = s.scenario === "populated";
  return enough ? (
    <Card className="flex flex-col gap-3 p-4">
      <SectionHead title="Result" desc={`Days you did it compared with days you didn't. Needs at least ${thresholds.experiment_yes_days_min} yes days.`} />
      <ChartGate words={<p>Did it: 3.4 on 5 days. Didn&apos;t: 5.0 on 2 days.</p>}><div className="flex items-end justify-around"><Balloon value={3.4} label="Did it" days={5} /><Balloon value={5.0} label="Didn't" days={2} flip /></div></ChartGate>
      <p className="text-[13px] text-ink-2">A difference in your records, not proof. Sample figures in this prototype.</p>
    </Card>
  ) : <Notice title="Not enough days for a result">Fewer than {thresholds.experiment_yes_days_min} days with a yes and a confirmed score. Nothing is concluded.</Notice>;
}

// ---------- Learn (plan 35) and daily cards (34) ----------
export function LearnScreen() {
  const { s, go, back } = useApp();
  const [cat, setCat] = useState<string>("All");
  if (s.release === "beta") return <div className="flex flex-col gap-3 pb-32"><ScreenHead title="Learn" back={back} /><div className="px-4"><Empty cat="learn" title="Off in this beta round">Learn and daily cards are switched off until their wording and sources are approved.</Empty></div></div>;
  const cats = ["All", ...Array.from(new Set(ARTICLES.map((a) => a.category)))];
  const list = ARTICLES.filter((a) => cat === "All" || a.category === cat);
  const tint = (c: string) => (c === "Food and drink" ? "bg-meal-soft" : c === "Mind and body" ? "bg-pattern-soft" : c === "Staying safe" ? "bg-alert-soft" : c === "Doctors and tests" ? "bg-bowel-soft" : "bg-brand-soft");
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Learn" back={back} sub="Short outlines with their sources. Full articles wait for approved wording." />
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-1">{cats.map((c) => <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className={cn("press h-9 shrink-0 rounded-full px-3.5 text-[13.5px] font-semibold", cat === c ? "bg-ink text-card" : "bg-card text-ink-2 shadow-card")}>{c}</button>)}</div>
      <div className="px-4"><Row cat="learn" title="Today's card" sub={publishedCards()[0]!.title} chevron onClick={() => go("card")} /></div>
      <div className="grid grid-cols-2 gap-2 px-4">
        {list.map((a) => (
          <button key={a.id} type="button" onClick={() => go("article", { id: a.id })} className="press flex flex-col gap-2 rounded-[18px] bg-card p-3 text-left shadow-card">
            <span className={cn("h-16 rounded-[12px]", tint(a.category))} aria-hidden />
            <span className="text-[12px] font-semibold text-ink-2">{a.category}</span>
            <span className="text-[14.5px] font-semibold leading-5">{a.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
export function ArticleScreen({ id }: { id: string }) {
  const { back, go } = useApp();
  const a = ARTICLES.find((x) => x.id === id)!;
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title={a.title} back={back} sub={a.category} />
      <div className="flex max-w-[640px] flex-col gap-4 px-4">
        <Notice kind="sim" title="Outline only">The full article waits for your approved wording and sources (D16). This is the plan&apos;s outline, not advice.</Notice>
        <Card className="flex flex-col gap-2 p-4"><p className="text-[13px] font-semibold text-ink-2">What it will cover</p><p className="text-[16px] leading-7">{a.covers}</p></Card>
        <Card className="flex flex-col gap-1 p-4"><p className="text-[13px] font-semibold text-ink-2">Sources</p>{a.sources.map((src) => <p key={src} className="text-[14.5px]">{src}</p>)}</Card>
        {a.links_help_page && <LinkBtn onClick={() => go("help")}>When to get medical help</LinkBtn>}
      </div>
    </div>
  );
}
export function CardScreen() {
  const { s, set, back } = useApp();
  const card = publishedCards()[0]!;
  const hidden = s.hiddenCards.includes(card.id);
  const fb = s.cardFeedback[card.id];
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Today's card" back={back} />
      <div className="px-4">
        {hidden ? <Empty cat="learn" title="Card hidden">It won&apos;t come back. You can show hidden cards again in You.</Empty> : (
          <Card className="flex flex-col gap-3 p-5">
            <Pill tone="brand">{card.label}</Pill>
            <h2 className="display text-[22px] font-bold">{card.title}</h2>
            <p className="text-[16px] leading-7">{card.text}</p>
            <div className="flex flex-wrap gap-2 text-[13px] text-ink-2">Source: {card.sources.map((x) => <span key={x.name} className="underline">{x.name}</span>)}</div>
            <p className="text-[12.5px] text-ink-3">{CARD_FOOTER}</p>
            <div className="flex flex-wrap gap-2 border-t border-hair pt-3">
              {fb ? <p className="text-[14px] text-ink-2">Thanks. Noted: {fb}.</p> : <><Btn kind="outline" size="sm" onClick={() => set((x) => ({ ...x, cardFeedback: { ...x.cardFeedback, [card.id]: "useful" } }))}>Useful</Btn><Btn kind="outline" size="sm" onClick={() => set((x) => ({ ...x, cardFeedback: { ...x.cardFeedback, [card.id]: "not useful" } }))}>Not useful</Btn></>}
              <Btn kind="ghost" size="sm" onClick={() => set((x) => ({ ...x, hiddenCards: [...x.hiddenCards, card.id] }))}>Hide this card</Btn>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

// ---------- You (plan 39) and settings ----------
export function YouScreen() {
  const { s, go } = useApp();
  const name = firstName(s.account);
  return (
    <div className="flex flex-col gap-4 pb-32">
      <ScreenHead title="You" />
      <div className="flex flex-col gap-5 px-4">
        <button type="button" onClick={() => go("profile")} className="press flex items-center gap-3 rounded-[20px] bg-card p-4 text-left shadow-card">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-brand text-[22px] font-bold text-on-brand">{(name ?? "?").slice(0, 1)}</span>
          <span className="min-w-0 flex-1"><span className="block text-[17px] font-semibold">{name ?? "Add your name"}</span><span className="block truncate text-[14px] text-ink-2">{s.account.email}</span></span>
          <Pill tone="brand">Beta · free</Pill>
        </button>
        <Section title="Preferences">
          <Row cat="none" title="Appearance" sub={`${s.settings.theme === "system" ? "Same as device" : s.settings.theme === "dark" ? "Dark" : "Light"} · ${s.settings.reduce ? "reduced motion" : "motion on"}`} chevron onClick={() => go("appearance")} />
          <Row cat="move" title="Logging" sub={`${s.account.loggingMode === "full" ? "Full logging" : "Keep an eye on it"} · ${s.account.followed.length} habits followed`} chevron onClick={() => go("logging")} />
          <Row cat="review" title="Health background" sub="Conditions, medicines, tests" chevron onClick={() => go("health")} />
        </Section>
        <Section title="Your data">
          <Row icon={<span className="inline-flex size-9 items-center justify-center rounded-[11px] bg-inset"><FileText className="size-5 text-ink-2" /></span>} title="Doctor report" sub="Preview, download or share" chevron onClick={() => go("reports")} />
          <Row cat="review" title="Export your data" chevron onClick={() => go("export")} />
          <Row cat="none" title="Privacy and consents" sub={`Agreed ${longDate(s.account.consentedOn)}`} chevron onClick={() => go("privacy-settings")} />
        </Section>
        {s.release === "future" && <Section title="Explore"><Row cat="experiment" title="Experiments" chevron onClick={() => go("experiments")} /><Row cat="learn" title="Learn" chevron onClick={() => go("learn")} /></Section>}
        <Section title="Account">
          <Row cat="none" title="Account and sign-in" sub="Email, password, sign out" chevron onClick={() => go("account")} />
          <Row cat="none" title="When to get medical help" chevron onClick={() => go("help")} />
          <Row cat="none" title="How Bloat Buddy works" chevron onClick={() => go("how")} />
        </Section>
      </div>
    </div>
  );
}
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="flex flex-col gap-2"><h2 className="px-1 text-[13px] font-semibold uppercase tracking-[0.04em] text-ink-3">{title}</h2>{children}</section>;
}
export function ProfileScreen() {
  const { s, set, back } = useApp();
  const sv = useSave();
  const [name, setName] = useState(s.account.name ?? "");
  const dirty = name !== (s.account.name ?? "");
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Profile" back={back} />
      <div className="flex flex-col gap-4 px-4">
        <div className="flex flex-col items-center gap-2 py-2">
          <motion.span layout className="inline-flex size-20 items-center justify-center rounded-full bg-brand text-[32px] font-bold text-on-brand">{(name.trim() || "?").slice(0, 1).toUpperCase()}</motion.span>
          <p className="text-[13px] text-ink-2">Your initial stands in for a photo. No photo is stored.</p>
        </div>
        <Card className="flex flex-col gap-4 p-4">
          <TextField label="Preferred name" id="given-name" autoComplete="given-name" value={name} onChange={(v) => setName(v.slice(0, 40))} hint="Shown on Today as a greeting. Leave empty for none." />
          <KV k="Email" v={s.account.email} />
          <KV k="Country" v={s.account.country === "IN" ? "India" : s.account.country} />
          <KV k="Time zone" v="India Standard Time" />
          <KV k="Goals" v={s.account.goals.join(", ") || "None chosen"} />
          <SaveBar state={sv.state} onSave={() => sv.save(() => set((x) => ({ ...x, account: { ...x.account, name: name.trim() || null } })), () => savedToast("Profile saved."))} onCheck={sv.check} label="Save profile" disabled={!dirty && sv.state === "idle"} />
        </Card>
        <Notice kind="sim" title="Needs a database change">The real app has no field for a preferred name yet. It needs a small migration you approve first.</Notice>
      </div>
    </div>
  );
}
export function AppearanceScreen() {
  const { s, set, back } = useApp();
  const opt = [{ v: "system", l: "Same as device", I: Monitor }, { v: "light", l: "Light", I: Sun }, { v: "dark", l: "Dark", I: Moon }] as const;
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Appearance" back={back} />
      <div className="flex flex-col gap-4 px-4">
        <Card className="flex flex-col gap-3 p-4">
          <p className="text-[15px] font-semibold">Theme</p>
          <div className="grid grid-cols-3 gap-2">{opt.map(({ v, l, I }) => <button key={v} type="button" aria-pressed={s.settings.theme === v} onClick={() => set((x) => ({ ...x, settings: { ...x.settings, theme: v } }))} className={cn("press flex flex-col items-center gap-2 rounded-[16px] py-3 text-[13.5px] font-semibold ring-1", s.settings.theme === v ? "bg-brand-soft text-brand-text ring-brand" : "bg-card ring-edge")}><I className="size-5" />{l}</button>)}</div>
        </Card>
        <Card className="flex flex-col divide-y divide-hair px-4">
          <Toggle label="Reduce motion" sub="Turns off movement in the app, whatever the device says." checked={s.settings.reduce} onChange={(v) => set((x) => ({ ...x, settings: { ...x.settings, reduce: v } }))} />
          <Toggle label="Hide charts" sub="Shows every number as text instead." checked={s.settings.hideCharts} onChange={(v) => set((x) => ({ ...x, settings: { ...x.settings, hideCharts: v } }))} />
        </Card>
      </div>
    </div>
  );
}
function Toggle({ label, sub, checked, onChange }: { label: string; sub?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="flex items-center justify-between gap-3 py-3.5"><span><span className="block text-[15.5px] font-semibold">{label}</span>{sub && <span className="block text-[13.5px] text-ink-2">{sub}</span>}</span><Switch checked={checked} onCheckedChange={onChange} aria-label={label} /></label>;
}
export function LoggingScreen() {
  const { s, set, back } = useApp();
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Logging" back={back} />
      <div className="flex flex-col gap-4 px-4">
        <Card className="p-4"><Segmented label="Logging mode" value={s.account.loggingMode} onChange={(v) => set((x) => ({ ...x, account: { ...x.account, loggingMode: v } }))} options={[{ value: "full", label: "Full logging" }, { value: "keep_an_eye", label: "Keep an eye on it" }]} /><p className="pt-2 text-[13.5px] text-ink-2">{s.account.loggingMode === "full" ? "Log meals and habits as they happen." : "Answer a few questions each morning instead, for up to 5 food groups."}</p></Card>
        <Card className="p-4"><Multi label={question("ON-13").prompt} hint="(up to 3)" max={3} value={s.account.followed} onChange={(v) => set((x) => ({ ...x, account: { ...x.account, followed: v } }))} options={activities.slice(0, 13).map((a) => ({ value: a.id, label: a.label }))} /></Card>
      </div>
    </div>
  );
}
export function PrivacySettings() {
  const { s, set, back } = useApp();
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Privacy and consents" back={back} />
      <div className="flex flex-col gap-4 px-4">
        <Card className="flex flex-col gap-1 p-4">
          {["CN-01", "CN-02", "CN-03"].map((k) => <div key={k} className="flex items-start gap-2 py-1.5 text-[14px]"><Check className="mt-0.5 size-4 shrink-0 text-brand-text" /><span>{question(k).prompt} <span className="text-ink-3">Agreed {longDate(s.account.consentedOn)}, version {CONSENT_VERSION}.</span></span></div>)}
        </Card>
        <Card className="flex flex-col divide-y divide-hair px-4">
          <Toggle label="AI ingredient check" sub={question("CN-04").prompt} checked={s.account.aiConsent} onChange={(v) => set((x) => ({ ...x, account: { ...x.account, aiConsent: v } }))} />
          <Toggle label="Keep my meal photos" sub="Off: photos are deleted after the check. On: kept with the meal until you delete it." checked={s.account.keepPhotos} onChange={(v) => set((x) => ({ ...x, account: { ...x.account, keepPhotos: v } }))} />
        </Card>
        <p className="text-[13px] text-ink-2">Only you can read your records. Nothing about your health goes into analytics or error reports.</p>
      </div>
    </div>
  );
}
export function AccountScreen() {
  const { s, set, go, back } = useApp();
  const [pw, setPw] = useState(false);
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Account and sign-in" back={back} />
      <div className="flex flex-col gap-4 px-4">
        <Card className="flex flex-col px-4 py-1"><KV k="Email" v={s.account.email} /><KV k="Sign-in" v="Email and password" /></Card>
        <Btn kind="outline" onClick={() => setPw(!pw)}>Change password</Btn>
        {pw && <Notice title="Change password">A form for your current and new password, at least 10 characters, sent straight to the sign-in service.</Notice>}
        <Btn kind="outline" onClick={() => go("verify")}>Change email (needs verification)</Btn>
        <Btn kind="secondary" onClick={() => set((x) => ({ ...x, auth: "signed_out", route: { name: "signed-out" }, stack: [], sheet: null }))}><LogOut className="size-4" />Sign out</Btn>
        <Btn kind="ghost" onClick={() => set((x) => ({ ...x, auth: "expired", afterSignIn: { name: "history" }, route: { name: "session-expired" }, stack: [] }))}>Simulate an expired session</Btn>
        <Btn kind="ghost" className="text-alert hover:bg-alert-soft" onClick={() => go("delete")}><Trash2 className="size-4" />Delete account</Btn>
      </div>
    </div>
  );
}
export function DeleteScreen() {
  const { set, back } = useApp();
  const sv = useSave();
  const [typed, setTyped] = useState("");
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Delete account" back={back} />
      <div className="flex flex-col gap-4 px-4">
        <Notice kind="alert" title="This deletes your diary, photos and reports for good.">Shared report links stop working. Downloaded copies can&apos;t be recalled.</Notice>
        <TextField label='Type "delete" to confirm' id="confirm" value={typed} onChange={setTyped} />
        <SaveBar state={sv.state} onSave={() => sv.save(() => set((x) => ({ ...x, auth: "signed_out", route: { name: "signed-out" }, stack: [] })))} onCheck={sv.check} label="Delete my account" savingLabel="Deleting…" disabled={typed.trim().toLowerCase() !== "delete"} />
        {sv.state === "failed" && <p className="text-[13.5px] text-ink-2">{DELETE_UNFINISHED}</p>}
      </div>
    </div>
  );
}
export function HealthScreen() {
  const { back } = useApp();
  const [conds, setConds] = useState<string[]>([]);
  return (
    <div className="flex flex-col gap-3 pb-32">
      <ScreenHead title="Health background" back={back} sub="Optional. Shown in your reports only if you include it." />
      <div className="flex flex-col gap-4 px-4"><Card className="p-4"><Multi label={question("HC-01").prompt} value={conds} onChange={setConds} options={options("HC-01")} /></Card><Row cat="review" title="Medicines and supplements" sub="Add, change or stop" chevron /></div>
    </div>
  );
}
export const _m = { AnimatePresence, tween, useUi, SimTag, CatTile };
