"use client";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { Button, Caption, Card, Chip, DrawnCheck, ErrorState, Loading, SaveStatus, Screen, Segmented, StrengthScale } from "@/components/ui";
import { Ring, SIcon } from "@/components/silver/art";
import type { IconName } from "@/lib/silver/art";
import { SaveButton } from "@/components/save-button";
import { QuestionField } from "@/components/question";
import { useLoad, useSave } from "@/lib/client/hooks";
import { activity, question, tagLabel } from "@/lib/registry";
import { formatClock, formatDate, formatLongDate } from "@/lib/time";
import type { State } from "@/components/today/types";
import { motion as silver } from "@/lib/silver/motion";

type Day = {
  date: string; today: string; highest_logged: number | null; date_format: "MM/DD" | "DD/MM"; zone: string; units: "us" | "metric";
  review: null | { worst: number | null; cannot_remember: boolean };
  episodes?: Array<{ id: string; started_at: string; samples: Array<{ strength: number }> }>;
  meals?: Array<{ id: string; eaten_at: string; time_precision: string; dish_text: string }>;
  exercise?: Array<{ id: string; started_at: string; minutes: number }>;
  bowel?: Array<{ id: string; occurred_at: string }>;
};

/** The reference's "Here's what you logged yesterday" list: read-only, oldest first, from the day's own records. */
function LoggedList({ d }: { d: Day }) {
  const rows: Array<{ id: string; at: string | null; icon: IconName; text: string }> = [
    ...(d.meals ?? []).map((m) => ({ id: m.id, at: m.time_precision === "unknown" ? null : m.eaten_at, icon: "meal" as const, text: m.dish_text })),
    ...(d.episodes ?? []).map((e) => ({ id: e.id, at: e.started_at, icon: "balloon" as const, text: `Bloating${e.samples.length ? ` · ${Math.max(...e.samples.map((x) => x.strength))}/10` : ""}` })),
    ...(d.exercise ?? []).map((x) => ({ id: x.id, at: x.started_at, icon: "exercise" as const, text: `Exercise · ${x.minutes} min` })),
    ...(d.bowel ?? []).map((b) => ({ id: b.id, at: b.occurred_at, icon: "bowel" as const, text: "Bowel movement" })),
  ].sort((a, b) => (a.at ?? "\uffff").localeCompare(b.at ?? "\uffff"));
  if (!rows.length) return <p className="s-lead">Nothing was logged that day. You can still answer for the whole day.</p>;
  return (
    <>
      <p className="s-lead">Here&apos;s what you logged that day.</p>
      <ul aria-label="What you logged">
        {rows.map((r) => (
          <li key={r.id}><div className="s-trow"><span className="s-row"><SIcon name={r.icon} size={18} /><span>{r.text}</span></span><small>{r.at ? formatClock(Date.parse(r.at), d.zone, d.units) : "Time not recorded"}</small></div></li>
        ))}
      </ul>
    </>
  );
}
type Result = { status: string; score: number | null; highest_logged: number | null; conflict_reason: string | null };
type YNN = "yes" | "no" | "not_sure";
const YES_NO = [{ value: "yes" as const, label: "Yes" }, { value: "no" as const, label: "No" }, { value: "not_sure" as const, label: "Not sure" }];

const STATUS: Record<string, { title: string; text: string }> = {
  CONFIRMED: { title: "Confirmed", text: "This is your Bloat Score for the day." },
  LATE: { title: "Saved as late", text: "It was entered after the review window, so it shows in History and the 7-day average but is left out of comparisons." },
  PROVISIONAL: { title: "Provisional", text: "Without a number for the whole day, this day has no confirmed score. You can come back to it from History." },
  CONFLICT: { title: "Check this day", text: "Your answer is lower than a strength you logged that day. Open the day to correct whichever is wrong." },
};

// Screen 25: the morning review sets the Bloat Score. "Mostly" is a fine answer.
export function Review({ date }: { date: string }) {
  const day = useLoad<Day>(`/v1/days/${date}`);
  const st = useLoad<State>("/v1/me/state");
  const [step, setStep] = useState(1);
  const [worst, setWorst] = useState<number | "i_cannot_remember" | null>(null);
  const [whole, setWhole] = useState<string | null>(null); // DY-02 is never pre-selected
  const [coverage, setCoverage] = useState<string | null>(null);
  const [impact, setImpact] = useState<string | null>(null);
  const [habits, setHabits] = useState<Record<string, YNN>>({});
  const [bowel, setBowel] = useState<string | null>(null);
  const [watched, setWatched] = useState<Record<string, YNN>>({});
  const [xp, setXp] = useState<"yes" | "partly" | "no" | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const save = useSave<Result>();
  // The reference's step motion: the bar grows from the old step to the new one, and the new step slides in 26px from
  // the side it comes from (forward from the right, back from the left), 220ms. The first step's rows rise 30ms apart
  // when they first appear, as the reference's review rows do. Reduce motion turns all of it off (the choreographer).
  const bar = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const shown = useRef<number | null>(null);
  const ready = !!day.data && !!st.data && !result;
  useLayoutEffect(() => {
    if (!ready) return;
    const old = shown.current;
    shown.current = step;
    if (old === null) { silver.stagger(host.current?.querySelectorAll(".s-trow") ?? []); return; }
    if (old === step) return;
    silver.fx(bar.current, [{ transform: `scaleX(${old / 3})` }, { transform: `scaleX(${step / 3})` }]);
    const side = old < step ? 1 : -1;
    silver.fx(host.current, [{ transform: `translateX(${side * 26}px)`, opacity: 0 }, { transform: "none", opacity: 1 }]);
  }, [ready, step]);
  // The confirmed view fades in over 160ms as the reference's showConfirmed() does; the ring and tick then draw.
  const done = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (result) silver.fade(done.current, 160); }, [result]);

  if ((day.loading && !day.data) || (st.loading && !st.data)) return <Screen title="Review" back="/today"><Loading /></Screen>;
  if (day.error && !day.data) return <Screen title="Review" back="/today"><ErrorState error={day.error} onRetry={day.reload} /></Screen>;
  if (!day.data || !st.data) return null;
  const d = day.data; const s = st.data;
  const pro = s.plan === "pro";
  const dateLabel = formatDate(date, d.date_format);
  const prompt = (id: string) => question(id).prompt.replace("[date]", dateLabel);
  const keepEye = pro && s.profile.logging_mode === "keep_an_eye";
  const running = pro && s.pro?.experiment && s.pro.experiment.phase !== "PAUSED" ? s.pro.experiment : null;

  async function finish() {
    const body: Record<string, unknown> = { worst, whole_day: whole };
    if (coverage) body.food_coverage = coverage;
    if (Object.keys(habits).length) body.habits = habits;
    if (impact) body.weekly_impact = impact;
    if (pro && bowel) body.bowel_coverage = bowel;
    if (keepEye && Object.keys(watched).length) body.watched = watched;
    if (running && xp) body.experiment_answer = xp;
    const out = await save.run("PUT", `/v1/days/${date}/review`, body);
    if (out) setResult(out);
  }

  if (result) {
    const info = STATUS[result.status] ?? STATUS.PROVISIONAL!;
    // The reference's confirmed view: the ring draws to the score (580ms) and the number fades in after it.
    const scored = result.score !== null && (result.status === "CONFIRMED" || result.status === "LATE");
    return (
      <main className="s-page">
        <header className="s-phead"><div><h1>Morning review</h1><small>{formatLongDate(date, d.date_format)}</small></div></header>
        <div ref={done} className="s-center" role="status">
          <p className="s-lead">{scored ? "Confirmed Bloat Score" : "No confirmed score"}</p>
          <Ring value={scored ? result.score : "–"} percent={scored ? result.score! / 10 : 0} label={scored ? `Bloat Score ${result.score} out of 10` : "No confirmed score"} />
          <h2 className="s-h4">{info.title}</h2>
          <div className="s-status mt-2 justify-center"><DrawnCheck size={16} />Saved</div>
          <div className="s-card mt-6 text-left"><p>{info.text}</p></div>
          {result.status === "CONFLICT" && <Link className="s-mainbtn s-white mt-6" href={`/day/${date}`}>Open this day</Link>}
          <Link href="/today" className="s-mainbtn s-black mt-6">Back to Today</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="s-page s-review">
      <header className="s-phead"><div><h1>Morning review</h1><small>{formatLongDate(date, d.date_format)} · Step {step} of 3</small></div></header>
      <div className="s-stepbar" aria-hidden="true"><i ref={bar} style={{ transform: `scaleX(${step / 3})` }} /></div>
      <div key={step} ref={host} className="flex flex-col gap-[13px]">

      {step === 1 && (
        <>
          <div><LoggedList d={d} /></div>
          <Card className="flex flex-col gap-3">
            <p className="t-body-strong">{prompt("DY-01")}</p>
            {d.highest_logged !== null && <Caption>You logged up to {d.highest_logged} that day.</Caption>}
            <StrengthScale name="Strongest bloating, 0 to 10" min={0} value={typeof worst === "number" ? worst : null} onChange={setWorst} />
            <Chip role="radio" selected={worst === "i_cannot_remember"} onClick={() => setWorst("i_cannot_remember")}>I can&apos;t remember</Chip>
          </Card>
          <Card className="flex flex-col gap-3">
            <p className="t-body-strong">{prompt("DY-02")}</p>
            <QuestionField id="DY-02" value={whole} onChange={(v) => setWhole(v as string | null)} showPrompt={false} />
          </Card>
          <Button disabled={worst === null || whole === null} onClick={() => setStep(2)}>Continue</Button>
          {(worst === null || whole === null) && <Caption>Answer both questions to continue.</Caption>}
        </>
      )}

      {step === 2 && (
        <>
          <Card className="flex flex-col gap-3">
            <p className="t-body-strong">{prompt("DY-03")}</p>
            <QuestionField id="DY-03" value={coverage} onChange={(v) => setCoverage(v as string | null)} showPrompt={false} />
            <Caption>&quot;Mostly&quot; is a fine answer. Leave it blank to skip.</Caption>
          </Card>
          {s.weekly_impact_due && (
            <Card className="flex flex-col gap-3">
              <QuestionField id="WK-01" value={impact} onChange={(v) => setImpact(v as string | null)} hide={["skip"]} />
              <Caption>Asked once a week, about last week.</Caption>
            </Card>
          )}
          <Button onClick={() => setStep(3)}>Continue</Button>
          <Button variant="quiet" onClick={() => setStep(1)}>Back</Button>
        </>
      )}

      {step === 3 && (
        <>
          {s.followed.length === 0 && !pro && <Card><Caption>You don&apos;t follow any habits yet. Choose up to 3 in You to be asked about them here.</Caption></Card>}
          {s.followed.map((id) => (
            <Card key={id} className="flex flex-col gap-2">
              <p className="t-body-strong">{question("DY-04").prompt.replace("[selected activity]", `"${activity(id)?.label ?? id}"`).replace("[date]", dateLabel)}</p>
              <Segmented label={activity(id)?.label ?? id} value={habits[id] ?? null} onChange={(v) => setHabits((h) => ({ ...h, [id]: v }))} options={YES_NO} />
            </Card>
          ))}
          {pro && (
            <Card className="flex flex-col gap-2">
              <p className="t-body-strong">{prompt("BW-08")}</p>
              <QuestionField id="BW-08" value={bowel} onChange={(v) => setBowel(v as string | null)} showPrompt={false} />
            </Card>
          )}
          {running && (
            <Card className="flex flex-col gap-2">
              <p className="t-body-strong">Did you do &quot;{running.name}&quot; on {dateLabel}?</p>
              <Segmented label="Experiment" value={xp} onChange={setXp} options={[{ value: "yes", label: "Yes" }, { value: "partly", label: "Partly" }, { value: "no", label: "No" }]} />
            </Card>
          )}
          {keepEye && s.profile.watched_groups.length > 0 && (
            <Card className="flex flex-col gap-3">
              <p className="t-body-strong">{question("KM-02").prompt}</p>
              {s.profile.watched_groups.map((g) => (
                <div key={g} className="flex flex-col gap-2">
                  <p>{tagLabel(g)}</p>
                  <Segmented label={tagLabel(g)} value={watched[g] ?? null} onChange={(v) => setWatched((w) => ({ ...w, [g]: v }))} options={YES_NO} />
                </div>
              ))}
            </Card>
          )}
          <Caption>Anything you leave blank stays unknown. It is never saved as &quot;No&quot;.</Caption>
          {/* Full redesign (9 Dec 2026): the same Save button as the logging sheets (adapted 21st.dev Loading Button):
              it stays in place, shows working and done, ignores a second tap, reads Retry after a failure and offers
              Check save status when the reply was lost. The review screen appears only after the server's reply. */}
          <SaveStatus quiet id="review-save-status" state={save.state} error={save.error} />
          <SaveButton state={save.state} error={save.error} onSave={finish} describedBy="review-save-status"
            onCheck={async () => { const r = await save.check(); if (r.value) setResult(r.value); }}>Finish</SaveButton>
          <Button variant="quiet" onClick={() => setStep(2)}>Back</Button>
        </>
      )}
      </div>
    </main>
  );
}
