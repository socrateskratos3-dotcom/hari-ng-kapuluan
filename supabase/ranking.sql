-- Hari ng Kapuluan: player ranking. Run setup.sql first, then paste all of this into the Supabase SQL editor and run it.
-- It is safe to run again: it never deletes a kingdom or a ruler's place.
-- To take a name off the ranking, set `hidden` to true for it in the table "rulers".

create table if not exists public.rulers (
  user_id uuid primary key references public.kingdoms (user_id) on delete cascade,
  name text not null,
  level int not null default 1,
  stages int not null default 0,
  stars int not null default 0,
  -- When this score was reached; the first to reach it stands higher.
  since timestamptz not null default clock_timestamp(),
  -- False while the kingdom breaks a rule of the game.
  fair boolean not null default false,
  hidden boolean not null default false
);
-- The highest floor won in the Endless Watchtower, and when.
alter table public.rulers add column if not exists tower int not null default 0;
alter table public.rulers add column if not exists tower_since timestamptz not null default clock_timestamp();
create unique index if not exists rulers_name on public.rulers (lower(name));
alter table public.rulers enable row level security;
revoke all on public.rulers from public, anon, authenticated;

-- Reads a save and checks what the server can know: levels and stages follow the rules, and the building work fits
-- in the time since the account was made. It cannot tell a careful forgery from an honest kingdom.
create or replace function public.check_kingdom(p_save text, p_made timestamptz) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  -- Checked against the game's own rules by src/tests/unit/ranking-rules.test.ts.
  -- "second": the Ruler XP that brings a second builder, and what two builders at once make of the time.
  -- "tower": the stage that opens it, its last floor, and a loose limit no honest army can pass (floors, and more for each Kingdom Level).
  rules constant jsonb := '{"fastest":0.65,"second":[8884,0.5],"tower":[5,200,20,10],"maxLevel":10,"others":2,"growth":1.9,"firstFactor":0.5,"buildings":{"bahayHari":[1,5,1],"palayan":[1,2,1],"kahuyan":[1,2,1],"minahan":[2,2,0],"pandayan":[2,2,0],"pantalan":[3,2,0],"kamalig":[1,2,0],"tahanan":[1,2,1],"sanayan":[1,2,0],"bulwagan":[2,2,0]},"stageLevels":[1,1,1,1,1,3,3,3,3,3,5,5,5,5,5,7,7,7,7,7,9,9,9,9,9,10,10,10,10,10,10,10,10,10,10]}';
  -- Head start for kingdoms begun before accounts existed.
  head_start constant interval := '1 day';
  d jsonb; built jsonb; stage jsonb; id text; r jsonb;
  hari int; lv int; ready int := 0; minutes numeric := 0;
  n int := 0; won int := 0; stars int := 0; open boolean := true; fair boolean := true; floor int := 0;
begin
  d := ((p_save::jsonb) ->> 'payload')::jsonb;
  built := (d -> 'economy' -> 'buildings') || (d -> 'facilities');
  hari := (built ->> 'bahayHari')::int;
  for id, r in select * from jsonb_each(rules -> 'buildings') loop
    lv := (built ->> id)::int;
    if lv is null or lv < 0 or lv > (rules ->> 'maxLevel')::int or lv > hari or (lv > 0 and hari < (r ->> 0)::int) then fair := false; end if;
    if id <> 'bahayHari' and lv >= hari - 1 then ready := ready + 1; end if;
    for i in (r ->> 2)::int + 1 .. least(lv, 50) loop
      minutes := minutes + (r ->> 1)::numeric * case when i = 1 then (rules ->> 'firstFactor')::numeric else (rules ->> 'growth')::numeric ^ (i - 2) end;
    end loop;
  end loop;
  if hari < 1 or (hari > 1 and ready < (rules ->> 'others')::int) then fair := false; end if;
  if coalesce((d #>> '{ruler,xp}')::numeric, 0) >= (rules #>> '{second,0}')::numeric then minutes := minutes * (rules #>> '{second,1}')::numeric; end if;
  -- Builder heroes and the help of a samahan make the work shorter, down to "fastest" of it.
  if minutes * (rules ->> 'fastest')::numeric * interval '1 minute' > clock_timestamp() - p_made + head_start then fair := false; end if;
  for stage in select * from jsonb_array_elements(d -> 'stageStars') loop
    n := n + 1;
    lv := (stage #>> '{}')::int;
    if lv < 0 or lv > 3 or (lv > 0 and (not open or n > jsonb_array_length(rules -> 'stageLevels') or hari < (rules -> 'stageLevels' ->> (n - 1))::int)) then fair := false; end if;
    open := lv > 0;
    won := won + least(lv, 1);
    stars := stars + lv;
  end loop;
  -- Saves from before the watchtower have no floor.
  floor := coalesce((d #>> '{challenge,floor}')::int, 0);
  if floor < 0 or floor > (rules #>> '{tower,1}')::int or floor > (rules #>> '{tower,2}')::int + (rules #>> '{tower,3}')::int * hari
    or (floor > 0 and won < (rules #>> '{tower,0}')::int) then fair := false; end if;
  return jsonb_build_object('level', hari, 'stages', won, 'stars', stars, 'tower', floor, 'fair', coalesce(fair, false));
exception when others then
  return jsonb_build_object('level', 1, 'stages', 0, 'stars', 0, 'tower', 0, 'fair', false);
end $$;

-- Each save of a ranked kingdom is checked and scored. This never stops the save itself.
create or replace function public.rank_kingdom() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c jsonb;
begin
  if not exists (select 1 from public.rulers where user_id = new.user_id) then return null; end if;
  c := public.check_kingdom(new.save, (select created_at from auth.users where id = new.user_id));
  update public.rulers set
    since = case when (level, stages, stars) is distinct from ((c ->> 'level')::int, (c ->> 'stages')::int, (c ->> 'stars')::int) then clock_timestamp() else since end,
    tower_since = case when tower <> (c ->> 'tower')::int then clock_timestamp() else tower_since end, tower = (c ->> 'tower')::int,
    level = (c ->> 'level')::int, stages = (c ->> 'stages')::int, stars = (c ->> 'stars')::int, fair = (c ->> 'fair')::boolean
    where user_id = new.user_id;
  return null;
exception when others then return null;
end $$;
drop trigger if exists rank_kingdom on public.kingdoms;
create trigger rank_kingdom after update of save on public.kingdoms for each row execute function public.rank_kingdom();

-- Joins the ranking, or changes the name shown there.
create or replace function public.join_ranking(p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare n text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'); k public.kingdoms; c jsonb;
begin
  select * into k from public.kingdoms where user_id = auth.uid();
  if not found or k.save is null then raise exception 'not allowed' using errcode = '42501'; end if;
  if length(n) not between 3 and 16 or n !~ '^[A-Za-zÑñ]+([ ''-][A-Za-zÑñ]+)*$'
    or n ~* '(fuck|putang|tangina|gago|cunt|nigg|rapist|hitler)' or n ~* '\m(puta|shit|bobo|admin|administrator|moderator)\M' then
    return jsonb_build_object('problem', 'bad_name');
  end if;
  c := public.check_kingdom(k.save, (select created_at from auth.users where id = auth.uid()));
  insert into public.rulers (user_id, name, level, stages, stars, tower, fair)
    values (auth.uid(), n, (c ->> 'level')::int, (c ->> 'stages')::int, (c ->> 'stars')::int, (c ->> 'tower')::int, (c ->> 'fair')::boolean)
    on conflict (user_id) do update set name = excluded.name;
  return '{}'::jsonb;
exception when unique_violation then return jsonb_build_object('problem', 'name_taken');
end $$;

create or replace function public.leave_ranking() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.rulers where user_id = auth.uid() and not hidden;
end $$;

-- The best 50 rulers, the best 50 climbers of the watchtower, and the player's own place.
create or replace function public.view_ranking() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare top jsonb; mine jsonb; climbers jsonb;
begin
  if auth.uid() is null then raise exception 'not allowed' using errcode = '42501'; end if;
  with r as (
    select user_id, row_number() over (order by level desc, stages desc, stars desc, since, user_id) as place, name, level, stages, stars
      from public.rulers where fair and not hidden
  )
  select (select coalesce(jsonb_agg(jsonb_build_object('place', place, 'name', name, 'level', level, 'stages', stages, 'stars', stars, 'me', user_id = auth.uid()) order by place), '[]'::jsonb) from r where place <= 50),
         (select jsonb_build_object('name', m.name, 'level', m.level, 'stages', m.stages, 'stars', m.stars, 'place', r.place) from public.rulers m left join r using (user_id) where m.user_id = auth.uid())
    into top, mine;
  select coalesce(jsonb_agg(jsonb_build_object('place', t.place, 'name', t.name, 'floor', t.tower, 'me', t.user_id = auth.uid()) order by t.place), '[]'::jsonb) into climbers
    from (select user_id, name, tower, row_number() over (order by tower desc, tower_since, user_id) as place from public.rulers where fair and not hidden and tower > 0) t
    where t.place <= 50;
  return jsonb_build_object('top', top, 'mine', mine, 'climbers', climbers);
end $$;

revoke all on function public.check_kingdom(text, timestamptz), public.rank_kingdom(), public.join_ranking(text), public.leave_ranking(), public.view_ranking() from public, anon, authenticated;
grant execute on function public.join_ranking(text), public.leave_ranking(), public.view_ranking() to authenticated;
