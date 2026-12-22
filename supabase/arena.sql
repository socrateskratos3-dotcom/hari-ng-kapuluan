-- Hari ng Kapuluan: the Arena, battles between players. Run setup.sql and ranking.sql first, then paste all of this into
-- the Supabase SQL editor and run it. It is safe to run again: it deletes nothing.
-- The battles themselves run in the server function "arena"; only that function may use the arena_... functions below.

create table if not exists public.arena (
  user_id uuid primary key references public.kingdoms (user_id) on delete cascade,
  tag uuid not null unique default gen_random_uuid(), -- what other players' games call this army
  side jsonb not null,  -- the defending army as the battle needs it
  army jsonb not null,  -- what other players may see of it
  points int not null default 1000,
  season text not null,
  reached timestamptz not null default clock_timestamp()
);
create table if not exists public.arena_battles (
  id bigint generated always as identity primary key,
  day date not null,
  attacker uuid not null references auth.users (id) on delete cascade,
  defender uuid not null references auth.users (id) on delete cascade,
  won boolean not null, -- by the attacker
  attacker_change int not null,
  defender_change int not null,
  at timestamptz not null default clock_timestamp(),
  unique (attacker, day, defender)
);
create index if not exists arena_battles_defender on public.arena_battles (defender, at desc);
alter table public.arena enable row level security;
alter table public.arena_battles enable row level security;
revoke all on public.arena, public.arena_battles from public, anon, authenticated;

-- A day begins at 04:00 in the Philippines, and points start again at 1000 each month.
create or replace function public.arena_day() returns date language sql stable set search_path = '' as
$$ select ((now() at time zone 'Asia/Manila') - interval '4 hours')::date $$;
create or replace function public.arena_points(a public.arena) returns int language sql stable set search_path = '' as
$$ select case when a.season = to_char(public.arena_day(), 'YYYY-MM') then a.points else 1000 end $$;

-- The three rulers a player can attack now: close in Kingdom Level first, then in points, and not fought today.
create or replace function public.arena_offers(p_user uuid) returns table (user_id uuid) language sql stable set search_path = '' as $$
  select a.user_id
  from public.arena a join public.rulers r using (user_id), public.arena me join public.rulers mine using (user_id)
  where me.user_id = p_user and a.user_id <> p_user and r.fair and not r.hidden and abs(r.level - mine.level) <= 3
    and not exists (select 1 from public.arena_battles b where b.attacker = p_user and b.day = public.arena_day() and b.defender = a.user_id)
  order by abs(r.level - mine.level), abs(public.arena_points(a) - public.arena_points(me)), a.user_id
  limit 3
$$;

-- Everything the Arena screen shows.
create or replace function public.view_arena() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); mine jsonb; offers jsonb; top jsonb; log jsonb;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  with s as (
    select a.user_id, r.name, public.arena_points(a) as points,
      row_number() over (order by public.arena_points(a) desc, a.reached, a.user_id) as place
    from public.arena a join public.rulers r using (user_id) where r.fair and not r.hidden
  )
  select (select coalesce(jsonb_agg(jsonb_build_object('place', place, 'name', name, 'points', points, 'me', user_id = me) order by place), '[]'::jsonb) from s where place <= 20),
    (select jsonb_build_object('army', a.army, 'points', public.arena_points(a), 'place', s.place) from public.arena a left join s using (user_id) where a.user_id = me)
    into top, mine;
  select coalesce(jsonb_agg(jsonb_build_object('tag', a.tag, 'name', r.name, 'level', r.level, 'points', public.arena_points(a), 'army', a.army)), '[]'::jsonb) into offers
    from public.arena_offers(me) o join public.arena a using (user_id) join public.rulers r using (user_id);
  select coalesce(jsonb_agg(jsonb_build_object('name', r.name, 'attacked', b.attacker = me, 'won', b.won = (b.attacker = me),
      'change', case when b.attacker = me then b.attacker_change else b.defender_change end, 'agoSeconds', floor(extract(epoch from now() - b.at))) order by b.at desc), '[]'::jsonb) into log
    from (select * from public.arena_battles where attacker = me or defender = me order by at desc limit 10) b
    left join public.rulers r on r.user_id = case when b.attacker = me then b.defender else b.attacker end and not r.hidden;
  return jsonb_build_object('ranked', exists (select 1 from public.rulers where user_id = me and fair and not hidden), 'mine', mine, 'offers', offers, 'top', top, 'log', log,
    'left', greatest(0, 5 - (select count(*) from public.arena_battles where attacker = me and day = public.arena_day())),
    'seasonEnds', floor(extract(epoch from ((date_trunc('month', public.arena_day()) + interval '1 month 4 hours') at time zone 'Asia/Manila') - now())));
end $$;

-- For the server function: the player's kingdom, and the defending army it attacks if a tag is given.
create or replace function public.arena_load(p_user uuid, p_tag uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare k text; foe record;
begin
  select save into k from public.kingdoms where user_id = p_user;
  if k is null or not exists (select 1 from public.rulers where user_id = p_user and fair and not hidden) then return jsonb_build_object('problem', 'not_ranked'); end if;
  if p_tag is null then return jsonb_build_object('save', k); end if;
  if not exists (select 1 from public.arena where user_id = p_user) then return jsonb_build_object('problem', 'no_army'); end if;
  if (select count(*) from public.arena_battles where attacker = p_user and day = public.arena_day()) >= 5 then return jsonb_build_object('problem', 'no_fights'); end if;
  select a.side, a.army, r.name into foe from public.arena_offers(p_user) o join public.arena a using (user_id) join public.rulers r using (user_id) where a.tag = p_tag;
  if not found then return jsonb_build_object('problem', 'gone'); end if;
  return jsonb_build_object('save', k, 'side', foe.side, 'army', foe.army, 'name', foe.name);
end $$;

create or replace function public.arena_defend(p_user uuid, p_side jsonb, p_army jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.arena (user_id, side, army, season) values (p_user, p_side, p_army, to_char(public.arena_day(), 'YYYY-MM'))
    on conflict (user_id) do update set side = excluded.side, army = excluded.army;
  return '{}'::jsonb;
end $$;

-- Records a battle the server function has run. The result counts only if the attack was still allowed.
create or replace function public.arena_finish(p_user uuid, p_tag uuid, p_won boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare foe uuid; mine int; theirs int; chance numeric; up int; down int; this_season text := to_char(public.arena_day(), 'YYYY-MM');
begin
  perform pg_advisory_xact_lock(hashtextextended('arena', 0)); -- one result at a time, so points and limits always add up
  if (select count(*) from public.arena_battles where attacker = p_user and day = public.arena_day()) >= 5 then return jsonb_build_object('problem', 'no_fights'); end if;
  select a.user_id into foe from public.arena_offers(p_user) o join public.arena a using (user_id) where a.tag = p_tag;
  if not found then return jsonb_build_object('problem', 'gone'); end if;
  select public.arena_points(a) into mine from public.arena a where a.user_id = p_user;
  select public.arena_points(a) into theirs from public.arena a where a.user_id = foe;
  chance := 1 / (1 + power(10::numeric, (theirs - mine) / 400.0)); -- how likely the attacker was to win, by points
  if p_won then up := greatest(5, round(40 * (1 - chance))); down := -round(20 * (1 - chance));
  else up := -round(20 * chance); down := round(20 * chance); end if;
  up := greatest(up, -mine); down := greatest(down, -theirs);
  update public.arena set points = mine + up, season = this_season, reached = clock_timestamp() where user_id = p_user;
  update public.arena set points = theirs + down, season = this_season, reached = clock_timestamp() where user_id = foe;
  insert into public.arena_battles (day, attacker, defender, won, attacker_change, defender_change) values (public.arena_day(), p_user, foe, p_won, up, down);
  return jsonb_build_object('change', up, 'points', mine + up);
end $$;

revoke all on function public.arena_day(), public.arena_points(public.arena), public.arena_offers(uuid), public.view_arena(), public.arena_load(uuid, uuid),
  public.arena_defend(uuid, jsonb, jsonb), public.arena_finish(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.view_arena() to authenticated;
grant execute on function public.arena_load(uuid, uuid), public.arena_defend(uuid, jsonb, jsonb), public.arena_finish(uuid, uuid, boolean) to service_role;
