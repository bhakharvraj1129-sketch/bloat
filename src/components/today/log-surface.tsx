"use client";

import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from "react";
import { Sheet, type SheetProps } from "@/components/ui";

type Frame = Pick<SheetProps, "title" | "description" | "dirty" | "busy" | "footer">;
const SetFrame = createContext<((frame: Frame) => void) | null>(null);

export function SharedLogSurface({ date, step, close, children }: { date?: string; step: string; close: (open: boolean) => void; children: ReactNode }) {
  const [frame, setFrame] = useState<Frame>({ title: "Log" });
  return <Sheet {...frame} open onOpenChange={close} focusStep={step}
    description={[date, frame.description].filter(Boolean).join(" · ")}>
    <SetFrame.Provider value={setFrame}>{children}</SetFrame.Provider>
  </Sheet>;
}

/** Existing log forms own their fields, save handlers and draft state. The log host owns the dialog. */
export function LogSurface({ children, open, onOpenChange, title, description, dirty, busy, footer }: SheetProps) {
  const setFrame = useContext(SetFrame);
  useLayoutEffect(() => {
    setFrame?.({ title, description, dirty, busy, footer });
  }, [setFrame, title, description, dirty, busy, footer]);
  return setFrame ? children : <Sheet {...{ open, onOpenChange, title, description, dirty, busy, footer }}>{children}</Sheet>;
}
