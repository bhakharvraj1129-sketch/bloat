-- D01: an eight-week activation cohort, with each country and interval reported separately.
-- Use UTC calendar days, with the onboarding day as day 1. Only event categories and
-- counts leave the database; the report contains no individual records or event properties.
create function public.srv_beta_country_metrics(p_secret text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  as_of date := (now() at time zone 'UTC')::date;
  result jsonb;
begin
  perform private.assert_secret(p_secret);
  with countries(country) as (values ('US'), ('CA'), ('IN')),
  members as (
    select user_id, residence_country as country, (onboarding_completed_at at time zone 'UTC')::date as joined
    from public.profiles
    where onboarding_completed_at >= ((as_of - 55)::timestamp at time zone 'UTC')
      and onboarding_completed_at < ((as_of + 1)::timestamp at time zone 'UTC')
  ), activity as (
    select m.user_id, m.country, m.joined,
      bool_or(events.name <> 'upgrade_tapped' and events.day_number between 5 and 7) as engaged_5_7,
      bool_or(events.name <> 'upgrade_tapped' and events.day_number between 24 and 30) as engaged_24_30,
      bool_or(events.name <> 'upgrade_tapped' and events.event_day >= as_of - 7) as active_recently,
      bool_or(events.name = 'upgrade_tapped' and events.event_day >= as_of - 7) as upgrade_recently
    from members m
    left join lateral (
      select e.name, (e.at at time zone 'UTC')::date as event_day,
        (e.at at time zone 'UTC')::date - m.joined + 1 as day_number
      from public.product_events e
      where e.user_id = m.user_id
        and e.at >= (m.joined::timestamp at time zone 'UTC')
        and e.at < (as_of::timestamp at time zone 'UTC')
        and e.name in ('episode_started','meal_saved','activities_logged','morning_review_completed','upgrade_tapped')
    ) events on true
    group by m.user_id, m.country, m.joined
  ), safety as (
    select m.country, count(*) as open, count(*) filter (where q.created_at < now() - interval '7 days') as overdue
    from members m join public.review_queue q on q.user_id = m.user_id
    where q.reviewed_at is null
    group by m.country
  ), grouped as (
    select c.country, count(a.user_id) as enrolled,
      count(*) filter (where a.joined <= as_of - 7) as eligible_5_7,
      count(*) filter (where a.joined <= as_of - 7 and a.engaged_5_7) as retained_5_7,
      count(*) filter (where a.joined <= as_of - 30) as eligible_24_30,
      count(*) filter (where a.joined <= as_of - 30 and a.engaged_24_30) as retained_24_30,
      count(*) filter (where a.active_recently) as active_last_7_days,
      count(*) filter (where a.active_recently and a.upgrade_recently) as active_upgrade_taps,
      coalesce(s.open, 0) as open_safety_reviews, coalesce(s.overdue, 0) as overdue_safety_reviews
    from countries c
    left join activity a on a.country = c.country
    left join safety s on s.country = c.country
    group by c.country, s.open, s.overdue
  )
  select jsonb_build_object('as_of_utc', as_of, 'countries', jsonb_agg(to_jsonb(g) order by g.country))
  into result from grouped g;
  return result;
end $$;

revoke all on function public.srv_beta_country_metrics(text) from public, authenticated;
grant execute on function public.srv_beta_country_metrics(text) to anon;
