import { ApiError, ok, route } from "@/server/http";
import { loadUser } from "@/server/userdata";
import { loadBundle, triggersOf } from "@/server/insights";
import { experimentOffers } from "@/server/experiments";
import { experimentsOn, featureOff, swapExperimentsOn } from "@/server/availability";
import { experimentDef } from "@/lib/domain/experiments";
import { COMPARISON_LINE, FOLLOWED_ONLY_NOTE, TRIGGERS_FOOTER } from "@/lib/wording";
import { addDays, diffDays, isDate } from "@/lib/time";
import { thresholds } from "@/lib/registry";

export const GET = route({}, async (ctx) => {
  if (featureOff("possible_triggers")) throw new ApiError(403, "CAPABILITY_OFF", "These comparisons are unavailable.");
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const q = new URL(ctx.req.url).searchParams;
  const from = q.get("from"), to = q.get("to");
  let range: { from: string; to: string } | undefined;
  if (from || to) {
    if (!from || !to || !isDate(from) || !isDate(to) || from > to || diffDays(to, from) > 91) throw new ApiError(422, "VALIDATION", "That date range is not valid.");
    range = { from, to: to >= u.today ? addDays(u.today, -1) : to };
  }
  const b = await loadBundle(ctx.db, ctx.userId, u, ctx.now, ctx.plan, range);
  const t = triggersOf(b);
  const offers = ctx.plan === "pro" ? await experimentOffers(ctx.db, ctx.userId, u, b) : null;
  // "Try an experiment" only for experiments this deployment offers.
  const xOn = ctx.plan === "pro" && experimentsOn(), swapOn = swapExperimentsOn();
  const offerFor = (target: (typeof t.worth_watching)[number]["target"]) => {
    if (!xOn) return null;
    const hit = offers?.forTarget(target);
    return hit && (swapOn || experimentDef(hit.key)?.type !== "swap") ? hit : null;
  };
  const decorate = (c: (typeof t.worth_watching)[number]) => ({
    ...c, with_dates: c.with_dates.slice(-12).reverse(), without_dates: c.without_dates.slice(-12).reverse(),
    experiment: offerFor(c.target), fixed_line: COMPARISON_LINE,
  });
  return ok({
    ...t, date_format: u.profile.date_format,
    worth_watching: t.worth_watching.map(decorate), no_clear_difference: t.no_clear_difference.map(decorate),
    not_enough_data: t.not_enough_data.map(decorate),
    daily_food: t.daily_food.map((c) => ({
      ...decorate(c),
      message: `You eat ${c.target.label.toLowerCase()} almost every day, so your records can't compare it.${swapOn ? " A short swap experiment can." : ""}`,
    })),
    followed_note: FOLLOWED_ONLY_NOTE, footer: TRIGGERS_FOOTER, comparison_line: COMPARISON_LINE,
    experiments_offered: xOn,
    // Real counts for the "on their way" card: confirmed days so far and the fewest a comparison needs.
    progress: { confirmed_days: b.view.summaries.filter((s) => s.status === "CONFIRMED").length, confirmed_needed: thresholds.comparison_min_each_group * 2 },
  });
});
