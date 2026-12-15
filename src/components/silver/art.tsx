"use client";
// Silver graphics as React components (owner, 15 Dec 2026). Geometry from src/lib/silver/art.ts (checked against the
// reference by tests/unit/silver-art.test.ts); motion from src/lib/silver/motion.ts. No generic icon pack.
import { memo, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { balloonEllipses, BALLOON_STRING, brandEllipses, haloPaths, haloScale, ICONS, type IconName, type IconPart, WAVE_STOPS, wavePaths } from "@/lib/silver/art";
import { motion as appMotion, type Choreographer } from "@/lib/silver/motion";

const BRAND = brandEllipses();
const WAVES = wavePaths();
const HALO = haloPaths();
const BALLOON = balloonEllipses();

function Part({ p }: { p: IconPart }) {
  if (p.t === "circle") return <circle cx={p.cx} cy={p.cy} r={p.r} />;
  if (p.t === "rect") return <rect x={p.x} y={p.y} width={p.width} height={p.height} rx={p.rx} fill={p.fill} />;
  return <path d={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.strokeWidth} />;
}

/** A reference icon: 24×24, stroke 1.7, round caps and joins, current colour. */
export function SIcon({ name, size = 20, className, style }: { name: IconName; size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} style={style}>
      {ICONS[name].map((p, i) => <Part key={i} p={p} />)}
    </svg>
  );
}

/** The Bloat mark (six rotated ellipses). */
export function BrandMark({ width = 36, height = 38, className }: { width?: number; height?: number; className?: string }) {
  return (
    <svg width={width} height={height} viewBox="0 0 38 40" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true" className={className}>
      {BRAND.map((e, i) => <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} transform={e.transform} />)}
    </svg>
  );
}

/** The 59 silver lines behind the home page hero. */
export const Waves = memo(function Waves({ id = "silver" }: { id?: string }) {
  return (
    <svg viewBox="0 0 1440 820" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          {WAVE_STOPS.map(([o, c], i) => <stop key={i} offset={o ?? undefined} stopColor={c} />)}
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`} strokeWidth=".78">
        {WAVES.map((p, i) => <path key={i} d={p.d} strokeOpacity={p.opacity} />)}
      </g>
    </svg>
  );
});

/** The 44-loop mesh behind the score. */
export const Halo = memo(function Halo({ style, className }: { style?: CSSProperties; className?: string }) {
  return (
    <svg className={"s-orbart" + (className ? " " + className : "")} width="194" height="180" viewBox="0 0 194 180" aria-hidden="true" fill="none" strokeWidth=".72" style={style}>
      {HALO.map((p, i) => <path key={i} d={p.d} strokeOpacity={p.opacity} />)}
    </svg>
  );
});

/**
 * A number that rolls when it changes (reference roll()): the new value slides in from below (or above when it falls)
 * while the old one slides out. React renders the current value; the outgoing copy is a short-lived extra node.
 */
export function RollingValue({ value, className, choreo = appMotion }: { value: string; className?: string; choreo?: Choreographer }) {
  const box = useRef<HTMLDivElement>(null);
  const prev = useRef(value);
  useLayoutEffect(() => {
    const el = box.current, old = prev.current;
    prev.current = value;
    if (!el || old === value || choreo.reduced()) return;
    const delta = Number(value) > Number(old) ? 1 : -1;
    const original = document.createElement("span");
    original.textContent = old;
    el.append(original);
    choreo.fx(el.firstElementChild, [{ transform: "translateY(" + delta * 100 + "%)", opacity: .4 }, { transform: "translateY(0)", opacity: 1 }]);
    const a = choreo.fx(original, [{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(" + (-delta * 100) + "%)", opacity: 0 }]);
    if (a) a.finished.then(() => original.remove(), () => original.remove());
    else original.remove();
  }, [value, choreo]);
  return <div ref={box} className={className} aria-hidden="true"><span>{value}</span></div>;
}

/**
 * The score orb. `value` null shows "–" (unknown stays unknown). The mesh grows with the number (.78 + n × .035) and
 * eases to its new size in 220ms when the number changes.
 */
export function Orb({ value, label, scale: fixed, choreo = appMotion }: { value: number | null; label: string; scale?: number; choreo?: Choreographer }) {
  const art = useRef<HTMLDivElement>(null);
  const scale = fixed ?? haloScale(value ?? 0);
  const prevScale = useRef(scale);
  useLayoutEffect(() => {
    const old = prevScale.current;
    prevScale.current = scale;
    const svg = art.current?.querySelector("svg");
    if (svg && old !== scale) choreo.fx(svg, [{ transform: "scale(" + old + ")" }, { transform: "scale(" + scale + ")" }]);
  }, [scale, choreo]);
  return (
    <div className="s-orb" role="img" aria-label={label} ref={art}>
      <Halo style={{ transform: "scale(" + scale + ")" }} />
      <RollingValue className="s-bigvalue" value={value == null ? "–" : String(value)} choreo={choreo} />
    </div>
  );
}

/**
 * The progress ring (review score, experiment days). The arc draws in 580ms and the figure fades in 220ms after
 * 210ms, each time `animateKey` changes (and on first show). The accessible name is the final figure at once.
 */
export function Ring({ value, percent = 1, small, label, animateKey, choreo = appMotion }: { value: ReactNode; percent?: number; small?: string; label: string; animateKey?: string | number; choreo?: Choreographer }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const r = root.current;
    if (!r) return;
    choreo.draw(r.querySelector<SVGElement>(".s-arc"), 580);
    choreo.fade(r.querySelector(":scope > div"), 220, 210);
  }, [animateKey, choreo]);
  return (
    <div className="s-ring" role="img" aria-label={label} ref={root}>
      <svg viewBox="0 0 150 150" fill="none" aria-hidden="true">
        <circle className="s-ring-track" cx="75" cy="75" r="72" strokeWidth="2" />
        <circle className="s-arc" cx="75" cy="75" r="72" pathLength={1} strokeLinecap="round" strokeWidth="2.4" strokeDasharray="1" strokeDashoffset={1 - percent} transform="rotate(-90 75 75)" />
      </svg>
      <div aria-hidden="true"><b>{value}</b>{small ? <small>{small}</small> : null}</div>
    </div>
  );
}

/** The offline balloon (11 ellipses and a string); it drifts in a 5.3s loop unless motion is reduced. */
export function OfflineBalloon({ choreo = appMotion }: { choreo?: Choreographer }) {
  const float = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = float.current;
    if (!el || choreo.reduced() || !el.animate) return;
    const a = el.animate([{ transform: "translate(0,0) rotate(-3deg)" }, { transform: "translate(4px,-11px) rotate(3deg)" }, { transform: "translate(0,0) rotate(-3deg)" }], { duration: 5300, easing: "ease-in-out", iterations: Infinity });
    // The home page's sample phone steers it with its own speed, pause and visibility.
    if (choreo !== appMotion) { choreo.track(a); return () => a.cancel(); }
    const vis = () => (document.hidden ? a.pause() : a.play());
    document.addEventListener("visibilitychange", vis);
    return () => { document.removeEventListener("visibilitychange", vis); a.cancel(); };
  }, [choreo]);
  return (
    <div className="s-float" ref={float}>
      <svg viewBox="0 0 130 165" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
        {BALLOON.map((e, i) => <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} transform={e.transform} />)}
        <path d={BALLOON_STRING} />
      </svg>
    </div>
  );
}
