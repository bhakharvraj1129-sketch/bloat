import "server-only";
import { periodsAvailable } from "./periods";
import type { Ctx } from "./http";
import type { UserCtx } from "./userdata";
import type { DaysView } from "./days";
import { sevenDayAverage } from "@/lib/domain/day";
import { baselineMarker, contextRanges, usualScore } from "@/lib/domain/insights";
import { loadAnswers, loadExtras } from "./userdata";
import { experimentsOn } from "./availability";
import { thresholds } from "@/lib/registry";

/** Pro additions to History: 7-day average, baseline markers and shaded context periods. */
export async function historyExtras(ctx: Ctx<unknown>, u: UserCtx, all: DaysView) {
  const done = all.summaries.filter((s) => s.date < u.today);
  const confirmed = done.filter((s) => s.status === "CONFIRMED").length;
  const usual = usualScore(done);
  const [answers, loadedExtras] = await Promise.all([loadAnswers(ctx.db, ctx.userId), loadExtras(ctx.db, ctx.userId)]);
  // With period tracking hidden (D52), earlier period records are kept but never shaded or used.
  const extras = periodsAvailable(answers) ? loadedExtras : { ...loadedExtras, cycle: [] };
  const on10 = (answers["ON-10"] as string[] | undefined) ?? [];
  const baseline: Record<string, "above" | "around" | "below"> = {};
  for (const s of done) {
    const m = baselineMarker(s.status === "CONFIRMED" || s.status === "LATE" ? s.score : null, usual, confirmed);
    if (m) baseline[s.date] = m;
  }
  // "Your usual" (median of the last 28 confirmed scores), shown only once there are enough confirmed days,
  // the same gate as the above/around/below markers and Your journey.
  const min = thresholds.your_usual_min_confirmed_days;
  const your_usual = usual !== null && confirmed >= min
    ? { available: true as const, value: Math.round(usual * 10) / 10 }
    : { available: false as const, confirmed_days: confirmed, needed: Math.max(0, min - confirmed) };
  return {
    seven_day_average: sevenDayAverage(done.slice(-7)),
    your_usual,
    hide_charts: u.profile.hide_charts,
    experiments_offered: experimentsOn(),
    baseline,
    context: contextRanges({ cycle: extras.cycle, medicines: extras.medicines, medicineChanges: extras.medicineChanges, observations: all.data.observations }, on10, all.summaries[0]?.date ?? u.today, u.today),
  };
}
