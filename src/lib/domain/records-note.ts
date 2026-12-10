// The records note (D47, owner's decision of 10 Dec 2026). It replaced the "doctor line", which
// recommended seeing a doctor once bloating was logged on 13 or more of the last 30 days and added a
// cancer sentence for people aged 50+ who said they have ovaries. Both recommendations were removed.
// What stays: a plain count of the person's own records and one general sentence. Shown to everyone,
// whatever the count, so the count never triggers advice. Free for everyone.
import { doctorLine } from "../registry";
import { PROFESSIONAL_ATTENTION, recordsCountSentence } from "../wording";

export type RecordsNote = { days: number; window: number; count_sentence: string; general: string };

export function buildRecordsNote(bloatingDays: number): RecordsNote {
  const window = doctorLine.window_days;
  return { days: bloatingDays, window, count_sentence: recordsCountSentence(bloatingDays, window), general: PROFESSIONAL_ATTENTION };
}
