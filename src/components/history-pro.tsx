"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type ProHistoryData = {
  seven_day_average: { available: true; value: number; label: string } | { available: false; days: number; needed: number };
  your_usual?: { available: true; value: number } | { available: false; confirmed_days: number; needed: number };
  hide_charts?: boolean;
  experiments_offered?: boolean;
  context?: Array<{ from: string; to: string; kind: string }>;
};

export function ReportLinks() {
  return <Link href="/reports" className="flex min-h-12 items-center justify-between gap-2 rounded-lg bg-surface px-4 py-2 font-semibold text-ink no-underline shadow-card">
    Reports<ChevronRight size={18} aria-hidden />
  </Link>;
}
