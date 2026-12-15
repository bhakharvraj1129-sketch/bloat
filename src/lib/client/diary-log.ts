"use client";

import { createContext, useContext, useEffect } from "react";
import type { State } from "@/components/today/types";

export type LogKind = "choose" | "log" | "ongoing" | "strength" | "end" | "end-earlier" | "still" | "meal" | "activity" | "exercise" | "bowel";
// `seed`: the account state the caller already shows (Today). The sheet opens on it at once, as the reference's sheets
// do, instead of a moment of "What do you want to log?" while the drawer fetches its own copy; that copy still loads
// and replaces it.
export type OpenLog = (kind?: LogKind, date?: string | null, seed?: State) => void;
export const DiaryLogContext = createContext<OpenLog>(() => {});
export const useDiaryLog = () => useContext(DiaryLogContext);

type Receipt = { date: string; id?: string };
const saved = "bloat:diary-saved";

export function notifyDiarySave(receipt: Receipt) {
  window.dispatchEvent(new CustomEvent(saved, { detail: receipt }));
}

export function useDiarySave(update: (receipt: Receipt) => void) {
  useEffect(() => {
    const handle = (event: Event) => update((event as CustomEvent<Receipt>).detail);
    window.addEventListener(saved, handle);
    return () => window.removeEventListener(saved, handle);
  }, [update]);
}

// Today confirms a save inline ("Saved" beside Today so far, the reference's saveStatus) instead of a toast. While a
// screen that does so is mounted, the log sheets skip their toast for saves to today.
let inlineConfirmers = 0;
export function useInlineSaveConfirm() {
  useEffect(() => { inlineConfirmers++; return () => { inlineConfirmers--; }; }, []);
}
export const savesConfirmedInline = () => inlineConfirmers > 0;

export function highlightDiaryEntry(id: string) {
  const selector = `[data-diary-entry="${CSS.escape(id)}"]`;
  const mark = () => {
    const row = document.querySelector<HTMLElement>(selector);
    if (!row) return false;
    row.dataset.savedArrival = "true";
    window.setTimeout(() => { delete row.dataset.savedArrival; }, 3500);
    return true;
  };
  if (mark()) return;
  const observer = new MutationObserver(() => { if (mark()) observer.disconnect(); });
  observer.observe(document.body, { childList: true, subtree: true });
  window.setTimeout(() => observer.disconnect(), 12000);
}
