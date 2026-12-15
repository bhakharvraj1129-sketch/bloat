// The sample phone's state (reference demo.js and scenes.js globals, gathered in one object). The player changes it
// and asks React to draw it again; nothing here is saved anywhere and a reload starts over.
import { LATE_DAYS, SCORES, sampleEntries, type Entry, type Mode, type SceneId } from "./demo-data";

export type PageId =
  | "today" | "review" | "history" | "detail" | "patterns" | "journey" | "experiments" | "setup" | "start" | "card"
  | "learn" | "upgrade" | "report" | "offline" | "loading" | "you";
export type SheetKind = "log" | "ongoing" | "still" | "end" | "meal" | "activity" | "exercise" | "bowel" | "entry" | "safety";
export type Enter = boolean | "fade";

export type Sheet = {
  kind: SheetKind;
  /** How it arrives: the spring rise, a rise from another sheet, or a fade (safety). */
  arrive: "spring" | "rise" | "fade";
  quiet: boolean;
  location: number;
  /** Suggestion chips ticked in the meal sheet. */
  picked: number[];
  choice: number;
  duration: number;
  meal: string;
  tags: string[];
  placeholder: string;
  entry?: Entry;
  /** The main button's text while saving ("Saving…" or "Removing…"). */
  busy?: string;
};

export class Model {
  scene: SceneId = "home";
  mode: Mode = "idle";
  speed = 1;
  reduced = false;
  paused = false;
  menu: "" | "more" | "speed" = "";

  entries: Entry[] = sampleEntries();
  ongoing: Entry | null = null;
  strength = 4;
  confirmed = false;
  answered = "";
  answerState: "" | "picked" | "saving" | "saved" = "";
  answerPick = -1;
  entryId = 10;
  saved: "" | "saving" | "saved" = "";
  saveKey = 0;

  page: PageId = "today";
  pageKey = 0;
  range = 0;
  day = 39;
  detail = 39;
  fromScroll = 0;
  step = 0;
  stepFrom = 0;
  picks: number[] = [];
  open = new Set<number>();
  priceIdx = 0;
  doctor = false;
  expStep = 0;
  feedbackDone = false;
  feedbackPick = -1;
  reviewSaving = false;

  sheet: Sheet | null = null;
  closing = false;
  savePending = false;
  modalNo = 0;

  cursor = 0;
  cueElapsed = 0;
  stream = 0;
  /** Bumped each time the home page is shown, so the story sections reveal again. */
  storyKey = 0;

  resetSample() {
    this.entries = sampleEntries();
    this.ongoing = null;
    this.strength = 4;
    this.confirmed = false;
    this.answered = "";
    this.answerState = "";
    this.answerPick = -1;
    this.saved = "";
  }

  high(): number {
    return Math.max(0, ...this.entries.map((e) => e.peak || e.n || 0));
  }
  scoreAt(i: number): number | null {
    return i === 41 ? this.high() : SCORE_AT(i);
  }
  provisional(i: number) {
    return i === 41 || (i === 40 && !this.confirmed);
  }
}

const SCORE_AT = (i: number) => SCORES[i] ?? null;

export function dayStatus(m: Model, i: number): string {
  return m.scoreAt(i) == null ? "No entry" : i === 41 ? "In progress" : i === 40 && !m.confirmed ? "Not yet confirmed" : LATE_DAYS.includes(i) ? "Confirmed late" : "Confirmed";
}
