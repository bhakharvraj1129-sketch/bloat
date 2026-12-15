"use client";
import Link from "next/link";
import { SIcon } from "@/components/silver/art";
import { HELP_LINK_TEXT } from "@/lib/wording";

export type RecordsNoteData = { days: number; window: number; count_sentence: string; general: string };

/**
 * The records note (D47, 10 Dec 2026): a plain count of the person's own records and one general
 * sentence, the same for everyone whatever the count. It replaced the doctor line, which recommended
 * seeing a doctor above 13 of 30 days. Never a pop-up, never on Today.
 */
export function RecordsNoteBox({ note, report = false }: { note: RecordsNoteData; report?: boolean }) {
  return (
    <aside aria-label="Your records" data-testid="records-note" className="s-card s-note">
      <SIcon name="info" size={19} />
      <div>
        <h4>{note.count_sentence}</h4>
        <p>{note.general} <Link href="/help">{HELP_LINK_TEXT}</Link></p>
        {report && <Link href="/doctor" className="s-plainlink">Make a doctor report</Link>}
      </div>
    </aside>
  );
}
