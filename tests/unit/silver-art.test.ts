// The Silver graphics must print exactly what the approved reference prints. The fixture was made by running the
// reference's own art.js (Bloat-Silver.html, revision dc37bf18) in Node; here the ported geometry is turned back into
// the reference's markup, attribute for attribute, and compared as strings.
import { describe, expect, it } from "vitest";
import fixture from "../fixtures/silver-art.json";
import { balloonEllipses, brandEllipses, haloPaths, ICONS, type IconPart, WAVE_STOPS, wavePaths } from "@/lib/silver/art";

const ellipse = (e: { cx: number; cy: number; rx: number; ry: number; transform: string }) =>
  '<ellipse cx="' + e.cx + '" cy="' + e.cy + '" rx="' + e.rx + '" ry="' + e.ry + '" transform="' + e.transform + '"/>';

function part(p: IconPart): string {
  if (p.t === "circle") return '<circle cx="' + p.cx + '" cy="' + p.cy + '" r="' + p.r + '"/>';
  if (p.t === "rect") return '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.width + '" height="' + p.height + '" rx="' + p.rx + '" fill="' + p.fill + '"/>';
  // The reference's markup icons write their attributes in this order.
  if (p.fill && p.strokeWidth) return '<path fill="' + p.fill + '" stroke-width="' + p.strokeWidth + '" d="' + p.d + '"/>';
  if (p.fill && p.stroke) return '<path fill="' + p.fill + '" stroke="' + p.stroke + '" d="' + p.d + '"/>';
  if (p.fill) return '<path fill="' + p.fill + '" d="' + p.d + '"/>';
  if (p.strokeWidth) return '<path d="' + p.d + '" stroke-width="' + p.strokeWidth + '"/>';
  return '<path d="' + p.d + '"/>';
}

describe("Silver graphics match the reference", () => {
  it("draws the Bloat mark", () => {
    const svg = '<svg width="36" height="38" viewBox="0 0 38 40" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true">' + brandEllipses().map(ellipse).join("") + "</svg>";
    expect(svg).toBe(fixture.brand);
  });

  it("draws the 59 hero waves with the silver gradient", () => {
    const stops = WAVE_STOPS.map(([o, c]) => (o === null ? '<stop stop-color="' + c + '"/>' : '<stop offset="' + o + '" stop-color="' + c + '"/>')).join("");
    const svg = '<svg viewBox="0 0 1440 820" preserveAspectRatio="none" fill="none"><defs><linearGradient id="silver" x1="0" x2="1" y1="0" y2="0">' + stops + '</linearGradient></defs><g stroke="url(#silver)" stroke-width=".78">' +
      wavePaths().map(p => '<path d="' + p.d + '" stroke-opacity="' + p.opacity + '"/>').join("") + "</g></svg>";
    expect(svg).toBe(fixture.waves);
  });

  it("draws the 44-loop score halo", () => {
    const halo = '<svg class="orbArt" width="194" height="180" viewBox="0 0 194 180" aria-hidden="true" fill="none" stroke="#33373e" stroke-width=".72">' +
      haloPaths().map(p => '<path d="' + p.d + '" stroke-opacity="' + p.opacity + '"/>').join("") + "</svg>";
    expect(fixture.halo).toBe(halo);
    expect(fixture.orb4).toBe('<div class="orb" role="img" aria-label="Strength 4 out of 10">' + halo + '<div class="bigvalue" aria-hidden="true"><span>4</span></div></div>');
  });

  it("draws the offline balloon", () => {
    expect(balloonEllipses().map(ellipse).join("")).toBe(fixture.offline);
  });

  it("keeps every reference icon", () => {
    const icons = fixture.icons as Record<string, string>;
    expect(Object.keys(ICONS).sort()).toEqual(Object.keys(icons).sort());
    for (const [name, parts] of Object.entries(ICONS) as Array<[string, IconPart[]]>) {
      const ref = icons[name]!;
      const ours = ref.startsWith("<") ? parts.map(part).join("") : (parts[0] as { d: string }).d;
      expect(ours, name).toBe(ref);
    }
  });
});
