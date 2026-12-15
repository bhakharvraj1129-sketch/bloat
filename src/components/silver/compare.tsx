"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { SIcon } from "@/components/silver/art";
import { motion as appMotion } from "@/lib/silver/motion";

/**
 * The reference's Patterns comparison card (charts.js patterns() and compareMotion()): one 284x9 track per group
 * with a filled bar of 28.4 units per point (a fixed 0 to 10 scale), the value printed beside its label. When at
 * least a fifth of the card is on screen the bars grow and the figures count up together over 550ms; the replay
 * button runs it again. Reduced motion shows the final bars and figures at once. The figures are the server's own;
 * an unknown value is "–" with an empty track, never 0. Every bar has its numbers in words (aria-label).
 */
export type CompareRow = { key: string; text: string; value: number | null; max?: number; decimals?: number; suffix?: string; label: string; selected?: boolean; onSelect?: () => void };

const W = 284;

export function CompareCard({ title, sub, rows, caption, children, replayLabel }: { title: string; sub?: ReactNode; rows: CompareRow[]; caption?: ReactNode; children?: ReactNode; replayLabel?: string }) {
  const card = useRef<HTMLElement>(null);
  const stops = useRef<Array<() => void>>([]);

  const play = () => {
    const el = card.current;
    if (!el) return;
    stops.current.forEach((s) => s());
    stops.current = [];
    el.querySelectorAll<SVGRectElement>("rect.s-fillbar").forEach((bar) => {
      const width = Number(bar.dataset.width ?? 0);
      stops.current.push(appMotion.tween(550, (t) => bar.setAttribute("width", String(width * t))));
    });
    el.querySelectorAll<HTMLElement>("b[data-n]").forEach((b) => {
      stops.current.push(appMotion.count(b, Number(b.dataset.n), 550, Number(b.dataset.d ?? 0), b.dataset.s ?? ""));
    });
  };

  useEffect(() => {
    const el = card.current;
    if (!el || appMotion.reduced() || typeof IntersectionObserver === "undefined") return;
    // Hold the bars empty until the card is seen, as the reference does inside the phone.
    el.querySelectorAll<SVGRectElement>("rect.s-fillbar").forEach((bar) => bar.setAttribute("width", "0"));
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { io.disconnect(); play(); } }, { threshold: .2 });
    io.observe(el);
    const held = stops.current;
    return () => { io.disconnect(); held.forEach((s) => s()); };
    // The rows' values are part of the key the caller gives this card, so a new comparison remounts it.
  }, []);

  return (
    <section ref={card} className="s-card s-compare" aria-label={title}>
      <div className="s-between">
        <div className="min-w-0"><h3>{title}</h3>{sub && <p className="s-sm mt-1">{sub}</p>}</div>
        <button type="button" className="s-mini" aria-label={replayLabel ?? `Replay ${title} chart`} title="Replay" onClick={play}><SIcon name="replay" size={17} /></button>
      </div>
      {rows.map((r) => {
        const max = r.max ?? 10;
        const width = r.value === null || max <= 0 ? 0 : Math.max(0, Math.min(W, (W / max) * r.value));
        const shown = r.value === null ? "–" : r.value.toFixed(r.decimals ?? 0) + (r.suffix ?? "");
        const body = (
          <>
            <div className="s-between"><span>{r.text}</span>{r.value === null ? <b>–</b> : <b data-n={r.value} data-d={r.decimals ?? 0} data-s={r.suffix ?? ""}>{shown}</b>}</div>
            <svg viewBox={`0 0 ${W} 9`} role="img" aria-label={r.label}>
              <rect width={W} height="9" rx="4.5" fill="var(--s-compare-track)" />
              {r.value !== null && <rect className="s-fillbar" data-width={width} width={width} height="9" rx="4.5" fill="var(--s-compare-bar)" />}
            </svg>
          </>
        );
        return r.onSelect
          ? <button key={r.key} type="button" className="s-barline s-barbtn" aria-pressed={!!r.selected} onClick={r.onSelect}>{body}</button>
          : <div key={r.key} className="s-barline">{body}</div>;
      })}
      {children}
      {caption && <p className="s-caption">{caption}</p>}
    </section>
  );
}
