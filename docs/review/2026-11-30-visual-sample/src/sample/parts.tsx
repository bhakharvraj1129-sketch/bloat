import { createContext, useContext, type ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "cn";
import { Droplet, Footprints, Utensils } from "lucide-react";
import { balloonWidth, BALLOON_LABEL_INSIDE } from "@/lib/balloons";
import { DUR, EASE_OUT } from "@/lib/motion";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "../ui/item";
import { Button } from "../ui/button";

export const SampleCtx = createContext<{ reduce: boolean; hideCharts: boolean }>({ reduce: false, hideCharts: false });
export const useSample = () => useContext(SampleCtx);
/** The app's ease-out and durations; with reduce motion nothing moves. */
export const tween = (reduce: boolean, d: number = DUR.base) => ({ duration: reduce ? 0 : d, ease: EASE_OUT as unknown as [number, number, number, number] });

// ---------- Bloat Score marks: the app's fixed 0 to 10 ramp, number always printed ----------
const fill = (n: number) => (n <= 0 ? "#ffffff" : n <= 3 ? "var(--color-score-1)" : n <= 6 ? "var(--color-score-2)" : n <= 8 ? "var(--color-score-3)" : "var(--color-score-4)");
const ink = (n: number) => (n <= 6 ? "var(--color-ink)" : "#ffffff");
const ring = (n: number) => (n <= 3 ? "inset 0 0 0 1.25px #9aa3ad" : "none");

/** A day or strength mark. "unconfirmed" is dashed with its highest logged number; null is "?"; "empty" is nothing logged. */
export function ScoreDot({ value, kind = "score", size = 24, label }: { value: number | null; kind?: "score" | "unconfirmed" | "empty"; size?: number; label?: string }) {
  const base = "inline-flex shrink-0 items-center justify-center rounded-full font-semibold tnum leading-none";
  const style = { width: size, height: size, fontSize: Math.round(size * 0.44) };
  if (kind === "empty") return <span className={cn(base, "border-[1.5px] border-hair bg-white")} style={style} aria-label={label ?? "Nothing logged"} />;
  if (value === null) return <span className={cn(base, "border-[1.5px] border-dashed border-ink-3/60 bg-white text-ink-3")} style={style} aria-label={label ?? "No score"}>?</span>;
  if (kind === "unconfirmed") return <span className={cn(base, "border-[1.5px] border-dashed border-ink-3 bg-white text-ink")} style={style} aria-label={label ?? `Highest logged ${value}, not yet confirmed`}>{value}</span>;
  return <span className={base} style={{ ...style, background: fill(value), color: ink(value), boxShadow: ring(value) }} aria-label={label ?? `Bloat Score ${value}`}>{value}</span>;
}

/** Category glyphs, coloured for identity only (like the reference's coloured icons, drawn with Lucide). */
export function CatIcon({ kind, size = 20 }: { kind: "meal" | "move" | "bowel" | "bloat"; size?: number }) {
  if (kind === "meal") return <Utensils size={size} strokeWidth={2.1} className="text-cat-meal" aria-hidden />;
  if (kind === "move") return <Footprints size={size} strokeWidth={2.1} className="text-cat-move" aria-hidden />;
  if (kind === "bowel") return <Droplet size={size} strokeWidth={2.1} className="text-cat-bowel" aria-hidden />;
  return <Wave size={size} className="text-cat-bloat" />;
}

export function Wave({ size = 22, className }: { size?: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}><path d="M3 13c2.2-3.2 4.4-3.2 6.6 0s4.4 3.2 6.6 0 3.6-3 4.8-1.4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>;
}

/** The reference's small square action button: white, hairline border, a glyph in grey. */
export function SquareAction({ label, children, onClick, disabled }: { label: string; children: ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <Button variant="outline" size="icon" aria-label={label} onClick={onClick} disabled={disabled}
      className="press size-8 rounded-[9px] border-edge bg-card text-ink-2 shadow-[0_1px_1px_rgb(16_24_40/0.04)] hover:bg-fill active:translate-y-0 [&_svg:not([class*='size-'])]:size-[17px]">
      {children}
    </Button>
  );
}

/** One diary row in the reference's proportions: separate white tile, icon, title, value, action. Built on shadcn Item. */
export function Row({ icon, title, sub, value, action, onClick, selected, className, highlight }: {
  icon: ReactNode; title: ReactNode; sub?: ReactNode; value?: ReactNode; action?: ReactNode; onClick?: () => void; selected?: boolean; className?: string; highlight?: boolean;
}) {
  const body = (
    <>
      <ItemMedia className="w-6 justify-center">{icon}</ItemMedia>
      <ItemContent className="min-w-0 gap-0.5">
        <ItemTitle className="line-clamp-none text-[15.5px] font-semibold leading-5 tracking-[-0.01em] text-ink">{title}</ItemTitle>
        {sub && <ItemDescription className="text-[13px] leading-[17px] text-ink-2">{sub}</ItemDescription>}
      </ItemContent>
      {(value || action) && <ItemActions className="gap-2.5">{value && <span className="text-[14.5px] font-medium text-ink-2 tnum">{value}</span>}{action}</ItemActions>}
    </>
  );
  const cls = cn("min-h-[52px] flex-nowrap gap-3 rounded-[15px] border-0 bg-card px-3.5 py-2 text-left shadow-card", selected && "ring-2 ring-ink", highlight && "fresh", className);
  return onClick ? (
    <Item asChild className={cn(cls, "press hover:bg-[#fbfbfc]")}><button type="button" onClick={onClick} aria-current={selected || undefined}>{body}</button></Item>
  ) : <Item className={cls}>{body}</Item>;
}

/** Section heading in the reference's style: a firm title and an optional grey description. */
export function SectionHead({ title, desc, action, id }: { title: string; desc?: string; action?: ReactNode; id?: string }) {
  return (
    <div className="flex flex-col gap-1 px-0.5">
      <div className="flex items-baseline justify-between gap-3"><h2 id={id} className="text-[18px] font-semibold leading-6 tracking-[-0.015em]">{title}</h2>{action}</div>
      {desc && <p className="text-[14px] leading-5 text-ink-2">{desc}</p>}
    </div>
  );
}

/** Small group label, like the reference's "Daytime". */
export function GroupLabel({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="flex items-baseline justify-between px-0.5 pt-1"><h3 className="text-[14px] font-semibold text-ink-2">{children}</h3>{action}</div>;
}

// ---------- Balloons: the approved concept and the app's geometry (src/lib/balloons.ts), restyled ----------
const STRING_H = 28;
export function Balloon({ value, label, days, flip }: { value: number | null; label: string; days: number; flip?: boolean }) {
  const { reduce } = useSample();
  const w = balloonWidth(value);
  const text = value === null ? "No average" : value.toFixed(1);
  const inside = w !== null && w >= BALLOON_LABEL_INSIDE;
  const knot = value !== null && value > 0 ? (value <= 3 ? "#9aa3ad" : fill(value)) : "#9aa3ad";
  return (
    <div className="flex flex-col items-center">
      {!inside && <span className="mb-1.5 text-[17px] font-semibold tnum text-ink">{text}</span>}
      {w === null ? null : w === 0 ? (
        <span aria-hidden className="block size-5 rounded-full border-2 border-dashed border-ink-3" />
      ) : (
        <motion.span aria-hidden initial={false} animate={{ width: w, height: w }} transition={tween(reduce, 0.18)}
          className="flex items-center justify-center rounded-full font-semibold tnum tracking-[-0.02em]"
          style={{ background: `radial-gradient(circle at 34% 28%, rgb(255 255 255 / 0.28), transparent 46%), ${fill(value ?? 0)}`, color: ink(value ?? 0), boxShadow: `${ring(value ?? 0)}, 0 6px 14px rgb(16 24 40 / 0.10)`, fontSize: Math.min(30, Math.max(15, Math.round(w * 0.24))) }}>
          {inside ? text : null}
        </motion.span>
      )}
      {w !== null && w > 0 && <span aria-hidden className="-mt-px h-0 w-0 border-x-[6px] border-t-[8px] border-x-transparent" style={{ borderTopColor: knot }} />}
      {w !== null && (
        <svg width="20" height={STRING_H} viewBox={`0 0 20 ${STRING_H}`} aria-hidden className="block">
          <path d={flip ? `M10 0 C 16 9, 4 16, 10 ${STRING_H}` : `M10 0 C 4 9, 16 16, 10 ${STRING_H}`} fill="none" stroke="#9aa3ad" strokeWidth={1.25} />
        </svg>
      )}
      <span className="mt-2 text-[14px] font-semibold text-ink">{label}</span>
      <span className="text-[13px] text-ink-2 tnum">{days} {days === 1 ? "day" : "days"}</span>
    </div>
  );
}

/** Two small balloons for a row, on the same fixed scale (0.3 of the card's). */
export function MiniPair({ a, b }: { a: number | null; b: number | null }) {
  const one = (v: number | null, k: string) => {
    const w = balloonWidth(v);
    if (w === null) return <span key={k} className="inline-block size-2.5 rounded-full border-[1.5px] border-dashed border-ink-3" />;
    const s = Math.max(6, w * 0.3);
    return <span key={k} className="inline-block rounded-full" style={{ width: s, height: s, background: fill(v ?? 0), boxShadow: ring(v ?? 0) }} />;
  };
  return <span aria-hidden className="inline-flex items-end gap-1">{one(a, "a")}{one(b, "b")}</span>;
}

export const signed = (n: number | null) => (n === null ? "–" : `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(1)}`);
