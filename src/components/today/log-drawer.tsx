"use client";

import Link from "next/link";
import { sheetsSettled } from "@/lib/client/nav";
import { useState } from "react";
import { Droplets } from "lucide-react";
import { m } from "motion/react";
import { CatTile, type Cat } from "@/components/cat";
import { Button, ErrorState, Loading, SaveStatus } from "@/components/ui";
import { useLoad, useSave } from "@/lib/client/hooks";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { notifyDiarySave, savesConfirmedInline, type LogKind } from "@/lib/client/diary-log";
import { savedToast } from "@/lib/client/feedback";
import { addDays, formatDate, isDate } from "@/lib/time";
import { SELECTION_SPRING } from "@/lib/motion";
import { LogSurface, SharedLogSurface } from "./log-surface";
import { BowelSheet, ExerciseSheet, ActivitySheet } from "./activity";
import { LogBloatingSheet, OngoingSheet, EndSheet, StillHappeningSheet } from "./bloating";
import { MealSheet } from "./meal";
import type { State } from "./types";

export function LogDrawer({ kind, date, seed, close }: { kind: LogKind; date: string | null; seed?: State; close: () => void }) {
  const [step, setStep] = useState(kind);
  const session = useLoad<State>("/v1/me/state");
  // Today passes what it shows, so the asked-for sheet opens at once; the fresh copy replaces it when it arrives.
  const state = session.data ?? seed ?? null;
  const today = state?.today.date;
  const past = date && isDate(date) && today && date < today && date >= addDays(today, -3650) ? date : null;
  const context = useLoad<{ date: string; entry_zone: string }>(past ? `/v1/days/${past}` : null);
  const none = useSave();
  const reduced = useReduceMotion();
  const entryDay = past && context.data?.date === past ? { date: past, zone: context.data.entry_zone } : undefined;
  const ep = state?.open_episode;
  const activeStep = (step === "ongoing" || step === "strength") && !ep ? "choose" : step;
  const dismiss = (open: boolean) => { if (!open) close(); };

  function saved(message?: string, id?: string) {
    if (message && (past || !savesConfirmedInline())) savedToast(message);
    if (today) notifyDiarySave({ date: past ?? today, id });
    session.reload();
  }

  const options: Array<[Cat, string, LogKind]> = [
    ["bloat", !past && ep ? "Bloating now" : !past && state?.today.episodes ? "I feel bloated again" : "Bloating", !past && ep ? "ongoing" : "log"],
    ["meal", "Meal", "meal"], ["move", "Activity", "activity"],
  ];
  const off = new Set(state?.unavailable ?? []);
  if (state?.plan === "pro") {
    options.push(["bowel", "Bowel movement", "bowel"]);
    if (!off.has("exercise_log")) options.push(["move", "Exercise", "exercise"]);
  }
  const periodHref = past ? `/periods?date=${past}` : "/periods";
  const resolved = state?.onboarded && (!past || entryDay);
  const formProps = state && { state, entryDay, open: true, onOpenChange: dismiss, onSaved: () => saved() };

  return <SharedLogSurface date={state && past ? `Log date · ${formatDate(past, state.profile.date_format)}` : undefined}
    step={activeStep} close={dismiss}>
    {!resolved || !formProps || !state ? (
      <LogSurface open onOpenChange={dismiss} title="What do you want to log?">
        {session.error ? <ErrorState error={session.error} onRetry={session.reload} /> :
          context.error ? <ErrorState error={context.error} onRetry={context.reload} /> :
          state && !state.onboarded ? <Link href="/setup" onClick={close}>Finish setup to log</Link> : <Loading />}
      </LogSurface>
    ) : activeStep === "choose" ? (
      <LogSurface open onOpenChange={dismiss} busy={none.saving} title="What do you want to log?">
        <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
          {options.map(([cat, label, next], index) => <m.button data-motion-press key={label} type="button" onClick={() => setStep(next)}
            initial={reduced ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ ...SELECTION_SPRING, delay: reduced ? 0 : index * .035 }}
            whileTap={reduced ? undefined : { scale: .97 }}
            className="flex min-h-16 min-w-0 select-none items-center gap-2 rounded-md border border-line bg-subtle p-3 text-left font-semibold text-ink hover:border-control hover:bg-surface">
            <CatTile cat={cat} />{label}
          </m.button>)}
          {state.periods_available && <Link href={periodHref} onNavigate={event => {
            event.preventDefault();
            if (none.saving) return;
            close();
            void sheetsSettled().then(() => window.location.assign(new URL(periodHref, window.location.origin)));
          }} data-press
            className="flex min-h-16 min-w-0 items-center gap-2 rounded-md border border-line bg-subtle p-3 font-semibold text-ink no-underline">
            <span className="grid size-11 shrink-0 place-items-center rounded-sm bg-pattern-tint text-pattern"><Droplets size={20} aria-hidden /></span>Period
          </Link>}
        </div>
        {!past && !ep && !state.today.provisional_zero && state.today.episodes === 0 && <>
          <Button disabled={none.saving || none.state === "unknown"} variant="secondary" onClick={async () => {
            if (await none.run("POST", `/v1/days/${today}/no-bloating-so-far`)) { saved("Noted: no bloating so far today."); close(); }
          }}>No bloating so far today</Button>
          <SaveStatus state={none.state} error={none.error} onCheck={async () => {
            if ((await none.check()).ok) { saved("Noted: no bloating so far today."); close(); }
          }} />
        </>}
      </LogSurface>
    ) : activeStep === "log" ? <LogBloatingSheet {...formProps} onSaved={id => saved("Bloating saved.", id)} />
      : activeStep === "ongoing" ? <OngoingSheet {...formProps} onEnd={earlier => setStep(earlier ? "end-earlier" : "end")} />
      : activeStep === "strength" ? <OngoingSheet {...formProps} direct onSaved={() => saved("Strength saved.")} onEnd={earlier => setStep(earlier ? "end-earlier" : "end")} />
      : activeStep === "end" || activeStep === "end-earlier" ? <EndSheet {...formProps} earlier={activeStep === "end-earlier"} />
      : activeStep === "still" ? <StillHappeningSheet {...formProps} onEnd={() => setStep("end-earlier")} />
      : activeStep === "meal" ? <MealSheet {...formProps} onSaved={saved} />
      : activeStep === "activity" ? <ActivitySheet {...formProps} onSaved={id => saved("Activity saved.", id)} onExercise={() => setStep("exercise")} />
      : activeStep === "exercise" ? <ExerciseSheet {...formProps} onSaved={id => saved("Exercise saved.", id)} />
      : <BowelSheet {...formProps} onSaved={id => saved("Bowel movement saved.", id)} />}
  </SharedLogSurface>;
}
