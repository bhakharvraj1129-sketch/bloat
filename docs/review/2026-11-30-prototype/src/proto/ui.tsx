import { createContext, useContext, useId, type ReactNode } from "react";
import { motion } from "motion/react";
import { LoaderCircle } from "lucide-react";
import { balloonWidth, BALLOON_LABEL_INSIDE } from "@/lib/balloons";
import { DUR, EASE_OUT } from "@/lib/motion";

/** Prototype-wide settings that components read. */
export type Ctx = { reduce: boolean; desk: boolean; hideCharts: boolean };
export const ProtoCtx = createContext<Ctx>({ reduce: false, desk: false, hideCharts: false });
export const useProto = () => useContext(ProtoCtx);

/** The app's ease-out curve and durations; nothing moves when reduce is on. */
export const tween = (reduce: boolean, d: number = DUR.base) => ({ duration: reduce ? 0 : d, ease: EASE_OUT as unknown as [number, number, number, number] });

export function cx(...c: Array<string | false | null | undefined>) { return c.filter(Boolean).join(" "); }

export function Button({ children, variant = "primary", className, busy, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "tonal" | "danger" | "ghost" | "icon"; busy?: boolean }) {
  return (
    <button type="button" className={cx("btn", `btn-${variant}`, className)} aria-busy={busy || undefined} {...rest}>
      {busy && <LoaderCircle size={18} strokeWidth={2.4} className="spin" aria-hidden />}
      {children}
    </button>
  );
}

/** One track with a sliding white pill: the period and view switches. */
export function Segmented<T extends string>({ value, onChange, options, label, small }: { value: T; onChange: (v: T) => void; options: Array<{ value: T; label: string }>; label: string; small?: boolean }) {
  const { reduce } = useProto();
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className={cx("seg", small && "seg-sm")}
      onKeyDown={(e) => {
        const i = options.findIndex((o) => o.value === value);
        const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
        if (n === null) return;
        e.preventDefault();
        const next = options[(n + options.length) % options.length];
        if (next) onChange(next.value);
      }}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} tabIndex={o.value === value ? 0 : -1} onClick={() => onChange(o.value)}>
          {o.value === value && <motion.span layoutId={`seg-${id}`} className="pill" transition={tween(reduce)} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Answer chips: the chosen one is tinted teal with a tick. Nothing chosen stays nothing (never "No"). */
export function Chips({ value, onChange, options, label, disabled }: { value: string | null; onChange: (v: string | null) => void; options: Array<{ value: string; label: string }>; label: string; disabled?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label} className="chips">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className="chip" disabled={disabled}
          onClick={() => onChange(value === o.value ? null : o.value)}>
          {value === o.value && <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M5 12.5 10 17 19 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ---------- Score colours: the app's fixed 0 to 10 ramp (chart-kit.tsx), number always printed ----------
export const scoreFill = (n: number | null) => n === null || n <= 0 ? "var(--surface)" : n <= 3 ? "var(--score-mild)" : n <= 6 ? "var(--score-moderate)" : n <= 8 ? "var(--score-strong)" : "var(--score-severe)";
export const scoreInk = (n: number | null) => n === null || n <= 6 ? "var(--on-score)" : n <= 8 ? "var(--on-score-strong)" : "var(--on-score-severe)";
export const scoreOutline = (n: number | null) => (n === null || n <= 3 ? "var(--control)" : "none");

/** A score mark. "unconfirmed" is dashed with its highest logged number; null is "?"; "empty" is a day with nothing logged. */
export function ScoreMark({ value, kind = "score", size, label }: { value: number | null; kind?: "score" | "unconfirmed" | "empty"; size?: "lg" | "xl"; label?: string }) {
  if (kind === "empty") return <span className={cx("sc empty", size)} aria-label={label ?? "Nothing logged"}>–</span>;
  if (value === null) return <span className={cx("sc unknown", size)} aria-label={label ?? "No score"}>?</span>;
  if (kind === "unconfirmed") return <span className={cx("sc unknown", size)} style={{ color: "var(--ink)" }} aria-label={label ?? `Highest logged ${value}, not yet confirmed`}>{value}</span>;
  const outline = scoreOutline(value);
  return (
    <span className={cx("sc", size)} aria-label={label ?? `Bloat Score ${value}`}
      style={{ background: scoreFill(value), color: scoreInk(value), border: outline === "none" ? undefined : `1.5px solid ${outline}` }}>{value}</span>
  );
}

// ---------- Balloons: the approved concept, with the app's geometry (src/lib/balloons.ts) ----------
const STRING_H = 26;
export function Balloon({ value, label, days, flip, scale = 1 }: { value: number | null; label: string; days: number; flip?: boolean; scale?: number }) {
  const { reduce } = useProto();
  const w0 = balloonWidth(value);
  const w = w0 === null ? null : w0 * scale;
  const text = value === null ? "No average" : value.toFixed(1);
  const inside = w0 !== null && w0 >= BALLOON_LABEL_INSIDE && scale === 1;
  const knot = value !== null && value > 0 ? (scoreOutline(value) === "none" ? scoreFill(value) : scoreOutline(value)) : "var(--control)";
  return (
    <div className="balloon">
      {!inside && scale === 1 && <span className="t-strong tab" style={{ fontFamily: "var(--display)", fontSize: 18, marginBottom: 4 }}>{text}</span>}
      {w === null ? null : w === 0 ? (
        <span aria-hidden style={{ width: 20, height: 20, borderRadius: "50%", border: "2px dashed var(--control)", display: "block" }} />
      ) : (
        <motion.span aria-hidden className="b" initial={false} animate={{ width: w, height: w }} transition={tween(reduce, 0.18)}
          style={{ background: scoreFill(value), color: scoreInk(value), border: scoreOutline(value) === "none" ? undefined : `1.5px solid ${scoreOutline(value)}`, fontSize: Math.min(30, Math.max(15, Math.round(w * 0.26))) }}>
          {inside ? text : null}
        </motion.span>
      )}
      {w !== null && w > 0 && <span aria-hidden className="knot" style={{ borderTopColor: knot }} />}
      {w !== null && (
        <svg width="20" height={STRING_H} viewBox={`0 0 20 ${STRING_H}`} aria-hidden style={{ display: "block" }}>
          <path d={flip ? `M10 0 C 16 8, 4 14, 10 ${STRING_H}` : `M10 0 C 4 8, 16 14, 10 ${STRING_H}`} fill="none" stroke="var(--control)" strokeWidth={1.25} />
        </svg>
      )}
      <span className="t-strong" style={{ fontSize: 14, marginTop: 6 }}>{label}</span>
      <span className="t-cap">{days} {days === 1 ? "day" : "days"}</span>
    </div>
  );
}

/** Two small balloons for a list row, on the same fixed scale (0.3 of the card's). */
export function MiniPair({ a, b }: { a: number | null; b: number | null }) {
  const one = (v: number | null) => {
    const w = balloonWidth(v);
    if (w === null) return <span style={{ width: 10, height: 10, border: "1.5px dashed var(--control)" }} />;
    const s = Math.max(6, w * 0.3);
    return <span style={{ width: s, height: s, background: scoreFill(v), border: scoreOutline(v) === "none" ? undefined : `1.5px solid ${scoreOutline(v)}` }} />;
  };
  return <span className="mini" aria-hidden>{one(a)}{one(b)}</span>;
}

export const signed = (n: number | null) => (n === null ? "–" : `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(1)}`);

export function Section({ title, action, children, id }: { title: string; action?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section className="stack" aria-labelledby={id}>
      <div className="row-between"><h2 className="t-section" id={id}>{title}</h2>{action}</div>
      {children}
    </section>
  );
}

export function Logo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><path d="M3 13c2.2-3.2 4.4-3.2 6.6 0s4.4 3.2 6.6 0 3.6-3 4.8-1.4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
  );
}
