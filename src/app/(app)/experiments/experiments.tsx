"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Caption, Card, Field, Label, SaveStatus, Sheet, inputClass } from "@/components/ui";
import { QuestionField } from "@/components/question";
import { ProScreen } from "@/components/pro";
import { useLoad, useSave } from "@/lib/client/hooks";
import { sheetsSettled } from "@/lib/client/nav";
import { question } from "@/lib/registry";

type Offer = { key: string; name: string; type: string; offered: boolean; reason: string | null; instruction: string; source: string; warning?: string | null; swap?: string };
type Data = {
  active: null | { id: string; name: string; phase: string; day: number; of: number };
  prior_confirmed_days: number; prior_needed: number; habit: Offer[]; observation: Offer[]; swaps_retired: string;
  past: Array<{ id: string; name: string; phase: string; started_on: string }>; helpline: string | null; stop_line: string;
};
const PLAN_MAX = 200;

// Screens 31 and 32: choose an experiment. Food swap programmes take no new starts (v4.6 amendment);
// in their place the person chooses something to observe and writes their own plan.
export function Experiments() {
  const router = useRouter();
  const load = useLoad<Data>("/v1/experiments");
  const [pick, setPick] = useState<Offer | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [plan, setPlan] = useState("");
  const start = useSave<{ experiment: { id: string } }>();
  const observe = useSave<{ experiment: { id: string } }>();
  // Close the sheet and let it tidy its history step first, so Back from the new experiment returns here.
  const open = async (id: string) => { setPick(null); await sheetsSettled(); router.push(`/experiments/${id}`); };

  return (
    <ProScreen title="Experiments" back="/insights" load={load}>
      {(d) => {
        const ready = d.prior_confirmed_days >= d.prior_needed;
        const row = (o: Offer) => (
          <Card as="li" key={o.key} className="flex flex-col gap-2">
            <p className="t-body-strong">{o.name}</p>
            <p>{o.instruction}</p>
            <Caption>7 days · Source: {o.source}</Caption>
            {o.warning && <Caption>{o.warning}</Caption>}
            {o.offered ? <Button variant="secondary" disabled={!!d.active || !ready} onClick={() => { start.reset(); setPick(o); }}>Choose</Button> : <Caption>{o.reason}</Caption>}
          </Card>
        );
        return (
          <>
            <Caption>One experiment at a time. Check with your doctor before changing your diet. {d.stop_line}. <Link href="/help">When to get medical help</Link></Caption>
            {d.active && (
              <Card className="flex flex-col gap-2 bg-brand-tint">
                <Label>Running now</Label>
                <p className="t-body-strong">{d.active.name}</p>
                <Caption>{d.active.phase === "PAUSED" ? "Paused" : d.active.phase === "ADDING_BACK" ? `Adding back, day ${d.active.day} of ${d.active.of}` : `Day ${d.active.day} of ${d.active.of}`}</Caption>
                <Link href={`/experiments/${d.active.id}`} className="font-semibold">Open</Link>
              </Card>
            )}
            {!ready && !d.active && <Card><p>Log normally for a few more days first.</p><Caption>An experiment needs 4 confirmed days in the week before it starts. You have {d.prior_confirmed_days}.</Caption></Card>}

            <section className="flex flex-col gap-2" aria-labelledby="habit">
              <Label id="habit">Habit experiments</Label>
              <ul className="flex flex-col gap-3">{d.habit.map(row)}</ul>
            </section>

            <section className="flex flex-col gap-3" aria-labelledby="observe">
              <Label id="observe">Your own observation</Label>
              <Caption>Choose one thing to notice for 7 days and write your plan in your own words. Bloat Buddy doesn&apos;t tell you what to change. Each day it asks whether you did it. {d.swaps_retired}</Caption>
              <Card className="flex flex-col gap-3">
                <QuestionField id="OB-01" value={focus} onChange={(v) => setFocus(v as string | null)} />
                <Field label={question("OB-02").prompt} hint={`${plan.length}/${PLAN_MAX}`}>
                  <textarea className={`${inputClass} min-h-20`} maxLength={PLAN_MAX} value={plan} onChange={(e) => setPlan(e.target.value)} />
                </Field>
                <Caption>Private: only you see your plan. It is never analysed.</Caption>
                {observe.error && observe.error.code !== "NETWORK" && <p role="alert" className="t-caption text-ink">{observe.error.message}</p>}
                {observe.state === "unknown" && <SaveStatus state="unknown" error={observe.error} onCheck={async () => { const r = await observe.check(); if (r.ok && r.value) await open(r.value.experiment.id); }} />}
                <Button variant="secondary" disabled={!!d.active || !ready || !focus || !plan.trim() || observe.saving} onClick={async () => {
                  const out = await observe.run("POST", "/v1/experiments", { key: `observe_${focus}`, plan_text: plan.trim() });
                  if (out) await open(out.experiment.id);
                }}>{observe.saving ? "Starting…" : "Start today"}</Button>
              </Card>
            </section>

            {d.past.length > 0 && (
              <section className="flex flex-col gap-2" aria-labelledby="past">
                <Label id="past">Finished</Label>
                <Card className="px-4 py-1"><ul>{d.past.map((p) => <li key={p.id} className="border-b border-line last:border-0"><Link href={`/experiments/${p.id}`} className="flex min-h-12 items-center justify-between text-ink no-underline"><span className="font-semibold">{p.name}</span><span className="t-caption">{p.phase === "COMPLETED" ? "Result" : "Ended early"}</span></Link></li>)}</ul></Card>
              </section>
            )}

            <Sheet open={!!pick} onOpenChange={(o) => { if (!o) setPick(null); }} title={pick?.name ?? ""}>
              <p>{pick?.instruction}</p>
              {pick?.warning && <p className="font-semibold">{pick.warning}</p>}
              <Caption>{d.stop_line}. You can end it at any time. Each day Bloat Buddy asks whether you did it.</Caption>
              {start.error && start.error.code !== "NETWORK" && <p role="alert" className="t-caption text-ink">{start.error.message}</p>}
              {start.state === "unknown" && <SaveStatus state="unknown" error={start.error} onCheck={async () => { const r = await start.check(); if (r.ok && r.value) await open(r.value.experiment.id); }} />}
              <Button disabled={start.saving} onClick={async () => {
                const out = await start.run("POST", "/v1/experiments", { key: pick!.key });
                if (out) await open(out.experiment.id);
              }}>{start.saving ? "Starting…" : "Start today"}</Button>
            </Sheet>

          </>
        );
      }}
    </ProScreen>
  );
}
