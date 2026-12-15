// Which main destination owns each screen, so the right tab is marked wherever a screen is opened.
// Today owns logging, the morning review and recall; History owns day detail (and a review opened
// from History); Patterns owns insights, experiments and reports; Journey (Silver dock, 15 Dec 2026) owns itself;
// You owns settings and health.
export type Owner = "today" | "history" | "insights" | "journey" | "me";

const RULES: Array<[RegExp, Owner]> = [
  [/^\/(today|meal|cards)(\/|$)/, "today"],
  [/^\/(history|day)(\/|$)/, "history"],
  [/^\/journey(\/|$)/, "journey"],
  [/^\/(insights|triggers|experiments|report|reports|doctor)(\/|$)/, "insights"],
  [/^\/(me|health|periods|learn|upgrade)(\/|$)/, "me"],
];

/** `from` is the previous screen in this tab, when known: a review opened from History stays under History. */
export function ownerOf(path: string, from?: string | null): Owner | null {
  if (/^\/review(\/|$)/.test(path)) return from && /^\/(history|day)(\/|$)/.test(from) ? "history" : "today";
  for (const [re, owner] of RULES) if (re.test(path)) return owner;
  return null;
}
