-- Hari ng Kapuluan: wars between samahan. Run setup.sql, ranking.sql, arena.sql and samahan.sql first, then paste all of this
-- into the Supabase SQL editor and run it. It is safe to run again: it deletes nothing.
-- The battles run in the server function "arena"; only that function may use war_load and war_finish below.

create table if not exists public.samahan_seeks (
  samahan_id uuid primary key references public.samahan (id) on delete cascade,
  since timestamptz not null default clock_timestamp()
);
-- side_a and side_b keep the name and the banner, so that a war can be shown after a samahan ends.
create table if not exists public.samahan_wars (
  id bigint generated always as identity primary key,
  a uuid references public.samahan (id) on delete set null, b uuid references public.samahan (id) on delete set null,
  side_a jsonb not null, side_b jsonb not null,
  week int not null, starts timestamptz not null default clock_timestamp(), ends timestamptz not null,
  result int check (result between -1 and 1) -- 1: a won, -1: b won, 0: even; empty while it lasts
);
create index if not exists samahan_wars_a on public.samahan_wars (a, week);
create index if not exists samahan_wars_b on public.samahan_wars (b, week);
-- The defending armies as they were when the war began.
create table if not exists public.war_fighters (
  tag uuid primary key default gen_random_uuid(),
  war bigint not null references public.samahan_wars (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  is_a boolean not null, place int not null, level int not null, side jsonb not null, army jsonb not null,
  unique (war, user_id)
);
create index if not exists war_fighters_of on public.war_fighters (user_id);
create table if not exists public.war_battles (
  id bigint generated always as identity primary key,
  war bigint not null references public.samahan_wars (id) on delete cascade,
  fighter uuid not null references public.war_fighters (tag) on delete cascade,
  target uuid not null references public.war_fighters (tag) on delete cascade,
  stars int not null check (stars between 0 and 3), share int not null check (share between 0 and 100),
  at timestamptz not null default clock_timestamp(),
  unique (fighter, target)
);
create index if not exists war_battles_of on public.war_battles (war);
alter table public.samahan_seeks enable row level security;
alter table public.samahan_wars enable row level security;
alter table public.war_fighters enable row level security;
alter table public.war_battles enable row level security;
revoke all on public.samahan_seeks, public.samahan_wars, public.war_fighters, public.war_battles from public, anon, authenticated;

-- Checked against the game's own rules by src/tests/unit/war.test.ts.
create or replace function public.war_rules() returns jsonb language sql immutable set search_path = '' as
$$ select '{"fighters":10,"min":2,"attacks":2,"hours":24,"perWeek":2}'::jsonb $$;

-- The members who can fight: with a defending army, in the ranking, and not in too many wars this week.
create or replace function public.war_ready(p_samahan uuid) returns table (user_id uuid, level int) language sql stable security definer set search_path = '' as $$
  select m.user_id, u.level from public.samahan_members m join public.rulers u using (user_id) join public.arena a using (user_id)
  where m.samahan_id = p_samahan and u.fair and not u.hidden
    and (select count(*) from public.war_fighters f join public.samahan_wars w on w.id = f.war where f.user_id = m.user_id and w.week = public.samahan_week()) < (public.war_rules() ->> 'perWeek')::int
    and not exists (select 1 from public.war_fighters f join public.samahan_wars w on w.id = f.war where f.user_id = m.user_id and w.ends > now())
$$;
create or replace function public.war_left(p_samahan uuid) returns int language sql stable security definer set search_path = '' as
$$ select greatest(0, (public.war_rules() ->> 'perWeek')::int - (select count(*) from public.samahan_wars where (a = p_samahan or b = p_samahan) and week = public.samahan_week()))::int $$;
create or replace function public.war_on(p_samahan uuid) returns bigint language sql stable security definer set search_path = '' as
$$ select id from public.samahan_wars where (a = p_samahan or b = p_samahan) and ends > now() order by id desc limit 1 $$;

-- The best attack on each army counts.
create or replace function public.war_score(p_war bigint, p_a boolean) returns table (stars int, share int) language sql stable security definer set search_path = '' as $$
  select coalesce(sum(q.stars), 0)::int, coalesce(sum(q.share), 0)::int from (
    select distinct on (x.target) x.stars, x.share from public.war_battles x join public.war_fighters t on t.tag = x.target
    where x.war = p_war and t.is_a <> p_a order by x.target, x.stars desc, x.share desc) q
$$;
-- Decides the wars that are over: more stars win, and with as many stars, the armies that came back stronger.
create or replace function public.war_settle() returns void
language plpgsql security definer set search_path = '' as $$
declare w record; x record; y record;
begin
  for w in select id from public.samahan_wars where result is null and ends <= now() order by id for update skip locked loop
    select * into x from public.war_score(w.id, true); select * into y from public.war_score(w.id, false);
    update public.samahan_wars set result = sign((x.stars - y.stars) * 10000 + (x.share - y.share))::int where id = w.id;
  end loop;
end $$;

-- Starts a war if another samahan of about the same strength is looking for one. The longer it looks, the wider it looks.
create or replace function public.war_match(p_samahan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare r jsonb := public.war_rules(); s public.samahan; o public.samahan; n int; mine int; w bigint; lv numeric; waits timestamptz;
begin
  perform pg_advisory_xact_lock(hashtextextended('war', 0)); -- one at a time, so nobody is in two wars
  select k.since into waits from public.samahan_seeks k where k.samahan_id = p_samahan;
  if not found or public.war_on(p_samahan) is not null or public.war_left(p_samahan) = 0 then return; end if;
  select * into s from public.samahan where id = p_samahan and not hidden;
  select count(*), avg(q.level) into mine, lv from public.war_ready(p_samahan) q;
  if s.id is null or mine < (r ->> 'min')::int then return; end if;
  select x.* into o from public.samahan x join public.samahan_seeks k on k.samahan_id = x.id
    cross join lateral (select count(*) as size, avg(q.level) as level from public.war_ready(x.id) q) z
    where x.id <> p_samahan and not x.hidden and z.size >= (r ->> 'min')::int and public.war_on(x.id) is null and public.war_left(x.id) > 0
      and abs(z.level - lv) <= 3 + extract(epoch from now() - least(waits, k.since)) / 3600
    order by exists (select 1 from public.samahan_wars v where v.week = public.samahan_week() and ((v.a = x.id and v.b = p_samahan) or (v.b = x.id and v.a = p_samahan))),
      abs(z.size - mine) + abs(z.level - lv), k.since limit 1;
  if not found then return; end if;
  n := least((r ->> 'fighters')::int, mine, (select count(*) from public.war_ready(o.id)));
  insert into public.samahan_wars (a, b, side_a, side_b, week, ends)
    values (s.id, o.id, jsonb_build_object('name', s.name, 'color', s.color, 'sign', s.sign), jsonb_build_object('name', o.name, 'color', o.color, 'sign', o.sign), public.samahan_week(), now() + make_interval(hours => (r ->> 'hours')::int))
    returning id into w;
  insert into public.war_fighters (war, user_id, is_a, place, level, side, army)
    select w, q.user_id, q.is_a, q.place, q.level, d.side, d.army from (
      select e.user_id, e.level, true as is_a, row_number() over (order by e.level desc, e.user_id) as place from public.war_ready(s.id) e
      union all select e.user_id, e.level, false, row_number() over (order by e.level desc, e.user_id) from public.war_ready(o.id) e) q
    join public.arena d on d.user_id = q.user_id where q.place <= n;
  delete from public.samahan_seeks where samahan_id in (s.id, o.id);
end $$;

-- The chief starts to look for a rival, or stops.
create or replace function public.seek_war(p_on boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  select samahan_id into s from public.samahan_members where user_id = auth.uid() and chief;
  if s is null then raise exception 'not allowed' using errcode = '42501'; end if;
  if not coalesce(p_on, false) then delete from public.samahan_seeks where samahan_id = s; return '{}'::jsonb; end if;
  if public.war_on(s) is not null then return jsonb_build_object('problem', 'war_on'); end if;
  if public.war_left(s) = 0 then return jsonb_build_object('problem', 'war_week'); end if;
  if (select count(*) from public.war_ready(s)) < (public.war_rules() ->> 'min')::int then return jsonb_build_object('problem', 'war_few'); end if;
  insert into public.samahan_seeks (samahan_id) values (s) on conflict do nothing;
  perform public.war_match(s);
  return '{}'::jsonb;
end $$;

-- Everything the war screens show.
create or replace function public.view_war() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r jsonb := public.war_rules(); s uuid; w public.samahan_wars; l public.samahan_wars; f public.war_fighters; our_a boolean; war jsonb; last jsonb; rewards jsonb; top jsonb; x record; y record;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  perform public.war_settle();
  select samahan_id into s from public.samahan_members where user_id = me;
  if s is not null then
    if exists (select 1 from public.samahan_seeks where samahan_id = s) then perform public.war_match(s); end if;
    select * into w from public.samahan_wars where id = public.war_on(s);
    if found then
      our_a := w.a = s;
      select * into f from public.war_fighters where war_fighters.war = w.id and user_id = me and war_fighters.is_a = our_a;
      select * into x from public.war_score(w.id, our_a); select * into y from public.war_score(w.id, not our_a);
      war := jsonb_build_object('id', w.id, 'endsSeconds', floor(extract(epoch from w.ends - now())), 'foe', case when our_a then w.side_b else w.side_a end,
        'us', jsonb_build_object('stars', x.stars, 'share', x.share), 'them', jsonb_build_object('stars', y.stars, 'share', y.share),
        'fights', f.tag is not null,
        'left', case when f.tag is null then 0 else greatest(0, (r ->> 'attacks')::int - (select count(*) from public.war_battles b where b.fighter = f.tag)) end,
        'fighters', (select jsonb_agg(jsonb_build_object('tag', q.tag, 'ours', q.is_a = our_a, 'name', case when u.hidden then null else u.name end, 'level', q.level, 'army', q.army, 'me', coalesce(q.user_id = me, false),
            'attacks', (select count(*) from public.war_battles b where b.fighter = q.tag),
            'stars', (select max(b.stars) from public.war_battles b where b.target = q.tag),
            'fought', exists (select 1 from public.war_battles b where b.target = q.tag and b.fighter = f.tag)) order by q.place)
          from public.war_fighters q left join public.rulers u using (user_id) where q.war = w.id),
        'log', (select coalesce(jsonb_agg(jsonb_build_object('ours', g.is_a = our_a, 'by', case when g.hidden then null else g.byname end, 'on', case when g.onhidden then null else g.onname end, 'stars', g.stars, 'agoSeconds', floor(extract(epoch from now() - g.at))) order by g.at desc), '[]'::jsonb)
          from (select b.stars, b.at, p.is_a, u.name as byname, u.hidden, v.name as onname, v.hidden as onhidden from public.war_battles b join public.war_fighters p on p.tag = b.fighter join public.war_fighters t on t.tag = b.target
            left join public.rulers u on u.user_id = p.user_id left join public.rulers v on v.user_id = t.user_id where b.war = w.id order by b.at desc limit 10) g));
    end if;
    select * into l from public.samahan_wars where (a = s or b = s) and result is not null and ends > now() - interval '7 days' order by id desc limit 1;
    if found then
      select * into x from public.war_score(l.id, l.a = s); select * into y from public.war_score(l.id, l.b = s);
      last := jsonb_build_object('result', case when l.a = s then l.result else -l.result end, 'foe', case when l.a = s then l.side_b else l.side_a end, 'us', x.stars, 'them', y.stars);
    end if;
  end if;
  -- What the player has earned in the last two weeks, by attacking at least once.
  select coalesce(jsonb_agg(jsonb_build_object('war', q.id, 'result', q.result, 'stars', q.stars) order by q.id), '[]'::jsonb) into rewards from (
    select v.id, case when p.is_a then v.result else -v.result end as result, sum(b.stars)::int as stars
    from public.samahan_wars v join public.war_fighters p on p.war = v.id join public.war_battles b on b.fighter = p.tag
    where p.user_id = me and v.result is not null and v.ends > now() - interval '14 days' group by v.id, p.is_a, v.result) q;
  -- Three points for a war won and one for an even one, from the first day of the month.
  select coalesce(jsonb_agg(jsonb_build_object('place', q.place, 'name', q.name, 'color', q.color, 'sign', q.sign, 'points', q.points, 'won', q.won, 'me', q.id = s) order by q.place), '[]'::jsonb) into top from (
    select z.id, z.name, z.color, z.sign, sum(z.p)::int as points, count(*) filter (where z.p = 3)::int as won, row_number() over (order by sum(z.p) desc, max(z.ends), z.id)::int as place from (
      select g.id, g.name, g.color, g.sign, v.ends, case when v.result = 0 then 1 when (v.result = 1) = (v.a = g.id) then 3 else 0 end as p
      from public.samahan_wars v join public.samahan g on g.id in (v.a, v.b)
      where v.result is not null and not g.hidden and v.ends >= (date_trunc('month', public.arena_day()) + interval '4 hours') at time zone 'Asia/Manila') z
    group by z.id, z.name, z.color, z.sign having sum(z.p) > 0) q where q.place <= 10;
  return jsonb_build_object('army', exists (select 1 from public.arena where user_id = me), 'ready', (select count(*) from public.war_ready(s)), 'left', case when s is null then 0 else public.war_left(s) end,
    'seeking', (select floor(extract(epoch from now() - since)) from public.samahan_seeks where samahan_id = s), 'war', war, 'last', last, 'rewards', rewards, 'top', top);
end $$;

-- Whether this attack is allowed now.
create or replace function public.war_check(p_user uuid, p_tag uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s uuid; w public.samahan_wars; f public.war_fighters; t public.war_fighters;
begin
  select samahan_id into s from public.samahan_members where user_id = p_user;
  select * into t from public.war_fighters where tag = p_tag;
  select * into w from public.samahan_wars where id = t.war;
  if s is null or w.id is null or w.ends <= now() then return jsonb_build_object('problem', 'war_over'); end if;
  select * into f from public.war_fighters where war = w.id and user_id = p_user;
  if f.tag is null or f.is_a = t.is_a or s is distinct from (case when f.is_a then w.a else w.b end) then return jsonb_build_object('problem', 'war_over'); end if;
  if (select count(*) from public.war_battles where fighter = f.tag) >= (public.war_rules() ->> 'attacks')::int then return jsonb_build_object('problem', 'no_attacks'); end if;
  if exists (select 1 from public.war_battles where fighter = f.tag and target = p_tag) then return jsonb_build_object('problem', 'fought'); end if;
  return jsonb_build_object('war', w.id, 'fighter', f.tag);
end $$;
-- For the server function: the player's kingdom, and the army it attacks.
create or replace function public.war_load(p_user uuid, p_tag uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare c jsonb := public.war_check(p_user, p_tag); k text; t record;
begin
  if c ? 'problem' then return c; end if;
  select save into k from public.kingdoms where user_id = p_user;
  if k is null or not public.samahan_ranked(p_user) then return jsonb_build_object('problem', 'not_ranked'); end if;
  select q.side, q.army, case when u.hidden then null else u.name end as name into t from public.war_fighters q left join public.rulers u using (user_id) where q.tag = p_tag;
  return jsonb_build_object('save', k, 'side', t.side, 'army', t.army, 'name', t.name);
end $$;
-- Records a battle the server function has run. A war ends early when nobody can attack any more.
create or replace function public.war_finish(p_user uuid, p_tag uuid, p_stars int, p_share int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c jsonb; w bigint;
begin
  perform pg_advisory_xact_lock(hashtextextended('war', 0));
  c := public.war_check(p_user, p_tag);
  if c ? 'problem' then return c; end if;
  w := (c ->> 'war')::bigint;
  insert into public.war_battles (war, fighter, target, stars, share) values (w, (c ->> 'fighter')::uuid, p_tag, p_stars, p_share);
  if not exists (select 1 from public.war_fighters f join public.samahan_wars v on v.id = f.war join public.samahan_members m on m.user_id = f.user_id and m.samahan_id = case when f.is_a then v.a else v.b end
      where f.war = w and (select count(*) from public.war_battles b where b.fighter = f.tag) < (public.war_rules() ->> 'attacks')::int) then
    update public.samahan_wars set ends = now() where id = w;
  end if;
  return '{}'::jsonb;
end $$;

revoke all on function public.war_rules(), public.war_ready(uuid), public.war_left(uuid), public.war_on(uuid), public.war_score(bigint, boolean), public.war_settle(), public.war_match(uuid),
  public.seek_war(boolean), public.view_war(), public.war_check(uuid, uuid), public.war_load(uuid, uuid), public.war_finish(uuid, uuid, int, int) from public, anon, authenticated;
grant execute on function public.seek_war(boolean), public.view_war() to authenticated;
grant execute on function public.war_load(uuid, uuid), public.war_finish(uuid, uuid, int, int) to service_role;
