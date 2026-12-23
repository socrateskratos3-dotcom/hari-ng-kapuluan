-- Hari ng Kapuluan: samahan, alliances of players. Run setup.sql, ranking.sql and arena.sql first, then paste all of this
-- into the Supabase SQL editor and run it. It is safe to run again: it deletes nothing.
-- To hide a name that breaks the rules, set `hidden` to true for it in the table "samahan".
-- The battles against the giant run in the server function "arena"; only that function may use the giant_... functions below.

create table if not exists public.samahan (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color int not null check (color between 0 and 5),
  sign int not null check (sign between 0 and 5),
  open boolean not null, -- anyone may join; otherwise the chief decides
  hidden boolean not null default false,
  made timestamptz not null default clock_timestamp()
);
create unique index if not exists samahan_name on public.samahan (lower(name));
create table if not exists public.samahan_members (
  user_id uuid primary key references public.rulers (user_id) on delete cascade,
  samahan_id uuid not null references public.samahan (id) on delete cascade,
  tag uuid not null unique default gen_random_uuid(), -- what other players' games call this member
  chief boolean not null default false,
  joined timestamptz not null default clock_timestamp()
);
create index if not exists samahan_members_of on public.samahan_members (samahan_id);
create table if not exists public.samahan_requests (
  user_id uuid not null references public.rulers (user_id) on delete cascade,
  samahan_id uuid not null references public.samahan (id) on delete cascade,
  tag uuid not null unique default gen_random_uuid(),
  at timestamptz not null default clock_timestamp(),
  primary key (user_id, samahan_id)
);
-- The one building each member asks help for. `key` is when the work began.
create table if not exists public.samahan_builds (
  user_id uuid primary key references public.samahan_members (user_id) on delete cascade,
  key bigint not null, building text not null, level int not null, ends timestamptz not null
);
create table if not exists public.samahan_helps (
  user_id uuid not null references auth.users (id) on delete cascade, key bigint not null,
  helper uuid not null references auth.users (id) on delete cascade,
  primary key (user_id, key, helper)
);
create table if not exists public.samahan_giants (
  samahan_id uuid not null references public.samahan (id) on delete cascade, week int not null,
  level int not null, hp bigint not null, done bigint not null default 0,
  primary key (samahan_id, week)
);
create table if not exists public.samahan_strikes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  samahan_id uuid references public.samahan (id) on delete set null,
  week int not null, day date not null, damage bigint not null,
  at timestamptz not null default clock_timestamp()
);
create index if not exists samahan_strikes_of on public.samahan_strikes (samahan_id, week);
create index if not exists samahan_strikes_by on public.samahan_strikes (user_id, day);
alter table public.samahan enable row level security;
alter table public.samahan_members enable row level security;
alter table public.samahan_requests enable row level security;
alter table public.samahan_builds enable row level security;
alter table public.samahan_helps enable row level security;
alter table public.samahan_giants enable row level security;
alter table public.samahan_strikes enable row level security;
revoke all on public.samahan, public.samahan_members, public.samahan_requests, public.samahan_builds, public.samahan_helps, public.samahan_giants, public.samahan_strikes from public, anon, authenticated;

-- Checked against the game's own rules by src/tests/unit/samahan.test.ts.
create or replace function public.samahan_rules() returns jsonb language sql immutable set search_path = '' as
$$ select '{"members":20,"helps":5,"strikes":2,"hp":60000,"growth":1.35,"top":30,"foundKL":2,"tiers":4,"giants":["buwaya","pugita","baboy"]}'::jsonb $$;
-- Weeks begin on Monday at 04:00 in the Philippines.
create or replace function public.samahan_week() returns int language sql stable set search_path = '' as
$$ select floor((public.arena_day() - date '1970-01-05') / 7.0)::int $$;
create or replace function public.samahan_ranked(p_user uuid) returns boolean language sql stable set search_path = '' as
$$ select exists (select 1 from public.rulers where user_id = p_user and fair and not hidden) $$;

-- A samahan without members ends, and one without a chief gets its oldest member as chief.
create or replace function public.samahan_left() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.samahan_members where samahan_id = old.samahan_id) then delete from public.samahan where id = old.samahan_id;
  elsif not exists (select 1 from public.samahan_members where samahan_id = old.samahan_id and chief) then
    update public.samahan_members set chief = true where user_id = (select user_id from public.samahan_members where samahan_id = old.samahan_id order by joined, user_id limit 1);
  end if;
  return null;
end $$;
drop trigger if exists samahan_left on public.samahan_members;
create trigger samahan_left after delete on public.samahan_members for each row execute function public.samahan_left();

-- This week's giant. A samahan that wins meets a stronger one next week, and one that comes less than halfway a weaker one.
create or replace function public.giant_now(p_samahan uuid) returns public.samahan_giants
language plpgsql security definer set search_path = '' as $$
declare g public.samahan_giants; w public.samahan_giants; r jsonb := public.samahan_rules(); lv int := 1;
begin
  select * into g from public.samahan_giants where samahan_id = p_samahan and week = public.samahan_week();
  if found then return g; end if;
  select * into w from public.samahan_giants where samahan_id = p_samahan order by week desc limit 1;
  if found then lv := least((r ->> 'top')::int, greatest(1, w.level + case when w.done >= w.hp then 1 when w.done * 2 < w.hp then -1 else 0 end)); end if;
  insert into public.samahan_giants (samahan_id, week, level, hp) values (p_samahan, public.samahan_week(), lv, round((r ->> 'hp')::numeric * power((r ->> 'growth')::numeric, lv - 1)))
    on conflict (samahan_id, week) do update set level = public.samahan_giants.level returning * into g;
  return g;
end $$;

-- Everything the samahan screens show.
create or replace function public.view_samahan() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r jsonb := public.samahan_rules(); m public.samahan_members; s public.samahan; g public.samahan_giants; wk int := public.samahan_week(); mine jsonb; list jsonb; rewards jsonb;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  select * into m from public.samahan_members where user_id = me;
  if found then
    select * into s from public.samahan where id = m.samahan_id;
    g := public.giant_now(s.id);
    mine := jsonb_build_object('name', s.name, 'color', s.color, 'sign', s.sign, 'open', s.open, 'chief', m.chief,
      'members', (select jsonb_agg(jsonb_build_object('tag', x.tag, 'name', case when u.hidden then null else u.name end, 'level', u.level, 'chief', x.chief, 'me', x.user_id = me,
          'damage', (select coalesce(sum(t.damage), 0) from public.samahan_strikes t where t.samahan_id = s.id and t.week = wk and t.user_id = x.user_id)) order by x.chief desc, u.level desc, x.joined)
        from public.samahan_members x join public.rulers u using (user_id) where x.samahan_id = s.id),
      'requests', case when m.chief then (select coalesce(jsonb_agg(jsonb_build_object('tag', q.tag, 'name', u.name, 'level', u.level) order by q.at), '[]'::jsonb)
        from public.samahan_requests q join public.rulers u using (user_id) where q.samahan_id = s.id and u.fair and not u.hidden) else '[]'::jsonb end,
      'builds', (select coalesce(jsonb_agg(jsonb_build_object('name', case when u.hidden then null else u.name end, 'building', b.building, 'level', b.level, 'key', b.key, 'me', b.user_id = me,
          'helps', (select count(*) from public.samahan_helps h where h.user_id = b.user_id and h.key = b.key),
          'helped', exists (select 1 from public.samahan_helps h where h.user_id = b.user_id and h.key = b.key and h.helper = me)) order by b.ends), '[]'::jsonb)
        from public.samahan_builds b join public.samahan_members x using (user_id) join public.rulers u using (user_id) where x.samahan_id = s.id and b.ends > now()),
      'giant', jsonb_build_object('week', g.week, 'id', r -> 'giants' ->> (g.week % jsonb_array_length(r -> 'giants')), 'level', g.level, 'hp', g.hp, 'done', g.done,
        'left', greatest(0, (r ->> 'strikes')::int - (select count(*) from public.samahan_strikes t where t.user_id = me and t.day = public.arena_day())),
        'endsSeconds', floor(extract(epoch from ((date '1970-01-05' + (g.week + 1) * 7)::timestamp + interval '4 hours') at time zone 'Asia/Manila' - now()))));
  else
    select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'name', q.name, 'color', q.color, 'sign', q.sign, 'open', q.open, 'size', q.size, 'level', q.level, 'asked', q.asked) order by q.size desc, q.made), '[]'::jsonb) into list from (
      select x.*, (select count(*) from public.samahan_members n where n.samahan_id = x.id) as size,
        (select round(avg(u.level))::int from public.samahan_members n join public.rulers u using (user_id) where n.samahan_id = x.id) as level,
        exists (select 1 from public.samahan_requests z where z.samahan_id = x.id and z.user_id = me) as asked
      from public.samahan x where not x.hidden) q where q.size < (r ->> 'members')::int;
    if jsonb_array_length(list) > 30 then select jsonb_agg(e order by n) into list from jsonb_array_elements(list) with ordinality as l(e, n) where n <= 30; end if;
  end if;
  -- What the player has earned this week and last week: a quarter of the giant's strength is one reward, for everyone who fought.
  select coalesce(jsonb_agg(jsonb_build_object('week', q.week, 'level', q.level, 'tiers', q.tiers) order by q.week), '[]'::jsonb) into rewards from (
    select distinct on (x.week) x.week, x.level, least((r ->> 'tiers')::bigint, x.done * (r ->> 'tiers')::int / x.hp)::int as tiers from public.samahan_giants x
      where x.week >= wk - 1 and exists (select 1 from public.samahan_strikes t where t.user_id = me and t.week = x.week and t.samahan_id = x.samahan_id)
      order by x.week, x.done::numeric / x.hp desc) q where q.tiers > 0;
  return jsonb_build_object('ranked', public.samahan_ranked(me), 'mine', mine, 'list', coalesce(list, '[]'::jsonb), 'rewards', rewards);
end $$;

create or replace function public.found_samahan(p_name text, p_color int, p_sign int, p_open boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); n text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'); s uuid;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  if not public.samahan_ranked(me) then return jsonb_build_object('problem', 'not_ranked'); end if;
  if exists (select 1 from public.samahan_members where user_id = me) then return jsonb_build_object('problem', 'in_samahan'); end if;
  if (select level from public.rulers where user_id = me) < (public.samahan_rules() ->> 'foundKL')::int then return jsonb_build_object('problem', 'too_small'); end if;
  if length(n) not between 3 and 20 or n !~ '^[A-Za-zÑñ]+([ ''-][A-Za-zÑñ]+)*$'
    or n ~* '(fuck|putang|tangina|gago|cunt|nigg|rapist|hitler)' or n ~* '\m(puta|shit|bobo|admin|administrator|moderator)\M' then return jsonb_build_object('problem', 'bad_name'); end if;
  insert into public.samahan (name, color, sign, open) values (n, p_color, p_sign, coalesce(p_open, false)) returning id into s;
  insert into public.samahan_members (user_id, samahan_id, chief) values (me, s, true);
  delete from public.samahan_requests where user_id = me;
  return '{}'::jsonb;
exception when unique_violation then return jsonb_build_object('problem', 'name_taken');
end $$;

create or replace function public.samahan_add(p_user uuid, p_samahan uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('samahan', 0)); -- one at a time, so it never holds too many
  if not exists (select 1 from public.samahan where id = p_samahan) then return jsonb_build_object('problem', 'left'); end if;
  if exists (select 1 from public.samahan_members where user_id = p_user) then return jsonb_build_object('problem', 'in_samahan'); end if;
  if (select count(*) from public.samahan_members where samahan_id = p_samahan) >= (public.samahan_rules() ->> 'members')::int then return jsonb_build_object('problem', 'full'); end if;
  insert into public.samahan_members (user_id, samahan_id) values (p_user, p_samahan);
  delete from public.samahan_requests where user_id = p_user;
  return '{}'::jsonb;
end $$;
-- Joins at once, or asks the chief. Asking again takes the question back.
create or replace function public.join_samahan(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); s public.samahan;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  if not public.samahan_ranked(me) then return jsonb_build_object('problem', 'not_ranked'); end if;
  select * into s from public.samahan where id = p_id and not hidden;
  if not found then return jsonb_build_object('problem', 'left'); end if;
  if s.open then return public.samahan_add(me, p_id); end if;
  if exists (select 1 from public.samahan_members where user_id = me) then return jsonb_build_object('problem', 'in_samahan'); end if;
  delete from public.samahan_requests where user_id = me and samahan_id = p_id;
  if found then return '{}'::jsonb; end if;
  if (select count(*) from public.samahan_requests where user_id = me) >= 5 then return jsonb_build_object('problem', 'waiting'); end if;
  insert into public.samahan_requests (user_id, samahan_id) values (me, p_id);
  return '{}'::jsonb;
end $$;
create or replace function public.leave_samahan() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.samahan_members where user_id = auth.uid();
  return '{}'::jsonb;
end $$;

-- What only the chief may do: "accept" or "refuse" a request, "remove" a member, or make one the new "chief".
create or replace function public.lead_samahan(p_do text, p_tag uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); s uuid; who uuid; a jsonb;
begin
  select samahan_id into s from public.samahan_members where user_id = me and chief;
  if me is null or s is null then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_do in ('accept', 'refuse') then
    select user_id into who from public.samahan_requests where samahan_id = s and tag = p_tag;
    if who is null then return jsonb_build_object('problem', 'left'); end if;
    if p_do = 'accept' then return public.samahan_add(who, s); end if;
    delete from public.samahan_requests where samahan_id = s and user_id = who;
    return '{}'::jsonb;
  end if;
  select user_id into who from public.samahan_members where samahan_id = s and tag = p_tag and user_id <> me;
  if who is null then return jsonb_build_object('problem', 'left'); end if;
  if p_do = 'remove' then delete from public.samahan_members where user_id = who;
  elsif p_do = 'chief' then
    update public.samahan_members set chief = (user_id = who) where samahan_id = s and user_id in (me, who);
  else raise exception 'not allowed' using errcode = '42501'; end if;
  return '{}'::jsonb;
end $$;
create or replace function public.set_samahan(p_color int, p_sign int, p_open boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  update public.samahan set color = p_color, sign = p_sign, open = coalesce(p_open, open) where id = (select samahan_id from public.samahan_members where user_id = auth.uid() and chief);
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
  return '{}'::jsonb;
end $$;

-- Asks for help with the building in the player's own kingdom, as the server knows it.
create or replace function public.ask_build_help() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); b jsonb;
begin
  if me is null or not exists (select 1 from public.samahan_members where user_id = me) then raise exception 'not allowed' using errcode = '42501'; end if;
  begin
    b := ((select save from public.kingdoms where user_id = me)::jsonb ->> 'payload')::jsonb -> 'builder';
    if b is null or jsonb_typeof(b) <> 'object' or (b ->> 'endUtcMs')::bigint <= extract(epoch from now()) * 1000 or length(b ->> 'building') > 20 then return jsonb_build_object('problem', 'no_work'); end if;
    insert into public.samahan_builds (user_id, key, building, level, ends)
      values (me, (b ->> 'startUtcMs')::bigint, b ->> 'building', (b ->> 'toLevel')::int, to_timestamp((b ->> 'endUtcMs')::bigint / 1000.0))
      on conflict (user_id) do update set key = excluded.key, building = excluded.building, level = excluded.level, ends = excluded.ends;
  exception when others then return jsonb_build_object('problem', 'no_work');
  end;
  return '{}'::jsonb;
end $$;
-- Helps everyone in the samahan who still needs a hand.
create or replace function public.help_builds() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); n int;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('samahan', 0));
  insert into public.samahan_helps (user_id, key, helper)
    select b.user_id, b.key, me from public.samahan_builds b join public.samahan_members x using (user_id)
      where x.samahan_id = (select samahan_id from public.samahan_members where user_id = me) and b.user_id <> me and b.ends > now()
        and (select count(*) from public.samahan_helps h where h.user_id = b.user_id and h.key = b.key) < (public.samahan_rules() ->> 'helps')::int
    on conflict do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('helped', n);
end $$;

-- For the server function: the player's kingdom and the giant it attacks.
create or replace function public.giant_load(p_user uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s uuid; g public.samahan_giants; r jsonb := public.samahan_rules(); k text;
begin
  select samahan_id into s from public.samahan_members where user_id = p_user;
  if s is null then return jsonb_build_object('problem', 'left'); end if;
  select save into k from public.kingdoms where user_id = p_user;
  if k is null or not public.samahan_ranked(p_user) then return jsonb_build_object('problem', 'not_ranked'); end if;
  if (select count(*) from public.samahan_strikes where user_id = p_user and day = public.arena_day()) >= (r ->> 'strikes')::int then return jsonb_build_object('problem', 'no_strikes'); end if;
  g := public.giant_now(s);
  if g.done >= g.hp then return jsonb_build_object('problem', 'giant_beaten'); end if;
  return jsonb_build_object('save', k, 'giant', r -> 'giants' ->> (g.week % jsonb_array_length(r -> 'giants')), 'level', g.level, 'hp', g.hp, 'done', g.done);
end $$;
-- Records a battle the server function has run.
create or replace function public.giant_finish(p_user uuid, p_damage bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s uuid; g public.samahan_giants;
begin
  perform pg_advisory_xact_lock(hashtextextended('giant', 0));
  select samahan_id into s from public.samahan_members where user_id = p_user;
  if s is null then return jsonb_build_object('problem', 'left'); end if;
  if (select count(*) from public.samahan_strikes where user_id = p_user and day = public.arena_day()) >= (public.samahan_rules() ->> 'strikes')::int then return jsonb_build_object('problem', 'no_strikes'); end if;
  g := public.giant_now(s);
  if g.done >= g.hp then return jsonb_build_object('problem', 'giant_beaten'); end if;
  update public.samahan_giants set done = least(hp, done + greatest(0, p_damage)) where samahan_id = s and week = g.week;
  insert into public.samahan_strikes (user_id, samahan_id, week, day, damage) values (p_user, s, g.week, public.arena_day(), greatest(0, p_damage));
  return jsonb_build_object('before', g.done, 'done', least(g.hp, g.done + greatest(0, p_damage)), 'hp', g.hp);
end $$;

revoke all on function public.samahan_rules(), public.samahan_week(), public.samahan_ranked(uuid), public.samahan_left(), public.giant_now(uuid), public.view_samahan(), public.found_samahan(text, int, int, boolean),
  public.samahan_add(uuid, uuid), public.join_samahan(uuid), public.leave_samahan(), public.lead_samahan(text, uuid), public.set_samahan(int, int, boolean), public.ask_build_help(), public.help_builds(),
  public.giant_load(uuid), public.giant_finish(uuid, bigint) from public, anon, authenticated;
grant execute on function public.view_samahan(), public.found_samahan(text, int, int, boolean), public.join_samahan(uuid), public.leave_samahan(), public.lead_samahan(text, uuid),
  public.set_samahan(int, int, boolean), public.ask_build_help(), public.help_builds() to authenticated;
grant execute on function public.giant_load(uuid), public.giant_finish(uuid, bigint) to service_role;
