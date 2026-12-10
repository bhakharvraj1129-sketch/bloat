// Fixed wording. These sentences come from the plan (A01, A14, A15, A17, 0.3, 0.4) and are never
// rewritten by code or AI. The medical-help text adapts public sector information for the US, Canada
// and India (for example "pass gas", "urgent care", the local emergency number) and keeps every warning
// sign. Licence (checked 10 Dec 2026, docs/upgrade-2026-12/help-page-provenance.md): adapted content
// carries the Open Government Licence v3.0 attribution with a link to the licence, and must not be
// attributed to, or name, its original publisher as the source (that publisher's terms, 3.6(b)), nor
// suggest any endorsement (3.11). It is never claimed to be an exact quote.
import { emergencyNumber } from "./registry";
import type { HalvesState } from "./balloons";

export const CONSENT_VERSION = "2026-11-27";
/** Required consents whose wording changed: a grant older than this version is confirmed again once (D33). */
export const CONSENT_RECONFIRM: Record<"health_data" | "wellness_ack", string> = { health_data: "2026-11-27", wellness_ack: "2026-11-27" };
export const HELP_PAGE_VERSION = "nhs-bloating-2026-11-07";
/** The attribution the Open Government Licence v3.0 sets out, shown with a link to the licence. */
export const OGL_ATTRIBUTION = "Contains public sector information licensed under the Open Government Licence v3.0.";
export const OGL_LINK_TEXT = "Open Government Licence v3.0";
export const OGL_URL = "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/";

export const INTENDED_USE =
  "Bloat Buddy is a general wellness app for adults. It lets people record bloating, meals, bowel movements, exercise and daily habits, and shows patterns in their own records. Bloat Buddy does not diagnose, treat, cure, mitigate or prevent any disease or condition, does not give medical advice, and is not for emergencies.";

export const TAGLINE = "Track your bloating. Spot your possible triggers. Bring real data to your doctor.";

export const COMPARISON_LINE = "This is a difference in your records, not a medical measure.";
export const TRIGGERS_FOOTER = "These are patterns in your own records, not proof of a cause.";
// P2 factor comparisons (behind BLOAT_EXPLORATORY_PATTERNS; not shown until the owner approves, D54).
export const FACTOR_PATTERNS_NOTE = "These compare your Bloat Score on days with and without each record. They don't show that one leads to the other: a bowel movement or a night's sleep can follow bloating as well as come before it.";
export const BOWEL_CONFLICT_NOTE = "On these days your review and your bowel records don't match, so they're left out. Change either one to include the day.";

// ---- Balloons on Possible triggers (owner's choice, 29 Nov 2026). Labels only: every number comes from the server.
export const BALLOON = {
  with: "With it",
  without: "Without",
  worth: "Worth watching",
  noClear: "No clear difference",
  suspected: "You suspected this",
  previous: "Previous item",
  next: "Next item",
  noAverage: "No average",
  withIt: "with it",
  hidden: "Charts are hidden in You. Every number is still here.",
  tableCaption: "Average Bloat Score with and without each item",
  tableHead: ["Item", "With it", "Days with", "Without", "Days without", "Difference", "Both halves"],
  worthEmpty: "Nothing here yet. An item appears when its average differs by 1 point or more and points the same way in both halves of the period.",
} as const;

/** The halves check, in a few words for the card and as a full sentence for the table and text view. */
export const HALVES_SHORT: Record<HalvesState, string> = {
  same: "Same in both halves", differ: "Halves differ", one_zero: "No difference in one half", both_zero: "No difference in either half", unavailable: "One half is short of days",
};
export const HALVES_SENTENCE: Record<HalvesState, string> = {
  same: "Both halves point the same way.", differ: "The halves point different ways.", one_zero: "One half shows no difference.",
  both_zero: "Neither half shows a difference.", unavailable: "Not enough days in one of the halves.",
};

export const balloonPosition = (n: number, total: number, label: string) => `${n} of ${total}: ${label}`;
export const usuallyWithLabel = (other: string) => `Usually with ${other.charAt(0).toLowerCase()}${other.slice(1)}`;
export const daysWord = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

/** Before anything is compared. Reaching the fewest days is not a promise: each item needs days on both sides. */
export function waitingText(confirmed: number, needed: number): string {
  const each = needed / 2;
  return confirmed >= needed
    ? `Each item still needs ${each} confirmed days with it and ${each} without. The list below shows what each one is short of.`
    : `Each item needs ${each} confirmed days with it and ${each} without, so ${needed} is the fewest possible, not a promise.`;
}

/** What one item is still short of, from the server's counts. */
export function needText(i: { state: string; with_days: number; without_days: number; needed_with: number; needed_without: number }): string {
  if (i.state === "NEEDS_CORRECTION") return "Waiting for a day to be corrected.";
  if (i.state === "NO_ELIGIBLE_DATA") return "No usable days yet. A usable day has a confirmed score and a clear yes or no for this.";
  if (i.state === "ONE_GROUP_ONLY") return i.with_days ? `${i.with_days} days with it, none without. Your records can't compare it yet.` : `${i.without_days} days without it, none with.`;
  const parts = [];
  if (i.needed_with) parts.push(`${i.needed_with} more ${i.needed_with === 1 ? "day" : "days"} with it`);
  if (i.needed_without) parts.push(`${i.needed_without} more ${i.needed_without === 1 ? "day" : "days"} without it`);
  return `${parts.join(" and ")} needed. So far: ${i.with_days} with, ${i.without_days} without.`;
}
export const MEDICINE_LINE = "This is a difference in your records, not proof the medicine caused it.";
export const AI_FIXED_TEXT =
  "These are foods often linked to gas or bloating (sources: NIH, NHS). AI suggestion, may be wrong. Mark each one.";
export const AI_PAUSED_MESSAGE = "The ingredient check is paused right now. Your meal is saved.";
export const AI_LIMITED_MESSAGE = "Your meal is saved. Add ingredients yourself, or try the check again later.";
export const FOLLOWED_ONLY_NOTE = "You can compare the 3 habits you follow. Follow a habit to start comparing it.";
export const KIWI_WARNING = "Don't try this if you're allergic to kiwi";
export const STOP_IF_WORSE = "Stop if you feel worse";
export const DOWNLOAD_NOTE = "Downloaded copies can't be recalled.";
// Deleting an account removes kept photos first, then the account. A failure from the photo step on
// (the server answers 500 or more) leaves the account and diary in place, but kept photos removed before
// the failure stay removed. Owner's wording, 24 Nov 2026 (was decision D20).
export const DELETE_UNFINISHED =
  "We couldn't finish deleting your account. Your account and diary are still available, but some saved meal photos may already have been deleted. Try again to finish.";
// The server refused before anything was removed (an answer below 500).
export const DELETE_REFUSED = "That didn't work. Nothing was deleted. Try again.";

export const HOW_BLOAT_WORKS = [
  "Tap I feel bloated when it starts, and Bloating gone when it ends.",
  "Add meals as you eat. Pro can snap a photo.",
  "Each morning, answer a few questions about yesterday to set your Bloat Score. \"Mostly\" is a fine answer.",
  "Bloat Buddy shows patterns in your own records. It doesn't diagnose or treat anything. For worrying symptoms, see When to get medical help.",
];

export type HelpLevel = "emergency" | "urgent" | "see_doctor";

export function emergencyPhrase(countryCode: string | null | undefined): string {
  const n = emergencyNumber(countryCode);
  return n ? `Call ${n} now` : "Call your local emergency number now";
}

/** The help page (plan A17). Section text is the stored adapted copy; see the note at the top of this file. */
export function helpPage(countryCode: string | null | undefined) {
  return {
    version: HELP_PAGE_VERSION,
    title: "When to get medical help",
    intro: "Bloat Buddy is a tracker. It can't tell you what is causing your symptoms or whether they are serious.",
    sections: [
      {
        level: "emergency" as HelpLevel,
        heading: `${emergencyPhrase(countryCode)} if you have bloating with a swollen stomach and:`,
        items: [
          "stomach pain that is severe and came on very suddenly",
          "you are vomiting blood, or your vomit looks like coffee grounds",
          "severe difficulty breathing – you're gasping, choking or unable to get words out",
        ],
      },
      {
        level: "urgent" as HelpLevel,
        heading: "Contact a doctor today or go to urgent care if you have bloating and:",
        items: [
          "vomiting, diarrhoea or constipation",
          "stomach pain",
          "a high temperature, or you feel hot, cold or shivery",
          "a swelling or lump in your tummy",
          "you can't pee, poo or pass gas",
          "a burning feeling in your chest from stomach acid (acid reflux)",
        ],
      },
      {
        level: "see_doctor" as HelpLevel,
        heading: "Book a regular appointment with a doctor if:",
        items: [
          "you feel bloated regularly",
          "you've tried changing what you eat and still keep feeling bloated",
          "you have bloating and are losing weight without trying",
          "you have bloating and blood in your poo",
        ],
      },
    ],
    source: "Contact routes and the emergency number are changed for your country. This page is general information, not medical advice.",
    attribution: OGL_ATTRIBUTION,
    licenceUrl: OGL_URL,
  };
}

// D47 (owner, 10 Dec 2026): Bloat Buddy does not sort symptoms into urgency levels. The per-sign and
// per-symptom sentences ("Call 911 now", "Contact a doctor today", "Book an appointment") were removed
// from the app and the API. In their place is one fixed reference, the same for everyone and for every
// answer (or no answer), shown whenever symptoms are logged. It never rates, reassures or clears anything.
export const SAFETY_REFERENCE =
  "Bloat Buddy cannot assess how serious your symptoms are. See When to get medical help for general guidance. Seek medical care if you are concerned about your symptoms.";
export const HELP_LINK_TEXT = "When to get medical help";

/** The emergency line shown with the safety reference. Only the country's number changes. */
export function emergencyLine(countryCode: string | null | undefined): string {
  const n = emergencyNumber(countryCode);
  return n ? `In an emergency, call ${n} to contact your local emergency services.` : "In an emergency, contact your local emergency services.";
}

/** The fixed safety note returned by the episode endpoints. It does not depend on what was chosen. */
export function safetyNote(countryCode: string | null | undefined) {
  return { text: SAFETY_REFERENCE, emergency: emergencyLine(countryCode), help_path: "/help" };
}

// D47: the former "doctor line" recommended seeing a doctor once bloating was logged on 13 of 30 days,
// and added a cancer sentence for people aged 50+ with ovaries. Both were removed. What stays is a plain
// count of the person's own records and one general sentence, shown to everyone whatever the count.
export const recordsCountSentence = (days: number, window: number) =>
  `You logged bloating on ${days} of the last ${window} days.`;
export const PROFESSIONAL_ATTENTION =
  "Symptoms that keep coming back or that worry you may need attention from a health professional.";

// Words that must never appear in the UI or marketing (plan A17). "cause" is allowed only inside
// the fixed possible-triggers footer and the fixed experiment templates.
export const BANNED_PHRASES = [
  "safe food", "bad food", "trigger confirmed", "cause of your bloating", "cure", "heal", "diagnose",
  "abnormal", "high risk", "all clear", "you may have", "doctor approved", "clinically proven",
  "medically validated", "reviewed by clinicians", "recommended by doctors",
];
