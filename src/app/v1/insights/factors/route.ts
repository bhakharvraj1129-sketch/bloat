import { ApiError, ok, route } from "@/server/http";
import { loadUser } from "@/server/userdata";
import { loadBundle } from "@/server/insights";
import { exploratoryPatternsOn } from "@/server/availability";
import { factorDays, factorPatterns, SLEEP_BASELINE, type ReviewWithCoverage, type SleepRow } from "@/lib/domain/factor-patterns";
import { BOWEL_CONFLICT_NOTE, COMPARISON_LINE, FACTOR_PATTERNS_NOTE, TRIGGERS_FOOTER } from "@/lib/wording";
import { addDays, diffDays, isDate } from "@/lib/time";

// P2: bowel and sleep comparisons (analytical spec D, section 3). Pro, like Possible triggers,
// and only where BLOAT_EXPLORATORY_PATTERNS=1; the preview keeps it off until the owner approves (D54).
export const GET = route({ feature: "possible_triggers" }, async (ctx) => {
  if (!exploratoryPatternsOn()) throw new ApiError(404, "NOT_AVAILABLE", "These comparisons are unavailable.");
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const q = new URL(ctx.req.url).searchParams;
  const from = q.get("from"), to = q.get("to");
  let range: { from: string; to: string } | undefined;
  if (from || to) {
    if (!from || !to || !isDate(from) || !isDate(to) || from > to || diffDays(to, from) > 91) throw new ApiError(422, "VALIDATION", "That date range is not valid.");
    range = { from, to: to >= u.today ? addDays(u.today, -1) : to };
  }
  const b = await loadBundle(ctx.db, ctx.userId, u, ctx.now, ctx.plan, range);
  // Sleep records reach back 90 days before the range: the person's usual night is their own history.
  const { data, error } = await ctx.db.from("sleep_records").select("date,sleep_minutes,sleep_quality")
    .eq("user_id", ctx.userId).gte("date", addDays(b.input.from, -SLEEP_BASELINE.history_days)).lte("date", b.input.to);
  if (error) throw error;
  const f = factorDays(b.extras.bowel, b.input.reviews as ReviewWithCoverage[], (data ?? []) as SleepRow[], u.periods, b.input.to);
  const result = factorPatterns(b.input, f);
  const decorate = (c: (typeof result.worth_watching)[number]) => ({
    ...c, with_dates: c.with_dates.slice(-12).reverse(), without_dates: c.without_dates.slice(-12).reverse(), fixed_line: COMPARISON_LINE,
  });
  return ok({
    ...result, date_format: u.profile.date_format,
    worth_watching: result.worth_watching.map(decorate), no_clear_difference: result.no_clear_difference.map(decorate),
    not_enough_data: result.not_enough_data.map(decorate),
    note: FACTOR_PATTERNS_NOTE, bowel_conflict_note: BOWEL_CONFLICT_NOTE, footer: TRIGGERS_FOOTER, comparison_line: COMPARISON_LINE,
  });
});
