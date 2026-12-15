"use client";
import { SaveButton } from "@/components/save-button";
import { canSeePeriods, PERIOD_CHOICE_QUESTION, PERIOD_PROFILE_QUESTION, periodChoiceOffered } from "@/lib/domain/periods";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SIcon } from "@/components/silver/art";
import { Button, Caption, Card, Chip, Field, Label, Loading, ProTag, SaveStatus, Segmented, inputClass } from "@/components/ui";
import { QuestionField } from "@/components/question";
import { Logo } from "@/components/logo";
import { motion as choreo } from "@/lib/silver/motion";
import { RegionSelect, ZoneSelect } from "@/components/zone-select";
import type { Country } from "@/lib/regions";
import { clearPre, readPre } from "@/lib/client/pre";
import { deviceZone } from "@/lib/client/api";
import { useSave } from "@/lib/client/hooks";
import { useUnsavedGuard } from "@/lib/client/nav";
import { activities, ACTIVITY_GROUP_LABELS, country as countryCfg, PRO_ACTIVITY_IDS, question } from "@/lib/registry";
import { HELP_PAGE_VERSION, HOW_BLOAT_WORKS } from "@/lib/wording";
import { PinField } from "@/components/pin-field";

type Answer = { value: string | string[] | null; at: string };
type Med = { name: string; type: "medicine" | "supplement"; med_group?: string };

const STEPS = ["Consent", "Location, time and units", "About your bloating", "Other symptoms you often get", "Your food", "Health context", "What you want to find out", "Habits to follow", "How Bloat Buddy works"];
const CONSENTS = [
  ["terms_privacy", "CN-01"], ["health_data", "CN-02"], ["wellness_ack", "CN-03"],
] as const;

// Screens 07–14. Answers live in memory only (never in the URL or browser storage) and are sent
// in one atomic commit at the end, with the time each one was answered.
export function Setup() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [country, setCountry] = useState<string>("");
  const [region, setRegion] = useState("");
  const [zone, setZone] = useState("UTC");
  const [zoneConfirmed, setZoneConfirmed] = useState(false);
  const [units, setUnits] = useState<"us" | "metric">("metric");
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [subcuisines, setSubcuisines] = useState<string[]>([]);
  const [meds, setMeds] = useState<Med[]>([]);
  const [medName, setMedName] = useState("");
  const [medType, setMedType] = useState<"medicine" | "supplement">("medicine");
  const [medGroup, setMedGroup] = useState<string | null>(null);
  const [followed, setFollowed] = useState<string[]>([]);
  const help = useRef<{ viewed_at: string; page_version: string } | null>(null);
  const save = useSave();
  const top = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // Already set up? Go to Today. Otherwise pick up the country and help-page acknowledgement.
    fetch("/v1/me/state", { cache: "no-store" }).then((r) => r.json()).then((s) => {
      if (s?.onboarded) return router.replace("/today");
      const pre = readPre();
      // Country, the help page and the 18+ confirmation all come before any health question.
      if (!pre.country || !pre.help_viewed_at) return router.replace("/start");
      if (!pre.adult) return router.replace("/sign-in?new=1");
      help.current = { viewed_at: pre.help_viewed_at, page_version: pre.help_version ?? HELP_PAGE_VERSION };
      setCountry(pre.country);
      setUnits((countryCfg(pre.country)?.units_default as "us" | "metric") ?? "metric");
      setZone(deviceZone());
      setReady(true);
    }).catch(() => setReady(true));
  }, [router]);

  useEffect(() => { top.current?.focus(); window.scrollTo(0, 0); }, [step]);

  // Each step gets its own browser history entry, so the phone's Back button goes to the previous
  // step instead of leaving setup and losing every answer. Only steps already reached can be
  // returned to, so Forward can never skip the consent step.
  const reached = useRef(0);
  useEffect(() => {
    try { history.replaceState({ ...(history.state ?? {}), setupStep: 0 }, ""); } catch { /* history unavailable */ }
    const onPop = (e: PopStateEvent) => {
      const n = (e.state as { setupStep?: unknown } | null)?.setupStep;
      setStep(typeof n === "number" ? Math.max(0, Math.min(n, reached.current)) : 0);
    };
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, []);
  const next = () => {
    const n = step + 1;
    reached.current = Math.max(reached.current, n);
    try { history.pushState({ ...(history.state ?? {}), setupStep: n }, ""); } catch { /* history unavailable */ }
    setStep(n);
  };
  const previous = () => {
    if ((history.state as { setupStep?: unknown } | null)?.setupStep === step && step > 0) history.back();
    else setStep((s) => Math.max(0, s - 1));
  };
  // Answers live only in this tab's memory until "Go to Today", so leaving asks first.
  const started = step > 0 || Object.values(ticks).some(Boolean) || Object.keys(answers).length > 0 || meds.length > 0 || followed.length > 0;
  useUnsavedGuard(started && save.state !== "saved");

  const set = (id: string) => (value: string | string[] | null) => setAnswers((a) => ({ ...a, [id]: { value, at: new Date().toISOString() } }));
  const val = (id: string) => answers[id]?.value ?? null;
  const periodAnswers = { [PERIOD_PROFILE_QUESTION]: val(PERIOD_PROFILE_QUESTION), [PERIOD_CHOICE_QUESTION]: val(PERIOD_CHOICE_QUESTION) };
  const choiceOffered = periodChoiceOffered(periodAnswers);
  const showPeriods = canSeePeriods(periodAnswers);
  const cuisines = (val("ON-04") as string[] | null) ?? [];
  const cuisineOrder = useMemo(() => (country === "IN" ? ["south_asian"] : ["north_american"]), [country]);
  const subOptions = ((question("ON-04").subcuisines?.south_asian as Array<{ value: string; label: string }> | undefined) ?? []);
  const canContinue = step === 0 ? CONSENTS.every(([t]) => ticks[t]) : step === 1 ? zoneConfirmed : true;

  async function finish() {
    const now = new Date().toISOString();
    const ids = ["ON-04", "ON-05", "ON-06", "ON-07", "ON-08", "ON-09", "ON-10", "ON-11", "ON-12", "ON-14", "ON-16", PERIOD_PROFILE_QUESTION, PERIOD_CHOICE_QUESTION];
    const goalAnswer = answers["ON-16"];
    const eligible: Record<string, Answer | undefined> = showPeriods ? answers : {
      ...answers, ...(choiceOffered ? {} : { [PERIOD_CHOICE_QUESTION]: undefined }),
      "ON-16": goalAnswer && { ...goalAnswer, value: (goalAnswer.value as string[] | null)?.filter(goal => goal !== "whether_my_cycle_plays_a_part") ?? null },
    };
    const out = await save.run("POST", "/v1/onboarding/commit", {
      age_18_or_older: "yes", country, region: region || undefined, time_zone: zone, units,
      help: help.current, consents: CONSENTS.filter(([t]) => ticks[t]).map(([t]) => t),
      // A question that was not answered is sent as skipped: it stays unknown.
      answers: ids.map((id) => (eligible[id]?.value != null ? { question_id: id, value: eligible[id]!.value, answered_at: eligible[id]!.at } : { question_id: id, skipped: true, answered_at: now })),
      subcuisines: cuisines.includes("south_asian") ? subcuisines : [],
      medicines: val("ON-09") === "yes_add_names" ? meds : [],
      followed: showPeriods ? followed : followed.filter(id => id !== "ACT-16"),
    });
    if (out) { clearPre(); router.replace("/today"); }
  }

  if (!ready) return <main className="mx-auto flex max-w-[38rem] flex-col gap-6 px-5 pt-8 md:pt-14"><Logo /><Loading what="Loading setup" /></main>;

  return (
    <main className="s-page mx-auto flex min-h-dvh max-w-[38rem] flex-col gap-6 px-[21px] pb-12 pt-2 md:pt-10">
      {/* The reference's setup: a thin step bar that fills to this step, "Step n of N", the title, and the step itself
          sliding 26px in from the side it comes from (220ms; a fade for the first step). It only shows where you are:
          nothing can be skipped (Back and the phone's Back button still return to earlier steps). */}
      <header className="flex flex-col">
        <StepBar step={step} count={STEPS.length} />
        <p className="s-label2">Step {step + 1} of {STEPS.length}</p>
        <h1 ref={top} tabIndex={-1} className="s-midtitle mt-1 outline-none">{STEPS[step]}</h1>
      </header>

      <StepSlide step={step}>
      {step === 0 && (
        <>
          <Card>
            <ul className="flex list-disc flex-col gap-2 pl-5">
              <li>Bloat Buddy stores what you log: bloating, meals, habits and the answers you give here.</li>
              <li>Your records are private to your account. No ads, and nothing is sold.</li>
              <li>Bloat Buddy is a tracker. It does not diagnose or treat anything.</li>
              <li>You can download or delete everything at any time in You.</li>
            </ul>
          </Card>
          {CONSENTS.map(([type, id]) => (
            <label key={type} className="flex items-start gap-3 rounded-lg border border-line bg-surface p-4">
              <input type="checkbox" className="mt-0.5 h-6 w-6 shrink-0 accent-(--brand)" checked={!!ticks[type]} onChange={(e) => setTicks((t) => ({ ...t, [type]: e.target.checked }))} />
              <span>{question(id).prompt} {type === "terms_privacy" && <><Link href="/terms" target="_blank">Terms</Link> · <Link href="/privacy" target="_blank">Privacy</Link></>}</span>
            </label>
          ))}
        </>
      )}

      {step === 1 && (
        <>
          {/* Chosen on the first screen; shown as text, not as a box that looks editable but is not. */}
          <div className="flex flex-col gap-1">
            <p className="t-body-strong">Country</p>
            <p>{countryCfg(country)?.name ?? country}</p>
          </div>
          {country === "IN" && <PinField region={region} onPlace={(place) => setRegion(place.state)} />}
          <RegionSelect country={country as Country} value={region} onChange={setRegion} />
          <Card className="flex flex-col gap-3">
            <ZoneSelect country={country as Country} label="Your time zone" value={zone} also={[deviceZone()]} onChange={(z) => { setZone(z); setZoneConfirmed(false); }} />
            <Caption>This decides where each day starts and ends in your diary. It stays the same when you travel; you can change it in You.</Caption>
            <Chip selected={zoneConfirmed} onClick={() => setZoneConfirmed((z) => !z)}>This is right</Chip>
          </Card>
          <div className="flex flex-col gap-2">
            <p className="t-body-strong">{question("ST-01").prompt}</p>
            <Segmented label="Units" value={units} onChange={setUnits} options={[{ value: "us", label: "US (oz, cups, °F)" }, { value: "metric", label: "Metric (ml, °C)" }]} />
          </div>
        </>
      )}

      {step === 2 && (
        <>
          {["ON-06", "ON-07", "ON-08", "ON-12"].map((id) => (
            <Card key={id}><QuestionField id={id} value={val(id)} onChange={set(id)} /></Card>
          ))}
        </>
      )}

      {step === 3 && (
        <>
          <QuestionField id="ON-11" value={val("ON-11")} onChange={set("ON-11")} />
          <Caption>This is context for your record only. <Link href="/help">When to get medical help</Link></Caption>
        </>
      )}

      {step === 4 && (
        <>
          <QuestionField id="ON-04" value={val("ON-04")} onChange={set("ON-04")} order={cuisineOrder} />
          {cuisines.includes("south_asian") && (
            <div className="flex flex-col gap-3">
              <p className="t-body-strong">Which South Asian food?</p>
              <div className="flex flex-wrap gap-2">
                {subOptions.map((o) => <Chip key={o.value} selected={subcuisines.includes(o.value)} onClick={() => setSubcuisines((s) => (s.includes(o.value) ? s.filter((x) => x !== o.value) : [...s, o.value]))}>{o.label}</Chip>)}
              </div>
            </div>
          )}
          <QuestionField id="ON-05" value={val("ON-05")} onChange={set("ON-05")} />
        </>
      )}

      {step === 5 && (
        <>
          <Card className="flex flex-col gap-4">
            <QuestionField id="ON-09" value={val("ON-09")} onChange={set("ON-09")} hide={["skip"]} />
            {val("ON-09") === "yes_add_names" && (
              <div className="flex flex-col gap-3">
                {meds.map((m, i) => (
                  <div key={`${m.name}-${i}`} className="flex items-center justify-between gap-2 rounded-sm border border-line p-3">
                    <span>{m.name} <span className="t-caption">· {m.type === "medicine" ? "Medicine" : "Supplement"}</span></span>
                    <button type="button" className="min-h-11 px-2 font-semibold text-brand" onClick={() => setMeds((x) => x.filter((_, j) => j !== i))}>Remove</button>
                  </div>
                ))}
                <Field label="Name"><input className={inputClass} value={medName} onChange={(e) => setMedName(e.target.value)} maxLength={120} /></Field>
                <Segmented label="Type" value={medType} onChange={setMedType} options={[{ value: "medicine", label: "Medicine" }, { value: "supplement", label: "Supplement" }]} />
                <QuestionField id="MD-04" value={medGroup} onChange={(v) => setMedGroup(v as string | null)} />
                <Button variant="secondary" disabled={!medName.trim()} onClick={() => { setMeds((x) => [...x, { name: medName.trim(), type: medType, med_group: medGroup ?? undefined }]); setMedName(""); setMedGroup(null); }}>Add to my record</Button>
              </div>
            )}
          </Card>
          <Card><QuestionField id={PERIOD_PROFILE_QUESTION} value={val(PERIOD_PROFILE_QUESTION)} onChange={set(PERIOD_PROFILE_QUESTION)} /></Card>
          {choiceOffered && <Card><QuestionField id={PERIOD_CHOICE_QUESTION} value={val(PERIOD_CHOICE_QUESTION)} onChange={set(PERIOD_CHOICE_QUESTION)} /></Card>}
          <Card><QuestionField id="ON-10" value={val("ON-10")} onChange={set("ON-10")} hide={["skip", "cycle_context"]} /></Card>
          <Card><QuestionField id="ON-14" value={val("ON-14")} onChange={set("ON-14")} /></Card>
        </>
      )}

      {step === 6 && (
        <>
          <QuestionField id="ON-16" value={val("ON-16")} onChange={set("ON-16")} optionFilter={(o) => o.value !== "whether_my_cycle_plays_a_part" || showPeriods} />
        </>
      )}

      {step === 7 && (
        <>
          <p>Pick up to 3. Each morning Bloat Buddy asks whether they happened yesterday. Only habits you follow can be compared later.</p>
          <p className="t-body-strong tabular" aria-live="polite">{followed.length}/3 chosen</p>
          {Object.entries(ACTIVITY_GROUP_LABELS).map(([group, name]) => (
            <div key={group} className="flex flex-col gap-2">
              <Label>{name}</Label>
              <div className="flex flex-wrap gap-2">
                {activities.filter((a) => a.group === group && (a.id !== "ACT-16" || showPeriods)).map((a) => {
                  const pro = PRO_ACTIVITY_IDS.has(a.id);
                  const on = followed.includes(a.id);
                  return pro ? (
                    <span key={a.id} className="inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-line bg-surface px-4 text-ink-muted">
                      <SIcon name="lock" size={16} />{a.label}<ProTag />
                    </span>
                  ) : (
                    <Chip key={a.id} selected={on} disabled={!on && followed.length >= 3} onClick={() => setFollowed((f) => (on ? f.filter((x) => x !== a.id) : f.length < 3 ? [...f, a.id] : f))}>{a.label}</Chip>
                  );
                })}
              </div>
            </div>
          ))}
        </>
      )}

      {step === 8 && (
        <ol className="flex flex-col gap-3">
          {HOW_BLOAT_WORKS.map((text, i) => (
            <Card as="li" key={i} className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-brand-tint font-display text-lg font-semibold">{i + 1}</span>
              <p>{i === 3 ? <>{text.replace(" For worrying symptoms, see When to get medical help.", "")} For worrying symptoms, see <Link href="/help" target="_blank">When to get medical help</Link>.</> : text}</p>
            </Card>
          ))}
        </ol>
      )}
      </StepSlide>

      <div className="mt-2 flex flex-col gap-[9px]">
        {step < 8 ? (
          <Button disabled={!canContinue} onClick={next}>Continue</Button>
        ) : (
          // The adapted Save button (owner, 9 Dec 2026): Saving, Saved only after the server answers, Retry, Check save status.
          <SaveButton state={save.state} error={save.error} describedBy="setup-save-status" savingLabel="Saving your answers…" onSave={finish}
            onCheck={async () => { const ok = await save.check(); if (ok.ok) { clearPre(); router.replace("/today"); } }}>Go to Today</SaveButton>
        )}
        {step === 8 && <SaveStatus quiet id="setup-save-status" state={save.state} error={save.error} />}
        {step > 0 && <Button variant="secondary" onClick={previous} disabled={save.saving}>Back</Button>}
      </div>
    </main>
  );
}

function StepBar({ step, count }: { step: number; count: number }) {
  const bar = useRef<HTMLElement>(null);
  const last = useRef(step);
  const scale = (n: number) => `scaleX(${(n + 1) / count})`;
  useLayoutEffect(() => {
    if (last.current !== step) choreo.fx(bar.current, [{ transform: scale(last.current) }, { transform: scale(step) }]);
    last.current = step;
  });
  return <div className="s-stepbar" aria-hidden><i ref={bar} style={{ transform: scale(step) }} /></div>;
}

function StepSlide({ step, children }: { step: number; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const last = useRef<number | null>(null);
  useLayoutEffect(() => {
    const from = last.current;
    last.current = step;
    if (from === null || from === step) { if (from === null) choreo.fade(el.current); return; }
    const d = from < step ? 1 : -1;
    choreo.fx(el.current, [{ transform: `translateX(${d * 26}px)`, opacity: 0 }, { transform: "none", opacity: 1 }]);
  }, [step]);
  return <div ref={el} className="flex flex-col gap-6">{children}</div>;
}
