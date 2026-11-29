"use client";
import { scoreFill, scoreOutline, useChartsHidden } from "./chart-kit";
import { signed } from "./pro";
import { balloonWidth, halvesState } from "@/lib/balloons";
import { BALLOON, HALVES_SHORT, daysWord } from "@/lib/wording";

// Small balloon rows for Your journey and the weekly report. Kept apart from balloons.tsx (the Possible triggers
// cards, with their swipe deck and item icons), so those two screens load only what the rows need.

/** The fields a short "worth watching" row needs (Your journey and the weekly report send these). */
export type BalloonPairRow = {
  label: string; with_days: number; without_days: number; mean_with: number | null; mean_without: number | null;
  difference?: number | null; first_half: number | null; second_half: number | null;
};

/** Small balloons for a row, on the SAME fixed 0 to 10 area scale as Possible triggers, only smaller (0.3x). */
const MINI = 0.3;
function MiniBalloon({ value }: { value: number | null }) {
  const w = balloonWidth(value);
  if (w === null) return <span className="w-3 text-center text-xs text-ink-muted">–</span>;
  const s = w * MINI;
  if (s === 0) return <span className="h-2.5 w-2.5 rounded-full border border-dashed border-control" />;
  return <span className="rounded-full" style={{ width: s, height: s, background: scoreFill(value), border: scoreOutline(value) === "none" ? undefined : `1px solid ${scoreOutline(value)}` }} />;
}

/**
 * Worth-watching items as short rows: the exact averages and day counts in words, the server's difference,
 * the halves result, and two small balloons on the fixed scale (left: with it, right: without). The balloons
 * are hidden with Hide charts and on very narrow screens; the words never are. Static, so it prints.
 */
export function BalloonPairList({ rows, label }: { rows: BalloonPairRow[]; label: string }) {
  const hidden = useChartsHidden();
  return (
    <div className="@container flex flex-col gap-2">
    <ul className="m-0 flex list-none flex-col p-0" aria-label={label}>
      {rows.map((r) => (
        <li key={r.label} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
          <span className="flex min-w-0 grow flex-col gap-0.5 [overflow-wrap:anywhere]">
            <span className="font-semibold text-ink">{r.label}</span>
            <span className="t-caption tabular">
              {r.mean_with === null ? BALLOON.noAverage : r.mean_with.toFixed(1)} on {daysWord(r.with_days)} with, {r.mean_without === null ? BALLOON.noAverage : r.mean_without.toFixed(1)} on {daysWord(r.without_days)} without
            </span>
            <span className="t-caption">{HALVES_SHORT[halvesState(r.first_half, r.second_half)]}</span>
          </span>
          {hidden === false && (
            <span aria-hidden className="hidden h-11 w-[5.5rem] shrink-0 items-end justify-center gap-2 @min-[20rem]:flex">
              <MiniBalloon value={r.mean_with} /><MiniBalloon value={r.mean_without} />
            </span>
          )}
          {r.difference !== undefined && r.difference !== null && <span className="min-w-12 shrink-0 text-right font-display font-extrabold tabular text-ink">{signed(r.difference)}</span>}
        </li>
      ))}
    </ul>
    {hidden === false && <p className="t-caption hidden @min-[20rem]:block">Small balloons: with it on the left, without on the right, on the same scale as Possible triggers.</p>}
    </div>
  );
}
