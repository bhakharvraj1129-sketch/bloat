// Kinds of record. Silver (owner, 15 Dec 2026): the reference's own icons on its grey tile (47×46, radius 13). Identity
// is carried by the icon and the words beside it, never by colour.
import type { IconName } from "@/lib/silver/art";
import { SIcon } from "@/components/silver/art";

export type Cat = "bloat" | "meal" | "move" | "bowel" | "exercise" | "review" | "pattern" | "learn" | "experiment" | "none";
const CAT: Record<Cat, IconName> = {
  bloat: "balloon",
  meal: "meal",
  move: "activity",
  exercise: "exercise",
  bowel: "bowel",
  review: "review",
  pattern: "patterns",
  learn: "learn",
  experiment: "experiment",
  none: "info",
};

/** The bloating glyph: the reference's balloon. */
export function Wave({ size = 20, className }: { size?: number; className?: string }) {
  return <SIcon name="balloon" size={size} className={className} />;
}
export function CatIcon({ cat, size = 20 }: { cat: Cat; size?: number }) {
  return <SIcon name={CAT[cat]} size={size} />;
}
export function CatTile({ cat, size = 36 }: { cat: Cat; size?: number }) {
  return (
    <span aria-hidden className="s-tileicon inline-grid shrink-0 text-ink" style={size === 47 ? undefined : { width: size, height: size, borderRadius: Math.round(size * 13 / 47) }}>
      <CatIcon cat={cat} size={Math.round(size * 23 / 47)} />
    </span>
  );
}
