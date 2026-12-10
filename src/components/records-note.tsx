"use client";
import Link from "next/link";
import { Info } from "lucide-react";
import { HELP_LINK_TEXT } from "@/lib/wording";

export type RecordsNoteData = { days: number; window: number; count_sentence: string; general: string };

/**
 * The records note (D47, 10 Dec 2026): a plain count of the person's own records and one general
 * sentence, the same for everyone whatever the count. It replaced the doctor line, which recommended
 * seeing a doctor above 13 of 30 days. Never a pop-up, never on Today.
 */
export function RecordsNoteBox({ note, report = false }: { note: RecordsNoteData; report?: boolean }) {
  return (
    <aside aria-label="Your records" data-testid="records-note" className="flex gap-3 rounded-[20px] bg-subtle p-4 md:p-5">
      <Info size={20} strokeWidth={1.9} className="mt-0.5 shrink-0 text-ink-muted" aria-hidden />
      <div className="flex min-w-0 flex-col gap-2">
        <p className="font-semibold">{note.count_sentence}</p>
        <p className="t-caption text-ink">{note.general} <Link href="/help">{HELP_LINK_TEXT}</Link></p>
        {report && <Link href="/doctor" className="w-fit font-semibold text-brand-text no-underline hover:underline">Make a doctor report</Link>}
      </div>
    </aside>
  );
}
