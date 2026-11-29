import { Suspense } from "react";
import { ChartLab } from "@/chart-lab/lab";

// Local preview of the proposed chart system (29 Nov 2026). Synthetic data only; lives on a local branch and is
// not part of the shared release.
export const metadata = { title: "Chart previews", robots: { index: false, follow: false } };
export default function Page() {
  return <Suspense><ChartLab /></Suspense>;
}
