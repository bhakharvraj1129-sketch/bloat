"use client";

import type { ReactNode } from "react";
import { LayoutGroup, m } from "motion/react";
import { useReduceMotion } from "@/lib/client/motion-pref";
import { SELECTION_SPRING } from "@/lib/motion";

export function SelectionPills<T extends string | number>({ label, scope, value, choices, select, appearance }: {
  label: string; scope: string; value: T; choices: readonly { value: T; label: string; icon?: ReactNode }[];
  select: (choice: T) => void; appearance?: string;
}) {
  const reduced = useReduceMotion();
  return <LayoutGroup id={scope}>
    <div role="group" aria-label={label} className={`selection-pills ${appearance ?? ""}`} onKeyDown={event => {
      const index = Array.from(event.currentTarget.querySelectorAll("button")).indexOf(event.target as HTMLButtonElement);
      if (index < 0 || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? choices.length - 1
        : (index + (event.key === "ArrowLeft" ? -1 : 1) + choices.length) % choices.length;
      if (choices[next]) select(choices[next].value);
      event.currentTarget.querySelectorAll("button")[next]?.focus();
    }}>
      {choices.map(choice => <m.button data-motion-press type="button" key={choice.value} aria-pressed={value === choice.value}
        whileTap={reduced ? undefined : { scale: .96 }} transition={SELECTION_SPRING} onClick={() => select(choice.value)}>
        {value === choice.value && <m.span aria-hidden="true" className="selection-marker"
          layoutId={reduced ? undefined : "selection"} transition={SELECTION_SPRING} />}
        {choice.icon}<span>{choice.label}</span>
      </m.button>)}
    </div>
  </LayoutGroup>;
}
