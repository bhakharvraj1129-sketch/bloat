create table public.episode_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  episode_id uuid not null,
  kind text not null check (kind in ('walk','rest','position','warmth','other','none')),
  tried_at timestamptz not null,
  zone text not null,
  offset_min integer not null,
  precision text not null check (precision in ('exact','approximate')),
  duration_minutes integer check (duration_minutes between 1 and 1440),
  note text check (char_length(note) <= 500),
  revision integer not null default 1,
  unique (id, episode_id, user_id),
  foreign key (episode_id, user_id) references public.episodes (id, user_id) on delete cascade
);
create index episode_actions_owner_episode_idx on public.episode_actions (user_id, episode_id, tried_at, id);
alter table public.episode_actions enable row level security;
create policy episode_actions_owner on public.episode_actions for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.episode_actions to authenticated;

create table public.episode_action_followups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  episode_id uuid not null,
  action_id uuid not null,
  checked_at timestamptz not null,
  zone text not null,
  offset_min integer not null,
  precision text not null check (precision in ('exact','approximate')),
  feeling text not null check (feeling in ('better','same','worse','not_sure')),
  rating integer check (rating between 0 and 10),
  revision integer not null default 1,
  foreign key (action_id, episode_id, user_id) references public.episode_actions (id, episode_id, user_id) on delete cascade
);
create index episode_followups_owner_episode_idx on public.episode_action_followups (user_id, episode_id, checked_at, id);
alter table public.episode_action_followups enable row level security;
create policy episode_followups_owner on public.episode_action_followups for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.episode_action_followups to authenticated;
