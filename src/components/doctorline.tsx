"use client";
import Link from "next/link";
import { Info } from "lucide-react";
import { Caption, SaveStatus } from "./ui";
import { useSave } from "@/lib/client/hooks";

export type DoctorLineData = { show: boolean; days: number; window: number; sentence: string; ovarianSentence: string | null; shortened: boolean; source: string; sourceUrl: string };

/** The doctor line: a quiet line based on the NHS bloating page, labelled "Adapted from NHS, Bloating". Never a pop-up, never on Today. */
export function DoctorLineBox({ line, onChanged, report = false }: { line: DoctorLineData; onChanged?: () => void; report?: boolean }) {
  const save = useSave();
  return (
    <aside aria-label="A note from the NHS" className="flex gap-3 rounded-[20px] bg-subtle p-4 md:p-5">
      <Info size={20} strokeWidth={1.9} className="mt-0.5 shrink-0 text-ink-muted" aria-hidden />
      <div className="flex min-w-0 flex-col gap-2">
      <p className="font-semibold">{line.sentence}</p>
      {!line.shortened && (
        <>
          {line.ovarianSentence && <p>{line.ovarianSentence}</p>}
          <Caption>You logged bloating on {line.days} of the last {line.window} days. {line.source} · <Link href="/help">When to get medical help</Link></Caption>
          {onChanged && (
            <button type="button" className="min-h-11 w-fit text-left text-[0.8125rem] font-semibold text-brand underline" disabled={save.saving}
              onClick={async () => { const ok = await save.run("POST", "/v1/nudges/doctor/response", { response: "i_ve_spoken_to_a_doctor_about_this" }); if (ok) onChanged(); }}>
              I&apos;ve spoken to a doctor about this
            </button>
          )}
          {onChanged && <SaveStatus state={save.state === "saved" ? "idle" : save.state} error={save.error} onCheck={async () => { if ((await save.check()).ok) onChanged(); }} />}
          {report && <Link href="/doctor" className="w-fit font-semibold text-brand-text no-underline hover:underline">Make a doctor report</Link>}
        </>
      )}
      </div>
    </aside>
  );
}
