// Silver design (owner, 15 Dec 2026): the graphics of the approved Bloat-Silver reference (revision
// dc37bf185e777712f031c5cf7ec220e3cd84eea0, art.js), ported as pure functions that return geometry instead of HTML
// strings. The arithmetic is the reference's own, expression for expression, so every number prints exactly as it
// does there; tests/unit/silver-art.test.ts checks the output against the reference's own output
// (tests/fixtures/silver-art.json, made by running the reference code).

const many = <T>(n: number, fn: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => fn(i));

/** The Bloat mark: six rotated ellipses (reference brand()). viewBox 0 0 38 40, stroke width 1.65. */
export function brandEllipses() {
  return many(6, i => ({ cx: 15.6 + i * 1.31, cy: 17.6 + i * .99, rx: 10.5 + i * .15, ry: 16.2, transform: "rotate(" + (27 + i * 4.3) + " 19 20)" }));
}

/** The 59 flowing background lines of the hero (reference waves()). viewBox 0 0 1440 820, preserveAspectRatio none. */
export function wavePaths() {
  return many(59, i => {
    const t = i / 58;
    return {
      d: "M-10 " + (586 + t * 160) + " C 220 " + (838 + t * 88) + " 446 " + (600 + t * 340) + " 757 " + (668 - t * 96) + " S 1190 " + (734 - 595 * t) + " 1470 " + (237 + t * 204),
      opacity: .26 + .39 * Math.sin(t * Math.PI),
    };
  });
}

/** The silver gradient the waves are stroked with. */
export const WAVE_STOPS: Array<[offset: string | null, color: string]> = [[null, "#a9aeb7"], [".24", "#c4c7cf"], [".49", "#a7acb5"], [".78", "#c1c5cd"], ["1", "#868d99"]];

/** The layered mesh around the score (reference makeHalo()): 44 closed quadratic loops. viewBox 0 0 194 180. */
export function haloPaths() {
  const tau = Math.PI * 2;
  return many(44, i => {
    const u = tau * i / 44;
    const p = (t: number) => {
      const a = t + u * .2, r = 73 + 11 * Math.cos(u + 2 * a) + 4 * Math.sin(u - 3 * a) + 4 * Math.cos(3 * a + .65);
      return [(97 + 1.025 * r * Math.cos(a) + 4 * Math.sin(u)).toFixed(2), (90 + r * .978 * Math.sin(a) + 1 * Math.cos(u)).toFixed(2)];
    };
    const pts = Array.from({ length: 32 }, (_, j) => p(tau * j / 32));
    const m = (a: string[], b: string[]) => a.map((v, k) => ((+v + +b[k]!) / 2).toFixed(2)).join(" ");
    return {
      d: "M" + m(pts[31]!, pts[0]!) + many(32, j => "Q" + pts[j]!.join(" ") + " " + m(pts[j]!, pts[(j + 1) % 32]!)).join("") + "Z",
      opacity: .58 + .23 * Math.sin(u + 1),
    };
  });
}

/** The score orb's halo grows with the number (reference sizeFor()). */
export const haloScale = (n: number) => .78 + n * .035;

/** The offline balloon (reference offline()): 11 rotated ellipses and a string. viewBox 0 0 130 165. */
export function balloonEllipses() {
  return many(11, i => ({ cx: 65, cy: 56, rx: 4 + i * 3.9, ry: 52, transform: "rotate(-12 65 56)" }));
}
export const BALLOON_STRING = "M76 107l-5 7h9l-4-7Zm0 7q14 10 0 22t-1 23";

/** One SVG child of an icon (the reference keeps a few icons as markup; here they are data). */
export type IconPart =
  | { t: "path"; d: string; fill?: string; stroke?: string; strokeWidth?: string }
  | { t: "circle"; cx: string; cy: string; r: string }
  | { t: "rect"; x: string; y: string; width: string; height: string; rx: string; fill: string };

const P = (d: string): IconPart[] => [{ t: "path", d }];

/** The reference's own icon geometry (24×24, stroke 1.7, round caps and joins). Never a generic icon pack. */
export const ICONS = {
  plus: P("M12 5v14M5 12h14"), close: P("M6 6l12 12M6 18 18 6"), check: P("M4 12l5 5L20 6"), down: P("M6 9l6 6 6-6"),
  right: P("M9 5l7 7-7 7"), left: P("M15 5l-7 7 7 7"),
  replay: P("M3 10a9 9 0 1 1 1.8 8M3 4v6h6"),
  play: [{ t: "path", fill: "currentColor", strokeWidth: "2.5", d: "M6 4.1v15.8l13.3-7.9Z" }],
  pause: [{ t: "path", fill: "currentColor", stroke: "none", d: "M5 3h5v18H5zm9 0h5v18h-5z" }],
  today: [{ t: "circle", cx: "12", cy: "12", r: "4.1" }, { t: "path", d: "M12 1.4v2.1M12 20.5v2.1M1.4 12h2.1m17 0h2.1M4.4 4.4l1.5 1.5m12.2 12.2 1.5 1.5m0-15.2-1.5 1.5M5.9 18.1l-1.5 1.5" }],
  history: P("M7 2v4m10-4v4M3 9h18M6 4h12q3 0 3 3v11q0 3-3 3H6q-3 0-3-3V7q0-3 3-3M8 13h.1m4 0h.1m4 0h.1M8 17h.1m4 0h.1"),
  clock: [{ t: "circle", cx: "12", cy: "12", r: "9" }, { t: "path", d: "M12 6v6l4 2" }],
  patterns: P("M4 20v-7m5 7V5m6 15V9m5 11V3"),
  journey: P("M5 15V9m0 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 6q0 5 4 5h2q4 0 4-4t-4-4h-.5Q8 12 8 9t3-3h4m3 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"),
  you: P("M20 21v-1a6.8 6.8 0 0 0-7-6H11a6.8 6.8 0 0 0-7 6v1M16.3 7a4.3 4.3 0 1 1-8.6 0 4.3 4.3 0 0 1 8.6 0"),
  meal: P("M4 2v6a3.4 3.4 0 0 0 6.8 0V2M7.4 2v19M18.8 21V2c-2.5 1.6-4.1 5.1-4.1 9.7v1.2h4.1"),
  coffee: P("M3 8h14v6q0 6-6 6H9q-6 0-6-6V8m14 1h1.6q3.2 0 3.2 3t-3.2 3H17M6 2v2M10 2v2M14 2v2"),
  activity: P("M2 12h5l3.5-9 4 18 3-9H22"),
  exercise: P("M5 6 3 8v8l2 2h2V6zm14 0 2 2v8l-2 2h-2V6zm-12 6h10M1 10v4m22-4v4"),
  bowel: P("M3 4a2 2 0 0 1 2-2h3v11H3zm5 8h13q0 5-5 6v3H8l1-3q-4-1.1-4-5M10 9h10"),
  balloon: P("M20 10c0 5-4.6 9-8 9s-8-4-8-9a8 8 0 0 1 16 0ZM12 19l-1.7 3h3.4ZM7.5 9a4.4 4.4 0 0 1 3-3.8"),
  review: P("M9 4H6a2 2 0 0 0-2 2v13q0 3 3 3h10q3 0 3-3V6q0-2-2-2h-3M9 2h6v4H9zm-1 11 3 3 5-6"),
  experiment: P("M8 2h8M9 2v7L3.6 18q-1.6 3 1.6 3h13.6q3.2 0 1.6-3L15 9V2M7 13h10"),
  learn: P("M12 6c-3-2-6-3-10-2v15q6-1 10 2 4-3 10-2V4Q17 3 12 6v15"),
  card: P("M5 6h14q2 0 2 2v11q0 2-2 2H5q-2 0-2-2V8q0-2 2-2M6 3h12M7 11h10M7 15h5"),
  report: P("M5 2h9l5 5v15H5zM14 2v6h5M8.5 12h7m-7 4h5"),
  upgrade: P("M12 2 2 8l10 14L22 8 12 2Zm0 0L8 8l4 14 4-14ZM2 8h20"),
  offline: P("M2 8q3-2.5 5-3m4-1c4-.3 8 1.4 11 4M5 12q3-2.5 6-2.4M15.5 10.2Q18 11 19 12M8 16q4-3 8 0M12 20h.01M2 2l20 20"),
  setup: P("M5 21v-8M5 7V3M12 21v-4M12 11V3M19 21V11M19 5V3M2 10h6m1 4h6m1-6h6"),
  loading: P("M12 2a10 10 0 1 1-9 6"), home: P("M3 10l9-8 9 8v11h-6v-7H9v7H3z"),
  tap: P("M8 13V5q2-3 4 0v5l5 1q3 .5 3 4l-1 5q-.3 2-3 2h-5q-1 0-2-1l-5-7q-1-3 2-2l4 3M4 8a6 6 0 1 1 12-2"),
  trash: P("M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"),
  info: [{ t: "circle", cx: "12", cy: "12", r: "9" }, { t: "path", d: "M12 11v5m0-9v.4" }],
  health: P("M12 21 4 13Q-1 7 5 4q4-2 7 2 3-4 7-2 6 3 1 9Z"),
  mail: P("M3 5h18v14H3ZM3 6l9 7 9-7"),
  lock: P("M6 10V8a6 6 0 1 1 12 0v2M4 10h16v11H4zm8 4v3"),
  stop: [{ t: "rect", x: "5", y: "5", width: "14", height: "14", rx: "2", fill: "currentColor" }],
  end: [{ t: "path", fill: "currentColor", d: "M4 5v14l11-7Z" }, { t: "path", d: "M19 5v14", strokeWidth: "2.5" }],
} satisfies Record<string, IconPart[]>;

export type IconName = keyof typeof ICONS;

/** The plot of the "Log a feeling" story picture: the tap icon drawn white at 2.2×. */
export const TAP_PATH = (ICONS.tap[0] as { d: string }).d;
