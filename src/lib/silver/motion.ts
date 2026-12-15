// Silver motion (owner, 15 Dec 2026; DECISIONS.md choice 54). The reference's own choreography helpers (demo.js fx,
// fade, rise, stagger, draw, roll, count, tween, after) as one typed class. The signed-in app uses the shared
// `motion` instance at normal speed; the home page's sample phone makes its own instance with speed, pause and
// "only while visible". Everything uses the Web Animations API on real elements; nothing writes HTML strings.
// Reduce motion (device or the setting in You) makes every helper show the final state at once.

import { reducedMotion } from "@/lib/motion";

/** The reference's one easing curve. */
export const EASE = "cubic-bezier(.22,1,.36,1)";
export const EASE_ARRAY = [0.22, 1, 0.36, 1] as const;
/** The reference's milliseconds: presses and chips, interface changes, charts, story reveals. */
export const MS = { press: 150, ui: 220, chart: 450, chartLong: 600, ring: 580, line: 700, story: 800, sheetOpen: 400, sheetClose: 180 } as const;
/** Pressed buttons shrink to this. */
export const PRESS_SCALE = 0.97;

/** The sheet spring (stiffness 420, damping 38, unit mass) sampled every 10ms for 400ms, as the reference does. */
export function springPoints(): number[] {
  const a: number[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i * .01, w = Math.sqrt(420 - 19 * 19);
    a.push(1 - Math.exp(-19 * t) * (Math.cos(w * t) + 19 / w * Math.sin(w * t)));
  }
  a[40] = 1;
  return a;
}
export const SPRING = springPoints();
/** The same spring as a CSS easing, for transitions written in CSS (400ms). */
export const SPRING_CSS = "linear(" + SPRING.map(v => +v.toFixed(4)).join(", ") + ")";

/** The reference's ease for number tweens (cubic out). */
export const out = (t: number) => 1 - Math.pow(1 - t, 3);

type Frames = Keyframe[];
type Task = { at: number; fn: () => void };
type Tween = { at: number; duration: number; fn: (p: number) => void; linear: boolean };

/**
 * One timeline. `speed`, `paused` and `visible` only matter to the sample phone; the app leaves them alone. Timed
 * tasks and number tweens run on the timeline's own clock, so pausing or slowing the sample pauses or slows them too.
 */
export class Choreographer {
  speed = 1;
  paused = false;
  visible = true;
  /** The sample phone's "Reduce" speed: same as Reduce motion, for that phone only. */
  forceReduced = false;
  /** Called on every frame while something is scheduled (the sample phone advances its scene with it). */
  onTick?: (dt: number) => void;
  /** Keep the clock running even with nothing scheduled (the sample phone, while it plays). */
  keepAlive = false;
  elapsed = 0;
  private tasks: Task[] = [];
  private tweens: Tween[] = [];
  private readonly animations = new Set<Animation>();
  private prev = 0;
  private raf = 0;

  reduced(): boolean { return this.forceReduced || reducedMotion(); }
  playing(): boolean { return typeof document !== "undefined" && !document.hidden && this.visible && !this.paused; }

  /** Apply speed and pause to everything in flight (reference syncMotion). */
  sync() {
    for (const a of this.animations) {
      a.playbackRate = this.speed;
      if (this.playing()) a.play(); else a.pause();
    }
    this.wake();
  }

  /** A WAAPI animation with the reference's defaults (220ms, the Silver ease, fill backwards). */
  fx(el: Element | null | undefined, frames: Frames, dur: number = MS.ui, delay = 0, easing = EASE, independent = false): Animation | undefined {
    if (!el || this.reduced() || !(el as HTMLElement).animate) return undefined;
    const a = (el as HTMLElement).animate(frames, { duration: dur, delay, fill: "backwards", easing });
    a.playbackRate = this.speed;
    if (!independent) {
      if (!this.playing()) a.pause();
      this.animations.add(a);
      a.oncancel = a.onfinish = () => { this.animations.delete(a); };
    }
    return a;
  }
  fade(el: Element | null | undefined, ms: number = MS.ui, delay = 0) { return this.fx(el, [{ opacity: 0 }, { opacity: 1 }], ms, delay); }
  /** Rise 8px into place (pages, cards, rows). */
  rise(el: Element | null | undefined, delay = 0) { return this.fx(el, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], MS.ui, delay); }
  /** The first eight rows rise 30ms apart; the rest simply appear. */
  stagger(list: ArrayLike<Element>) { Array.from(list).slice(0, 8).forEach((r, i) => this.rise(r, i * 30)); }
  /** Draw a stroke from nothing to its own dash offset (lines, rings, ticks). */
  draw(el: SVGElement | null | undefined, ms: number = MS.chart, delay = 0, independent = false) {
    if (!el) return;
    el.setAttribute("pathLength", "1");
    el.setAttribute("stroke-dasharray", "1");
    this.fx(el, [{ strokeDashoffset: "1" }, { strokeDashoffset: el.getAttribute("stroke-dashoffset") || "0" }], ms, delay, EASE, independent);
  }
  /** Every path inside (the reference trace(): a tick drawn in 150ms). */
  trace(root: Element | null | undefined) { root?.querySelectorAll("path").forEach(p => this.draw(p, MS.press)); }
  /** Run later on this timeline's clock. Returns a cancel function. */
  after(ms: number, fn: () => void): () => void {
    const task = { at: this.elapsed + ms, fn };
    this.tasks.push(task);
    this.wake();
    return () => { this.tasks = this.tasks.filter(t => t !== task); };
  }
  /** Call fn with progress 0..1 (cubic out unless linear). Reduce motion: fn(1) at once. */
  tween(duration: number, fn: (p: number) => void, delay = 0, linear = false): () => void {
    if (this.reduced()) { fn(1); return () => undefined; }
    fn(0);
    const tw = { at: this.elapsed + delay, duration, fn, linear };
    this.tweens.push(tw);
    this.wake();
    return () => { this.tweens = this.tweens.filter(t => t !== tw); };
  }
  /**
   * Count a figure up from 0 (owner's request, 15 Dec 2026). The final value is the accessible name at once; only the
   * visible digits move. `text` is the text node React rendered, so React keeps owning it.
   */
  count(holder: HTMLElement | null, target: number, ms = 550, decimals = 0, suffix = "", delay = 0): () => void {
    const node = holder?.firstChild;
    if (!holder || !node || node.nodeType !== Node.TEXT_NODE) return () => undefined;
    const final = target.toFixed(decimals) + suffix;
    return this.tween(ms, t => { node.nodeValue = t >= 1 ? final : (target * t).toFixed(decimals) + suffix; }, delay);
  }
  /** Let speed, pause and visibility steer an animation made elsewhere (the offline balloon's endless drift). */
  track(a: Animation) {
    a.playbackRate = this.speed;
    if (!this.playing()) a.pause();
    this.animations.add(a);
    a.oncancel = a.onfinish = () => { this.animations.delete(a); };
  }
  /** Forget the last frame time, so time spent hidden is not counted (reference visibilitychange). */
  rest() { this.prev = 0; }
  /** Stop everything and jump to the end (scene changes, leaving the page). */
  clear() {
    this.tasks = [];
    this.tweens.forEach(a => a.fn(1));
    this.tweens = [];
    this.elapsed = 0;
    for (const a of this.animations) a.cancel();
    this.animations.clear();
  }
  destroy() {
    this.clear();
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.prev = 0;
  }
  /** Start the clock if anything needs it. */
  wake() {
    if (!this.raf && typeof window !== "undefined") this.raf = requestAnimationFrame(this.tick);
  }
  private readonly tick = (t: number) => {
    const dt = this.prev ? Math.min(Math.max(0, t - this.prev), 285) * this.speed : 0;
    this.prev = t;
    if (this.playing()) {
      this.elapsed += dt;
      for (const task of [...this.tasks]) {
        if (task.at <= this.elapsed && this.tasks.includes(task)) { this.tasks.splice(this.tasks.indexOf(task), 1); task.fn(); }
      }
      this.tweens = this.tweens.filter(a => { const p = Math.min((this.elapsed - a.at) / a.duration, 1); if (p >= 0) a.fn(a.linear ? p : out(p)); return p < 1; });
      this.onTick?.(dt);
    }
    if (this.keepAlive || this.tasks.length || this.tweens.length) this.raf = requestAnimationFrame(this.tick);
    else { this.raf = 0; this.prev = 0; }
  };
}

/** The signed-in app's timeline (always normal speed). */
export const motion = new Choreographer();
