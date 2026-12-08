"use client";
// Adapted from "Segmented Control" by ddoemonn: 21st.dev component 23552
// (https://21st.dev/@ddoemonn/components/segmented-control), source github.com/ddoemonn/interior
// (components/interior/segmented-control.tsx). Copyright (c) 2026 ozzy, MIT License: full text in THIRD_PARTY_NOTICES.md.
// Reused: one sliding thumb behind equal-width options; radio semantics with roving focus, so only the chosen
// option is in the Tab order. Adapted for Bloat Buddy: design tokens instead of the stone palette and a light thumb
// (surface + card shadow) instead of a dark one; a CSS move on the --dur-base / --ease-out tokens instead of a
// spring (no overshoot, and the global Reduce motion rule switches it off, including the app's own setting);
// arrow, Home and End keys come from the app's global radio handler (src/lib/client/radio-keys.ts), so a key
// never moves the choice twice; when the words don't fit (200% zoom, larger text) the options wrap and the
// chosen one is filled instead of using the thumb, so nothing runs off the screen.
import { useLayoutEffect, useRef, useState } from "react";
import { cx } from "@/components/ui";

export type SegmentOption<T extends string> = { value: T; label: string };

export function SegmentedControl<T extends string>({ options, value, onChange, label, className }: {
  options: Array<SegmentOption<T>>; value: T; onChange: (v: T) => void; label: string; className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [wrap, setWrap] = useState(false);
  const n = Math.max(1, options.length);
  const index = Math.max(0, options.findIndex((o) => o.value === value));

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      // Each option needs room for its own words: compare each label's natural width with its share of the row.
      const col = (el.clientWidth - 6) / n;
      const need = Math.max(...[...el.querySelectorAll<HTMLElement>("[data-seg-label]")].map((s) => s.scrollWidth + 24));
      setWrap(need > col);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, [n, options]);

  return (
    <div ref={box} role="radiogroup" aria-label={label} data-layout={wrap ? "wrap" : "row"}
      className={cx("relative rounded-[1.375rem] bg-subtle p-[3px]", wrap ? "flex flex-wrap gap-0.5" : "grid", className)}
      style={wrap ? undefined : { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
      {!wrap && (
        <span aria-hidden data-seg-thumb className="pointer-events-none absolute bottom-[3px] left-[3px] top-[3px] rounded-pill bg-surface shadow-card"
          style={{ width: `calc((100% - 6px) / ${n})`, transform: `translateX(${index * 100}%)`, transition: "transform var(--dur-base) var(--ease-out)" }} />
      )}
      {options.map((o, i) => {
        const on = i === index;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} onClick={() => { if (!on) onChange(o.value); }}
            className={cx("relative z-[1] flex min-h-[2.5rem] items-center justify-center rounded-pill px-3 text-[0.875rem] font-semibold transition-colors duration-150",
              on ? "text-ink" : "text-ink-muted hover:text-ink", wrap && "flex-auto", wrap && on && "bg-surface shadow-card")}>
            <span data-seg-label className="whitespace-nowrap">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
