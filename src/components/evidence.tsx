"use client";

import type { ReactNode } from "react";
import { useChartsHidden } from "./chart-kit";

export function Evidence({ children }: { children: ReactNode }) {
  return <details className="journal-evidence">
    <summary>View evidence</summary>
    <div className="flex flex-col gap-2 pb-3">{children}</div>
  </details>;
}

/** All labels and values stay available when the chart is hidden. Missing scores draw no bar. */
export function ComparisonValues({ label, scale, rows }: {
  label: string; scale: number;
  rows: Array<{ label: string; value: number | null; display: string; coverage?: string }>;
}) {
  const chartsHidden = useChartsHidden();
  return <ul aria-label={label} className="journal-compare">
    {rows.map((row) => <li key={row.label} className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{row.label}</span>
      <strong className="font-display text-lg tabular">{row.display}</strong>
      {chartsHidden === false && row.value !== null && <span aria-hidden className="journal-meter"><span style={{ width: `${scale > 0 ? row.value / scale * 100 : 0}%` }} /></span>}
      {row.coverage && <span className="t-caption">{row.coverage}</span>}
    </li>)}
  </ul>;
}
