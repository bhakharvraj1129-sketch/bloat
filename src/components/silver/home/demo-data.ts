// The home page's sample phone (owner, 15 Dec 2026; DECISIONS.md choice 54): the fixed sample content of the approved
// Silver reference (Bloat-Silver.html, revision dc37bf18: player.js, charts.js and scenes.js), typed. Nothing here is
// a person's record and nothing here reaches the API. Product name and prices follow the app (see choice 54).
import type { IconName } from "@/lib/silver/art";

export type SceneId =
  | "home" | "today" | "review" | "history" | "patterns" | "journey" | "experiments" | "card" | "learn"
  | "setup" | "start" | "upgrade" | "report" | "offline" | "loading" | "you" | "meal";
export type Mode = "idle" | "home" | "tour" | "example";

/** Menu name, headline (lines split by |), explanation, dock or menu icon (reference `screens`). */
export const SCREENS: Record<SceneId, [string, string, string, IconName]> = {
  home: ["Home", "Understand|your bloating.", "Log how you feel, track meals, and spot patterns in your daily routine.", "home"],
  today: ["Today", "Today", "Tap “I feel bloated” to log a reading. Open the ongoing episode to lower its strength, then end it.", "today"],
  review: ["Morning review", "Morning|review", "Confirm yesterday’s entries. The ring draws and the score fades in after the simulated save.", "review"],
  history: ["History", "History", "Switch the date range or tap a bar. Open a day to see its score expand into the detail view.", "history"],
  patterns: ["Patterns", "Patterns", "Compare days with and without a habit. Both bars fill together as their values count up.", "patterns"],
  journey: ["Your journey", "Your journey", "The trend line draws from left to right. Each dot appears as the line reaches it, then the hourly bars rise in a wave.", "journey"],
  experiments: ["Experiments", "Experiments", "The ring fills to day 3 of 14. Answer the check-in, then preview the next two steps.", "experiment"],
  card: ["Today’s card", "Today’s card", "The card rises with a slight tilt and settles flat. Choose a response to see the feedback change.", "card"],
  learn: ["Learn", "Learn", "Articles appear in sequence. Tap a title to expand it and make room for the text.", "learn"],
  setup: ["Setup", "Getting|started", "Continue through the sample setup. The direction follows your steps. Consent uses a simple fade.", "setup"],
  start: ["Start and sign in", "Welcome", "Try the setup steps or open a sample journal immediately. There’s no sign-in required.", "you"],
  upgrade: ["Upgrade", "Plan options", "Switch between monthly and yearly to see the price crossfade.", "upgrade"],
  report: ["Reports", "Reports", "Switch between the weekly summary and the doctor report. Both use a short fade for easy reading.", "report"],
  offline: ["Offline", "Offline", "The balloon drifts slowly as long as the screen is visible. Try reduced motion to see the still version.", "offline"],
  loading: ["Loading", "Loading", "A single sweep moves across each placeholder before the dashboard appears.", "loading"],
  you: ["You", "Your journal", "Open the extra screens from your profile. The shared navigation and page transitions stay consistent.", "you"],
  meal: ["Meal entry", "Meal entry", "Type a meal to reveal ingredient suggestions. Save it to see a new row slide into the timeline.", "meal"],
};

export const PRIMARY: SceneId[] = ["home", "today", "history", "patterns", "journey"];
export const EXTRA: SceneId[] = ["review", "meal", "experiments", "card", "learn", "setup", "start", "upgrade", "report", "offline", "loading", "you"];
export const TOUR: SceneId[] = ["today", "meal", "review", "history", "patterns", "journey", "experiments", "setup", "card", "learn", "upgrade", "offline"];

/** Cue names and lengths in ms (reference `sequences`); what each cue does lives in the player. */
export const CUES: Partial<Record<SceneId, Array<[string, number]>>> = {
  home: [["Today’s dashboard", 3000], ["Logging an episode", 2050], ["Bloating ongoing", 2300], ["Strength easing", 2900], ["Episode ended", 2300]],
  today: [["Today’s dashboard", 1400], ["Opening the sheet", 1350], ["Selecting strength", 1700], ["Saving the entry", 2150], ["Updating strength", 2400], ["Score shrinking", 2100], ["Ending the episode", 3400]],
  meal: [["Opening a meal", 1300], ["Adding ingredients", 2500], ["Saving to Today", 2000]],
  review: [["Reviewing the day", 1500], ["Confirming the score", 2900]],
  history: [["Drawing the week", 1550], ["Selecting a day", 1200], ["Changing the range", 1900], ["Opening day detail", 2400]],
  patterns: [["Comparing days", 1850], ["Revealing more", 2200]],
  journey: [["Counting the totals", 1350], ["Tracing the trend", 1550], ["Showing start times", 1950]],
  experiments: [["Drawing progress", 1600], ["Saving an answer", 1950], ["Add-back step", 1600], ["Sample result", 2100]],
  setup: [["Consent fade", 1400], ["Moving forward", 1700], ["Choosing a goal", 1600], ["Going back", 1450]],
  card: [["Settling the card", 1500], ["Sharing feedback", 1900]],
  learn: [["Staggered articles", 1100], ["Opening an article", 1700], ["Closing the article", 1100]],
  upgrade: [["Monthly plan", 1200], ["Yearly price", 1550], ["Monthly price", 1200]],
  report: [["Weekly report", 1600], ["Doctor report", 1800]],
  offline: [["Offline balloon", 4600]],
};

export type Entry = { id: number; type: IconName; text: string; n?: number; peak?: number; time: string };
export const sampleEntries = (): Entry[] => [
  { id: 1, type: "balloon", text: "Bloating", n: 4, time: "9:10 AM" },
  { id: 2, type: "coffee", text: "Oats and berries", time: "8:15 AM" },
];

/** 42 sample days of scores, 1 Nov to 12 Dec 2026 (reference charts.js); null is a day with no entry. */
export const SCORES: Array<number | null> = [4, 3, 2, 5, null, 6, 2, 3, 5, 4, 6, 4, 7, 3, 6, 4, 5, 3, 6, 4, 7, 5, 6, 4, 5, 5, 4, 6, 4, 3, 4, 4, 5, 3, 6, 4, 6, 3, 7, 4, 5, 4];
const DATES = SCORES.map((_, i) => new Date(Date.UTC(2026, 10, 1 + i)));
export const shortDay = (i: number) => DATES[i]!.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
export const dayOfMonth = (i: number) => DATES[i]!.getUTCDate();
export const LATE_DAYS = [6, 12, 25, 37];

export const sampleRows = (d: number): Array<[IconName, string, string]> => [
  ["coffee", "Oats and berries", "8:15 AM"], ["balloon", "Bloating · " + Math.min(3, d) + "/10", "9:20 AM"],
  ["meal", "Rice and vegetables", "1:10 PM"], ["balloon", "Bloating · " + d + "/10", "3:30 PM"],
];

export const PATTERNS: Array<[string, number, number, number, number]> = [["Coffee", 5.8, 3.6, 12, 16], ["Evening walk", 3.2, 4.9, 9, 19], ["Late lunch", 4.6, 3.9, 15, 13]];
export const FIGURES: Array<[number, string, string]> = [[28, "Days tracked", ""], [93, "Complete", "%"], [18, "Bloating days", ""], [4, "Typical strength", "/10"], [42, "Typical episode", " min"]];
export const TREND = [4.2, 5.6, 3.4, 4.3, 3.1, 3.8];
export const HOURS = [0, 0, 0, 0, 0, 0, 1, 2, 3, 5, 3, 1, 2, 4, 7, 5, 3, 2, 1, 3, 6, 4, 2, 1];

export const STEPS: Array<[string, string, string[]]> = [
  ["Before you begin", "This demo uses fictional entries. You can explore it without sharing personal information.", []],
  ["Choose your country", "This sets the format for dates and prices.", ["India", "United States", "Canada"]],
  ["Your goal", "What would you like to understand?", ["Daily changes", "Meal patterns", "Episode timing"]],
  ["Symptoms", "Which details would you like to log?", ["Bloating", "Fullness", "Discomfort"]],
  ["Daily context", "Choose what to include in your journal.", ["Sleep", "Stress", "Activity"]],
  ["Your routine", "When would you like to review the day?", ["Morning", "Afternoon", "Evening"]],
];

export const TOPICS: Array<[string, string]> = [
  ["Reading your score", "A score describes a single day. Open History to see which days are confirmed and which are still open."],
  ["Adding a meal", "A short note is enough. You can list ingredients separated by commas, then choose which details to keep."],
  ["Tracking an episode", "Log the first reading on Today. Choose Still happening to update the strength, or End episode when it passes."],
  ["Comparing days", "Patterns groups entries by the details you logged. A difference between groups cannot tell you what caused it."],
  ["Reviewing your week", "The weekly report puts your confirmed readings and daily notes in one place."],
];

export const SHEET_TITLES = { meal: "Log a meal", activity: "Log activity", exercise: "Log exercise", bowel: "Log bowel movement" } as const;
export const SHEET_CHOICES = { activity: ["Walking", "Sitting", "Resting", "Travelling"], exercise: ["Run", "Cycling", "Yoga", "Strength"], bowel: ["Hard", "Formed", "Loose", "Unsure"] } as const;
export const SHEET_ASK = { activity: "What were you doing?", exercise: "Choose a type", bowel: "How did it feel?" } as const;
export const DURATIONS = ["10 min", "20 min", "30 min", "1 hour"];

/** What this deployment offers, so the sample never shows a feature people cannot use (filled in by the page). */
export type Offered = { patterns: boolean; journey: boolean; experiments: boolean; cards: boolean; learn: boolean; reports: boolean };
/** Price lines for the sample upgrade screen, from the app's own price list (India). */
export type SamplePrices = { monthly: string; yearly: string };
/** A row of the Free and Pro table. */
export type PlanRow = { label: string; free: boolean };
