import { PERIOD_CHOICE_QUESTION, PERIOD_PROFILE_QUESTION } from "@/lib/domain/periods";
import { periodsAvailable } from "@/server/periods";
import { ok, route } from "@/server/http";
import { loadAnswers, loadUser } from "@/server/userdata";
import { daysView, mealsOn } from "@/server/days";
import { dayRows, historyFrom, progressCounter, weekStrip } from "@/server/overview";
import { addDays, analysisDate, localParts, weekStart, weekday, zoneForDate } from "@/lib/time";
import { dueReminders, RELIEF_LOOKBACK_HOURS, type PendingAction, type Reminder } from "@/lib/domain/reminders";
import { ACTIONS } from "@/lib/domain/action-outcomes";
import { sevenDayAverage } from "@/lib/domain/day";
import { isPaused } from "@/lib/domain/plan";
import { thresholds, activity, label } from "@/lib/registry";
import { ApiError } from "@/server/http";
import { diaryActions } from "@/server/diary-actions";
import { todayExtras } from "@/server/today";
import { featuresOff, featureOff, typedReviewOn, typedReviewRequested } from "@/server/availability";
import { CONSENT_RECONFIRM } from "@/lib/wording";

// Everything Today needs in one answer: open episode, pending review, plan, flags.
export const GET = route({}, async (ctx) => {
  let u;
  try {
    u = await loadUser(ctx.db, ctx.userId, ctx.now);
  } catch (e) {
    if (e instanceof ApiError && e.code === "ONBOARDING_PENDING") {
      return ok({ onboarded: false, plan: ctx.plan });
    }
    throw e;
  }
  const from = historyFrom(u);
  const yesterday = addDays(u.today, -1);
  const start = `${addDays(u.today, -1)}T00:00:00.000Z`;
  const end = `${addDays(u.today, 2)}T00:00:00.000Z`;
  const onToday = (at: string) => analysisDate(Date.parse(at), u.periods) === u.today;
  const [view, { data: followed }, { data: reviewRow }, answers, { data: impact }, { data: consentRows }, { data: bowel }, { data: exercise }, actionRows] = await Promise.all([
    daysView(ctx.db, ctx.userId, u, from, u.today, ctx.now),
    ctx.db.from("followed_activities").select("activity_id,position").eq("user_id", ctx.userId).order("position"),
    ctx.db.from("day_reviews").select("date").eq("user_id", ctx.userId).eq("date", yesterday).maybeSingle(),
    loadAnswers(ctx.db, ctx.userId),
    ctx.db.from("weekly_impacts").select("week_start").eq("user_id", ctx.userId).eq("week_start", weekStart(addDays(weekStart(u.today), -1))).maybeSingle(),
    ctx.db.from("consents").select("type,version,granted_at,created_at").eq("user_id", ctx.userId).in("type", Object.keys(CONSENT_RECONFIRM)).order("created_at"),
    ctx.plan === "pro" ? ctx.db.from("bowel_movements").select("id,occurred_at").eq("user_id", ctx.userId).gte("occurred_at", start).lt("occurred_at", end) : Promise.resolve({ data: [] }),
    ctx.plan === "pro" ? ctx.db.from("exercise_records").select("id,started_at,type,minutes").eq("user_id", ctx.userId).gte("started_at", start).lt("started_at", end) : Promise.resolve({ data: [] }),
    diaryActions(ctx, u, u.today),
  ]);
  const { data: reminderRows } = await ctx.db.from("reminders").select("kind,local_time,delay_minutes,medicine_id,enabled").eq("user_id", ctx.userId);
  const reminders = ((reminderRows ?? []) as Reminder[]).filter((r) => r.enabled);
  const periodsOn = periodsAvailable(answers);
  // Only what a switched-on reminder needs is read; with every reminder off nothing more is loaded.
  const [medicineRows, pendingActions, periodToday] = await Promise.all([
    reminders.some((r) => r.kind === "medicine")
      ? ctx.db.from("medicines").select("id,name").eq("user_id", ctx.userId).then((r) => (r.data ?? []) as Array<{ id: string; name: string }>)
      : Promise.resolve([]),
    reminders.some((r) => r.kind === "relief_followup")
      ? ctx.db.from("episode_actions").select("id,episode_id,kind,tried_at,episode_action_followups(id)").eq("user_id", ctx.userId)
        .gte("tried_at", new Date(ctx.now - RELIEF_LOOKBACK_HOURS * 3600_000).toISOString()).not("kind", "in", "(none,medicine)")
        .then((r) => ((r.data ?? []) as Array<{ id: string; episode_id: string; kind: keyof typeof ACTIONS; tried_at: string; episode_action_followups: unknown[] | null }>)
          .filter((a) => !a.episode_action_followups?.length)
          .map((a): PendingAction => ({ id: a.id, episode_id: a.episode_id, label: ACTIONS[a.kind] ?? "something you tried", tried_at: a.tried_at, date: analysisDate(Date.parse(a.tried_at), u.periods) })))
      : Promise.resolve([] as PendingAction[]),
    periodsOn && reminders.some((r) => r.kind === "period")
      ? ctx.db.from("cycle_events").select("id").eq("user_id", ctx.userId).eq("date", u.today).limit(1).then((r) => (r.data ?? []).length > 0)
      : Promise.resolve(true),
  ]);
  const today = view.summaries[view.summaries.length - 1]!;
  const ySummary = view.summaries.find((s) => s.date === yesterday);
  const open = view.data.episodes.find((e) => e.state === "OPEN") ?? null;
  const { data: openRow } = open ? { data: open } : await ctx.db.from("episodes").select("*").eq("user_id", ctx.userId).eq("state", "OPEN").maybeSingle();
  let openEpisode = null;
  if (openRow) {
    const { data: samples } = await ctx.db.from("strength_samples").select("strength,observed_at").eq("user_id", ctx.userId).eq("episode_id", openRow.id).order("observed_at");
    const openMs = ctx.now - Date.parse(openRow.started_at);
    openEpisode = {
      id: openRow.id, started_at: openRow.started_at, start_precision: openRow.start_precision, revision: openRow.revision,
      samples: samples ?? [], current_strength: samples?.length ? samples[samples.length - 1]!.strength : null,
      // EP-07: asked on app open once an episode has been open 8 hours. The timer alone proves nothing.
      ask_still_happening: openMs >= thresholds.still_happening_after_hours * 3600_000,
    };
  }
  // A required consent given with wording that has since changed (D33) is asked again once.
  const latestConsent = new Map<string, { version: string; granted_at: string | null }>();
  for (const c of consentRows ?? []) latestConsent.set(c.type as string, { version: c.version as string, granted_at: c.granted_at as string | null });
  const consentsDue = (Object.entries(CONSENT_RECONFIRM) as Array<[string, string]>)
    .filter(([type, from]) => { const c = latestConsent.get(type); return !!c?.granted_at && c.version < from; })
    .map(([type]) => type);

  const timeline = [
    ...actionRows.map(row => ({ kind: "action" as const, id: row.id, at: row.at, text: row.text, followup: row.followup, episodeId: row.episodeId })),
    ...mealsOn(u.today, u, view.data).map((m) => ({ kind: "meal" as const, id: m.id, at: m.time_precision === "unknown" ? null : m.eaten_at, text: m.dish_text })),
    ...view.data.episodes.filter((e) => analysisDate(Date.parse(e.started_at), u.periods) === u.today).map((e) => {
      const strengths = view.data.samples.filter((s) => s.episode_id === e.id).map((s) => s.strength);
      // Design v3 day ribbon: when it ended and each reading, so Today can draw the strength steps (additive fields).
      const readings = view.data.samples.filter((s) => s.episode_id === e.id).map((s) => ({ strength: s.strength, observed_at: s.observed_at }));
      return { kind: "episode" as const, id: e.id, at: e.started_at, text: "Bloating", strongest: strengths.length ? Math.max(...strengths) : null, open: e.state === "OPEN", ended_at: e.ended_at ?? null, samples: readings };
    }),
    ...view.data.observations.filter((o) => o.date === u.today && o.answer === "yes").map((o) => ({
      kind: "activity" as const, id: o.id, activity_id: o.activity_id, at: o.observed_at ?? null, text: activity(o.activity_id)?.label ?? o.activity_id,
    })),
    ...(bowel ?? []).filter((entry) => onToday(entry.occurred_at)).map((entry) => ({ kind: "bowel" as const, id: entry.id, at: entry.occurred_at, text: "Bowel movement" })),
    ...(exercise ?? []).filter((entry) => onToday(entry.started_at)).map((entry) => ({ kind: "exercise" as const, id: entry.id, at: entry.started_at, text: label("EX-01", entry.type), minutes: entry.minutes })),
  ].sort((a, b) => {
    if (!a.at || !b.at) return Number(!a.at) - Number(!b.at);
    return Date.parse(a.at) - Date.parse(b.at) || a.id.localeCompare(b.id);
  });

  const on10 = (answers["ON-10"] as string[] | undefined) ?? [];
  const extras = await todayExtras(ctx, u, view, answers, (followed ?? []).map((row) => row.activity_id as string));
  return ok({
    onboarded: true,
    plan: ctx.plan,
    // Features this deployment does not offer (invited beta): screens hide their buttons and links.
    unavailable: featuresOff(),
    typed_meal_review: typedReviewOn(),
    photo_coming_soon: typedReviewRequested() && featureOff("meal_photos"),
    paused: isPaused(ctx.entitlement, ctx.now),
    profile: {
      gender: answers[PERIOD_PROFILE_QUESTION] ?? null,
      periods_choice: answers[PERIOD_CHOICE_QUESTION] ?? null,
      preferred_name: u.profile.preferred_name ?? null,
      // False until D44 adds the column. Profile explains the unavailable editor.
      name_available: "preferred_name" in u.profile, country: u.profile.residence_country, region: u.profile.region, time_zone: u.profile.time_zone, analysis_time_zone: u.profile.analysis_time_zone,
      units: u.profile.units, date_format: u.profile.date_format, logging_mode: u.profile.logging_mode,
      watched_groups: u.profile.watched_groups, goals: u.profile.goals, cuisines: u.profile.cuisines, food_preferences: u.profile.food_preferences,
      keep_meal_photos: u.profile.keep_meal_photos, hide_charts: u.profile.hide_charts, revision: u.profile.revision,
    },
    today: {
      date: u.today,
      // Today never shows a confirmed Bloat Score: only the highest reading logged so far.
      highest_logged: today.highestLogged, provisional_zero: today.provisionalZero,
      // When "No bloating so far today" was noted (the day ribbon marks it); only while it still stands.
      no_bloating_at: today.provisionalZero ? view.data.marks.find((m) => m.date === u.today)?.no_bloating_at ?? null : null,
      episodes: today.episodeCount, duration_ms: today.durationMs, duration_partial: today.durationPartial,
    },
    today_overview: {
      started: from,
      days: dayRows(u, { ...view, summaries: view.summaries.slice(-7) }),
      seven_day_average: ctx.plan === "pro"
        ? sevenDayAverage(view.summaries.filter((day) => day.date < u.today).slice(-7))
        : null,
    },
    open_episode: openEpisode,
    pending_review: !reviewRow && yesterday >= from ? { date: yesterday, highest_logged: ySummary?.highestLogged ?? null } : null,
    // Optional reminders (v4.6): due after the chosen local time, only while their task is still open.
    reminders_due: dueReminders(reminders, (({ h, mi }) => ({ hour: h, minute: mi, ms: ctx.now }))(localParts(ctx.now, zoneForDate(u.today, u.periods))), {
      meals: mealsOn(u.today, u, view.data).length === 0,
      evening: today.episodeCount === 0 && !today.provisionalZero && !open,
      morning_review: !reviewRow && yesterday >= from,
      // Period reminders exist only while period tracking is shown, and stop once today has a record.
      period: periodsOn && !periodToday,
    }, medicineRows, pendingActions),
    weekly_impact_due: weekday(u.today) === 1 && !impact,
    followed: (followed ?? []).map((f) => f.activity_id),
    cycle_context: on10.includes("cycle_context"),
    periods_available: periodsOn,
    health_context: {
      options: on10,
      age_range: typeof answers["ON-14"] === "string" ? answers["ON-14"] : null,
      cycle_stage: typeof answers["ON-15"] === "string" ? answers["ON-15"] : null,
    },
    progress: progressCounter(u, view),
    consents_due: consentsDue,
    // This week, Monday first: which days have anything logged (no scores, no judgement).
    week: weekStrip(u, view),
    timeline,
    ...extras,
  });
});
