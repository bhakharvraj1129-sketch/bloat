// Kinds of record (design v3, D43): a tinted tile with a Lucide glyph. Colour marks identity only, never a judgement.
import { BookOpen, ClipboardCheck, Droplet, Dumbbell, FlaskConical, Footprints, MoonStar, Sparkles, Utensils, type LucideIcon } from "lucide-react";

export type Cat = "bloat" | "meal" | "move" | "bowel" | "exercise" | "review" | "pattern" | "learn" | "experiment" | "none";
const CAT: Record<Cat, { icon: LucideIcon | null; fg: string; bg: string }> = {
  bloat: { icon: null, fg: "text-brand-text", bg: "bg-brand-tint" },
  meal: { icon: Utensils, fg: "text-meal", bg: "bg-meal-tint" },
  move: { icon: Footprints, fg: "text-move", bg: "bg-move-tint" },
  exercise: { icon: Dumbbell, fg: "text-move", bg: "bg-move-tint" },
  bowel: { icon: Droplet, fg: "text-bowel", bg: "bg-bowel-tint" },
  review: { icon: ClipboardCheck, fg: "text-pattern", bg: "bg-pattern-tint" },
  pattern: { icon: Sparkles, fg: "text-pattern", bg: "bg-pattern-tint" },
  learn: { icon: BookOpen, fg: "text-brand-text", bg: "bg-brand-tint" },
  experiment: { icon: FlaskConical, fg: "text-pattern", bg: "bg-pattern-tint" },
  none: { icon: MoonStar, fg: "text-ink-muted", bg: "bg-subtle" },
};

/** The bloating glyph: the wave from the logo. */
export function Wave({ size = 20, className }: { size?: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}><path d="M3 13c2.2-3.2 4.4-3.2 6.6 0s4.4 3.2 6.6 0 3.6-3 4.8-1.4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>;
}
export function CatIcon({ cat, size = 20 }: { cat: Cat; size?: number }) {
  const c = CAT[cat];
  const I = c.icon;
  return I ? <I size={size} strokeWidth={2.1} className={c.fg} aria-hidden /> : <Wave size={size} className={c.fg} />;
}
export function CatTile({ cat, size = 36 }: { cat: Cat; size?: number }) {
  return <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-[11px] ${CAT[cat].bg}`} style={{ width: size, height: size }}><CatIcon cat={cat} size={Math.round(size * 0.52)} /></span>;
}
