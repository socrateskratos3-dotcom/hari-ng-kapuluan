-- Hari ng Kapuluan: the ranking of the weekly contest. Run setup.sql, ranking.sql and samahan.sql first, then paste all of this into the
-- Supabase SQL editor and run it. It is safe to run again: it never deletes a kingdom, and it keeps the scores.

create table if not exists public.contest_scores (
  user_id uuid not null references public.rulers (user_id) on delete cascade,
  week int not null,
  points int not null,
  -- When this score was reached; the first to reach it stands higher.
  since timestamptz not null default clock_timestamp(),
  primary key (user_id, week)
);
create index if not exists contest_scores_of on public.contest_scores (week, points desc, since);
alter table public.contest_scores enable row level security;
revoke all on public.contest_scores from public, anon, authenticated;

-- The number of a week: Mondays 04:00, Philippine time. The game counts weeks the same way.
create or replace function public.contest_week(p_at timestamptz) returns int
language sql immutable set search_path = '' as $$ select floor((floor((extract(epoch from p_at) + 4 * 3600) / 86400) + 3) / 7)::int $$;

-- Reads the points of this week from a save. The most honest points for each contest, in the order of the weeks, are checked
-- against the game's own rules by src/tests/unit/contest.test.ts. The server cannot tell a careful forgery from an honest score.
create or replace function public.score_contest(p_user uuid, p_save text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  limits constant int[] := array[20000,6000,20000,300000,60000,6000];
  w int := public.contest_week(clock_timestamp()); c jsonb; n numeric;
begin
  c := ((p_save::jsonb ->> 'payload')::jsonb) -> 'contest';
  n := (c ->> 'points')::numeric;
  if c is null or n is null or (c ->> 'week')::numeric <> w then return; end if;
  if n <= 0 or n <> floor(n) or n > limits[w % array_length(limits, 1) + 1]
    or not exists (select 1 from public.rulers where user_id = p_user and fair and not hidden) then
    delete from public.contest_scores where user_id = p_user and week = w;
    return;
  end if;
  insert into public.contest_scores as s (user_id, week, points) values (p_user, w, n::int)
    on conflict (user_id, week) do update set points = excluded.points, since = clock_timestamp() where s.points <> excluded.points;
exception when others then return; -- a strange save is only left out
end $$;

-- After each save. The name puts it behind the trigger "rank_kingdom", which checks the kingdom first.
create or replace function public.score_kingdom() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.score_contest(new.user_id, new.save);
  return null;
end $$;
drop trigger if exists score_kingdom on public.kingdoms;
create trigger score_kingdom after update of save on public.kingdoms for each row execute function public.score_kingdom();

create or replace function public.contest_places(p_week int) returns table (user_id uuid, place bigint, name text, points int)
language sql stable set search_path = '' as $$
  select s.user_id, row_number() over (order by s.points desc, s.since, s.user_id), r.name, s.points
    from public.contest_scores s join public.rulers r using (user_id) where s.week = p_week and r.fair and not r.hidden
$$;

-- This week's best 50 rulers and best 20 samahan, the player's own place, and how last week ended.
create or replace function public.view_contest() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); w int := public.contest_week(clock_timestamp()); out jsonb; last jsonb;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  perform public.score_contest(k.user_id, k.save) from public.kingdoms k where k.user_id = me and k.save is not null;
  delete from public.contest_scores where user_id = me and week < w - 4;
  select jsonb_build_object('week', w, 'ranked', exists (select 1 from public.rulers where user_id = me),
      'seconds', ceil(((w + 1) * 7 - 3) * 86400 - 4 * 3600 - extract(epoch from clock_timestamp())),
      'top', coalesce(jsonb_agg(jsonb_build_object('place', p.place, 'name', p.name, 'points', p.points, 'me', p.user_id = me) order by p.place) filter (where p.place <= 50), '[]'::jsonb),
      'mine', (jsonb_agg(jsonb_build_object('place', p.place, 'points', p.points)) filter (where p.user_id = me)) -> 0)
    into out from public.contest_places(w) p;
  select jsonb_build_object('week', w - 1,
      'top', coalesce(jsonb_agg(jsonb_build_object('place', p.place, 'name', p.name, 'points', p.points, 'me', p.user_id = me) order by p.place) filter (where p.place <= 3), '[]'::jsonb),
      'mine', (jsonb_agg(jsonb_build_object('place', p.place, 'points', p.points)) filter (where p.user_id = me)) -> 0)
    into last from public.contest_places(w - 1) p;
  return out || jsonb_build_object('last', last, 'unions', (
    select coalesce(jsonb_agg(jsonb_build_object('place', u.place, 'name', u.name, 'color', u.color, 'sign', u.sign, 'points', u.points, 'me', u.me) order by u.place), '[]'::jsonb)
      from (select row_number() over (order by sum(p.points) desc, max(s.made), s.id) as place, s.name, s.color, s.sign, sum(p.points) as points, bool_or(p.user_id = me) as me
        from public.contest_places(w) p join public.samahan_members m using (user_id) join public.samahan s on s.id = m.samahan_id
        where not s.hidden group by s.id) u where u.place <= 20));
end $$;

revoke all on function public.contest_week(timestamptz), public.score_contest(uuid, text), public.score_kingdom(), public.contest_places(int), public.view_contest() from public, anon, authenticated;
grant execute on function public.view_contest() to authenticated;
