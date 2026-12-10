import { ApiError, ok, route } from "@/server/http";
import { loadUser } from "@/server/userdata";
import { loadBundle } from "@/server/insights";
import { exploratoryPatternsOn } from "@/server/availability";
import { factorDays, factorPatterns, type DailyCheck } from "@/lib/domain/factor-patterns";
import { COMPARISON_LINE, FACTOR_PATTERNS_NOTE, TRIGGERS_FOOTER } from "@/lib/wording";
import { addDays, diffDays, isDate } from "@/lib/time";

// P2: bowel and daily-check comparisons (analytical spec D, section 3). Pro, like Possible triggers,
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
  const { data, error } = await ctx.db.from("daily_checks").select("date,sleep_hours,mood,energy")
    .eq("user_id", ctx.userId).gte("date", b.input.from).lte("date", b.input.to);
  if (error) throw error;
  const days = factorDays(b.extras.bowel, b.input.reviews, (data ?? []) as DailyCheck[], u.periods);
  const result = factorPatterns(b.input, days);
  const decorate = (c: (typeof result.worth_watching)[number]) => ({
    ...c, with_dates: c.with_dates.slice(-12).reverse(), without_dates: c.without_dates.slice(-12).reverse(), fixed_line: COMPARISON_LINE,
  });
  return ok({
    ...result, date_format: u.profile.date_format,
    worth_watching: result.worth_watching.map(decorate), no_clear_difference: result.no_clear_difference.map(decorate),
    not_enough_data: result.not_enough_data.map(decorate),
    note: FACTOR_PATTERNS_NOTE, footer: TRIGGERS_FOOTER, comparison_line: COMPARISON_LINE,
  });
});
