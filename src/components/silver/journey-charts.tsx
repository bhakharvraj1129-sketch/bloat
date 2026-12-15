"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { SIcon } from "@/components/silver/art";
import { motion as appMotion } from "@/lib/silver/motion";

/** Run `fn` once when a fifth of `el` is on screen (the reference's watchInPhone), or at once under reduced motion. */
function useSeen(ref: React.RefObject<Element | null>, fn: () => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || appMotion.reduced() || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { io.disconnect(); fn(); } }, { threshold: .2 });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export type Figure = { key: string; label: string; value: number | null; decimals?: number; suffix?: string; note?: ReactNode };

/**
 * The reference's Journey figures: grey tiles that rise in 30ms apart while each figure counts up over 540ms
 * (owner's request of 15 Dec 2026, replacing D39 here). The final figure is in the text from the start for
 * assistive technology; unknown is "–". Each figure keeps its day count underneath (the app's rule).
 */
export function SFigures({ items }: { items: Figure[] }) {
  const box = useRef<HTMLDivElement>(null);
  useSeen(box, () => {
    box.current?.querySelectorAll<HTMLElement>(".s-fig").forEach((tile, i) => {
      appMotion.rise(tile, i * 30);
      const b = tile.querySelector<HTMLElement>("b[data-n]");
      if (b) appMotion.count(b, Number(b.dataset.n), 540, Number(b.dataset.d ?? 0), b.dataset.s ?? "", i * 30);
    });
  });
  return (
    <div ref={box} className="s-figures">
      {items.map((f) => (
        <div key={f.key} className="s-fig flex min-w-0 flex-col">
          {f.value === null ? <b>–</b> : <b className="tabular" data-n={f.value} data-d={f.decimals ?? 0} data-s={f.suffix ?? ""}>{f.value.toFixed(f.decimals ?? 0)}{f.suffix ?? ""}</b>}
          <span>{f.label}</span>
          {f.note && <small className="s-fignote">{f.note}</small>}
        </div>
      ))}
    </div>
  );
}

function Head({ title, replay, onReplay }: { title: string; replay: string; onReplay: () => void }) {
  return (
    <div className="s-between mt-6">
      <h2 className="s-h4">{title}</h2>
      <button type="button" className="s-mini" aria-label={replay} title="Replay" onClick={onReplay}><SIcon name="replay" size={17} /></button>
    </div>
  );
}

// The reference's dot delays for its six weeks; other counts are read off the same curve.
const DOT_DELAYS = [0, 30, 70, 120, 195, 490];
function dotDelay(i: number, n: number) {
  if (n <= 1) return 0;
  const at = (i * (DOT_DELAYS.length - 1)) / (n - 1);
  const lo = Math.floor(at), hi = Math.min(DOT_DELAYS.length - 1, lo + 1);
  return DOT_DELAYS[lo]! + (DOT_DELAYS[hi]! - DOT_DELAYS[lo]!) * (at - lo);
}

/**
 * Weekly averages (the reference's trend: viewBox 315x162, grid at 42, 88 and 134, a 2.3px line, 4px dots, values
 * above). The app keeps the Bloat Score on the fixed 0 to 10 scale (10 on the top grid line, 0 on the bottom one)
 * and leaves a true gap for a week with no scored day. The line draws in 600ms, the dots follow it, the values fade
 * in at 580ms.
 */
export function STrend({ points, usual, title = "Weekly averages", label }: { points: Array<{ label: string; value: number | null; days: number }>; usual?: number | null; title?: string; label: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const n = points.length;
  const x = (i: number) => (n <= 1 ? 160 : 20 + (i * 275) / (n - 1));
  const y = (v: number) => 134 - v * 9.2;
  const every = Math.max(1, Math.ceil(n / 7));
  const segments: string[] = [];
  let run: string[] = [];
  points.forEach((p, i) => {
    if (p.value === null) { if (run.length) segments.push("M" + run.join("L")); run = []; return; }
    run.push(`${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`);
  });
  if (run.length) segments.push("M" + run.join("L"));
  const play = () => {
    const el = svg.current;
    if (!el) return;
    el.querySelectorAll<SVGPathElement>("path.s-trendline").forEach((p) => appMotion.draw(p, 600, 0));
    el.querySelectorAll("circle").forEach((c, i) => appMotion.fade(c, 140, dotDelay(i, el.querySelectorAll("circle").length)));
    el.querySelectorAll(".s-v").forEach((t) => appMotion.fade(t, 160, 580));
  };
  useSeen(svg, play);
  return (
    <>
      <Head title={title} replay="Replay trend line" onReplay={play} />
      <svg ref={svg} className="s-trend" viewBox="0 0 315 162" role="img" aria-label={label}>
        {[0, 1, 2].map((i) => <line key={i} x1="7" x2="308" y1={42 + i * 46} y2={42 + i * 46} stroke="var(--s-trend-grid)" />)}
        {usual != null && <line x1="7" x2="308" y1={y(usual)} y2={y(usual)} stroke="var(--s-dashed)" strokeDasharray="4 3" />}
        {segments.map((d) => <path key={d} className="s-trendline" d={d} fill="none" stroke="var(--s-trend)" strokeWidth="2.3" strokeLinejoin="round" />)}
        {points.map((p, i) => p.value === null ? null : (
          <g key={i}>
            <circle cx={x(i)} cy={y(p.value)} r="4" fill="var(--s-trend-dot)" />
            <text className="s-v" x={x(i)} y={y(p.value) - 13} textAnchor="middle">{p.value.toFixed(1)}</text>
          </g>
        ))}
        {points.map((p, i) => (i % every === 0 || i === n - 1) && <text key={`l${i}`} x={x(i)} y="154" textAnchor="middle">{p.label}</text>)}
      </svg>
    </>
  );
}

/**
 * Episode start times (the reference's hours: viewBox 315x126, baseline at 102, 9-wide bars 13 apart, 12 units an
 * episode, shrunk only when the busiest hour would pass the top). Bars grow from the baseline over 450ms, 15ms apart.
 */
export function SHours({ hours, clock24 }: { hours: number[]; clock24: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const max = Math.max(1, ...hours);
  const unit = Math.min(12, 96 / max);
  const name = (h: number) => (clock24 ? `${String(h).padStart(2, "0")}:00` : `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "am" : "pm"}`);
  const play = () => {
    svg.current?.querySelectorAll<SVGRectElement>("rect").forEach((r, i) => {
      r.style.transformBox = "fill-box";
      r.style.transformOrigin = "center bottom";
      appMotion.fx(r, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], 450, i * 15);
    });
  };
  useSeen(svg, play);
  const label = `Bloating starts by hour of day, from midnight: ${hours.map((v, h) => `${name(h)} ${v}`).join(", ")}`;
  return (
    <>
      <Head title="Episode start times" replay="Replay hourly bars" onReplay={play} />
      <svg ref={svg} className="s-hours" viewBox="0 0 315 126" role="img" aria-label={label}>
        <line x1="2" x2="313" y1="102" y2="102" stroke="var(--s-hgrid)" />
        {hours.map((v, i) => v > 0 && (
          <rect key={i} x={3 + 13 * i} y={102 - v * unit} width="9" height={v * unit} rx="2.5" fill="var(--s-hbar)"><title>{`${name(i)} · ${v} ${v === 1 ? "start" : "starts"}`}</title></rect>
        ))}
        {[0, 6, 12, 18].map((h, i) => <text key={h} x={3 + i * 78} y="121">{name(h)}</text>)}
      </svg>
    </>
  );
}
