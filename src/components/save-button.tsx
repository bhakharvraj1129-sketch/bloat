"use client";
// Adapted from "Loading Button" by ddoemonn: 21st.dev component 23536
// (https://21st.dev/@ddoemonn/components/loading-button), source github.com/ddoemonn/interior
// (components/interior/loading-button.tsx). Copyright (c) 2026 ozzy, MIT License: full text in THIRD_PARTY_NOTICES.md.
// Reused: the button stays in one place and changes its face (working, done, problem) instead of jumping around;
// a second tap while it is working does nothing, guarded by a ref so even two taps in the same frame send one
// save; the button keeps focus while working (aria-busy and aria-disabled, not disabled); the outcome is
// announced in a live region. Adapted for Bloat Buddy: it is driven by the app's own save state (useSave), so
// "Saved" means the server answered, not that a timer ran out; a fifth face for a lost reply, "Check save
// status", asks the server what happened instead of saving a second time; after a failure it reads "Retry", as
// every other save in the app does (saveActionLabel), and what was entered stays in place; design tokens, the
// app's icons and no spring or blur (Reduce motion shows the new face at once).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertCircle, Check, LoaderCircle, RefreshCw } from "lucide-react";
import { Button, saveActionLabel } from "@/components/ui";
import type { ApiFailure } from "@/lib/client/api";
import type { SaveState } from "@/lib/client/hooks";

type Props = {
  state: SaveState;
  /** The failure, if any: a time that needs a choice or a conflict keeps the button's own name, anything else reads "Retry". */
  error?: ApiFailure | null;
  /** Starts the save. May return a promise; the button ignores taps until it settles. */
  onSave: () => unknown;
  /** Asks the server whether a save whose reply was lost went through (useSave().check). */
  onCheck?: () => unknown;
  children: string;
  savingLabel?: string;
  savedLabel?: string;
  disabled?: boolean;
  variant?: "primary" | "secondary";
  /** The id of the message that explains a failure, read with the button. */
  describedBy?: string;
};

export function SaveButton({ state, error = null, onSave, onCheck, children, savingLabel = "Saving…", savedLabel = "Saved", disabled, variant = "primary", describedBy }: Props) {
  const busy = useRef(false);
  // As in the original, "Saved" shows for a moment (1.4 s) and the button then offers its action again.
  // A button that appears after an earlier save (a form opened again) starts ready, not showing "Saved".
  const [stale, setStale] = useState(state === "saved");
  useEffect(() => {
    if (state !== "saved") return;
    const t = setTimeout(() => setStale(true), 1400);
    return () => { clearTimeout(t); setStale(false); };
  }, [state]);
  const unknown = state === "unknown" && !!onCheck;
  const face = state === "saving" ? "saving" : state === "saved" ? (stale ? "idle" : "saved") : state === "error" ? "error" : unknown ? "unknown" : "idle";
  const working = face === "saving";

  const tap = () => {
    if (busy.current || working || disabled) return;
    busy.current = true;
    Promise.resolve()
      .then(() => (unknown ? onCheck!() : onSave()))
      .finally(() => { busy.current = false; });
  };

  const content: Record<typeof face, ReactNode> = {
    idle: children,
    saving: <><LoaderCircle size={18} strokeWidth={2.2} className="shrink-0 animate-spin" aria-hidden />{savingLabel}</>,
    saved: <><Check size={18} strokeWidth={2.6} className="shrink-0" aria-hidden />{savedLabel}</>,
    error: <><AlertCircle size={18} strokeWidth={2.2} className="shrink-0" aria-hidden />{saveActionLabel({ state, error }, children)}</>,
    unknown: <><RefreshCw size={17} strokeWidth={2.2} className="shrink-0" aria-hidden />Check save status</>,
  };

  return (
    <>
      {/* type="button": inside a form a tap saves once, through tap() and its guard, never also as a form submit.
          While it says "Saved" it keeps its full colour, even where the form now has nothing left to save (a settings
          field): a tap then still does nothing. */}
      <Button type="button" size="lg" variant={variant} busy={false} onClick={tap} disabled={disabled && face !== "saved"} data-save-state={face}
        aria-busy={working || undefined} aria-disabled={working || undefined} aria-describedby={describedBy}>
        <span key={face} className="fade-in inline-flex items-center justify-center gap-2">{content[face]}</span>
      </Button>
      <span role="status" aria-live="polite" className="sr-only">{face === "saving" ? savingLabel : face === "saved" ? savedLabel : ""}</span>
    </>
  );
}
