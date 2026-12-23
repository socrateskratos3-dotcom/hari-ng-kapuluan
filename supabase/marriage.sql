-- Hari ng Kapuluan: marriages between grown heirs of two players. Run setup.sql and ranking.sql first, then paste all of
-- this into the Supabase SQL editor and run it. It is safe to run again: it deletes nothing.
-- A marriage needs four yeses: both players choose it, and both heirs find in the other what they look for.

-- Grown heirs whose players let them meet other families.
create table if not exists public.seekers (
  user_id uuid not null references public.rulers (user_id) on delete cascade,
  heir int not null,
  tag uuid not null unique default gen_random_uuid(), -- what other players' games call this heir
  card jsonb not null, -- what other players may see
  since timestamptz not null default clock_timestamp(),
  primary key (user_id, heir)
);
-- One open question for each heir at a time.
create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null, from_heir int not null,
  to_user uuid not null, to_heir int not null,
  at timestamptz not null default clock_timestamp(),
  unique (from_user, from_heir),
  foreign key (from_user, from_heir) references public.seekers (user_id, heir) on delete cascade,
  foreign key (to_user, to_heir) references public.seekers (user_id, heir) on delete cascade
);
create index if not exists proposals_to on public.proposals (to_user, to_heir);
-- A family that said no is not asked again for a week.
create table if not exists public.refusals (
  from_user uuid not null references auth.users (id) on delete cascade,
  to_user uuid not null references auth.users (id) on delete cascade,
  at timestamptz not null default clock_timestamp(),
  primary key (from_user, to_user)
);
-- `key` is when the heir was born: a new kingdom's heirs are other people.
create table if not exists public.marriages (
  id uuid primary key default gen_random_uuid(),
  a_user uuid references auth.users (id) on delete set null, a_heir int not null, a_key bigint not null, a_card jsonb not null,
  b_user uuid references auth.users (id) on delete set null, b_heir int not null, b_key bigint not null, b_card jsonb not null,
  at timestamptz not null default clock_timestamp()
);
create index if not exists marriages_a on public.marriages (a_user);
create index if not exists marriages_b on public.marriages (b_user);
alter table public.seekers enable row level security;
alter table public.proposals enable row level security;
alter table public.refusals enable row level security;
alter table public.marriages enable row level security;
revoke all on public.seekers, public.proposals, public.refusals, public.marriages from public, anon, authenticated;

-- What others may know of an heir, read from the player's save; null unless the heir is grown and has a name from the game.
create or replace function public.heir_card(p_save text, p_heir int) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  -- Checked against the game's own rules by src/tests/unit/marriage.test.ts.
  rules constant jsonb := '{"names":["Likha","Bituin","Dayaw","Silay","Mayumi","Magiting"],"adultMs":1209600000,"lessonMs":86400000,"maxTaught":20,"titles":[6,20,45,80],"heirs":3}';
  h jsonb; k text; n int; best text; seeks text; hi int := -1; lo int := 101; apt jsonb := '{}'; key bigint; renown int;
begin
  if p_heir is null or p_heir < 0 or p_heir >= (rules ->> 'heirs')::int then return null; end if;
  h := ((p_save::jsonb) ->> 'payload')::jsonb -> 'heirs' -> p_heir;
  key := (h ->> 'bornUtcMs')::bigint;
  renown := (h ->> 'renown')::int;
  if h is null or not (rules -> 'names') ? (h ->> 'name') or renown < 0 or key < 0 or extract(epoch from now()) * 1000 - key < (rules ->> 'adultMs')::bigint then return null; end if;
  foreach k in array array['pamamahala', 'digma', 'kalakalan'] loop
    n := least(100, (h -> 'born' ->> k)::int + least((rules ->> 'maxTaught')::int, floor((h -> 'taughtMs' ->> k)::numeric / (rules ->> 'lessonMs')::numeric)::int));
    if n is null or n < 0 then return null; end if;
    apt := apt || jsonb_build_object(k, n);
    if n > hi then hi := n; best := k; end if;
    if n < lo then lo := n; seeks := k; end if;
  end loop;
  return jsonb_build_object('key', key, 'heir', p_heir, 'name', h ->> 'name', 'renown', renown, 'aptitudes', apt, 'best', best, 'seeks', seeks,
    'title', (select count(*) from jsonb_array_elements_text(rules -> 'titles') t where renown >= t::int));
exception when others then return null;
end $$;

-- The heir admires what they are weakest in themselves, and says yes to someone who is good at it.
create or replace function public.heir_likes(p_card jsonb, p_other jsonb) returns boolean language sql immutable set search_path = '' as
$$ select coalesce((p_other -> 'aptitudes' ->> (p_card ->> 'seeks'))::int >= 55, false) $$;
create or replace function public.heir_married(p_user uuid, p_key bigint) returns boolean language sql stable set search_path = '' as
$$ select exists (select 1 from public.marriages where (a_user = p_user and a_key = p_key) or (b_user = p_user and b_key = p_key)) $$;
create or replace function public.ruler_shown(p_user uuid) returns boolean language sql stable set search_path = '' as
$$ select exists (select 1 from public.rulers where user_id = p_user and fair and not hidden) $$;

-- Everything the marriage screens show. It also brings the player's own cards up to date.
create or replace function public.view_marriages() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); k text; made int; heirs jsonb := '[]'; people jsonb; c jsonb; s public.seekers; m record;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.proposals where at < now() - interval '3 days' and (from_user = me or to_user = me);
  select save into k from public.kingdoms where user_id = me;
  select level into made from public.rulers where user_id = me;
  for i in 0..2 loop
    c := public.heir_card(k, i);
    select * into s from public.seekers where user_id = me and heir = i;
    if found and (c is null or c -> 'key' <> s.card -> 'key' or public.heir_married(me, (c ->> 'key')::bigint)) then
      delete from public.seekers where user_id = me and heir = i;
      s := null;
    elsif found then update public.seekers set card = c where user_id = me and heir = i and card <> c;
    end if;
    if c is null then continue; end if;
    select case when w.a_user = me and w.a_key = (c ->> 'key')::bigint then w.b_card else w.a_card end as card,
        case when w.a_user = me and w.a_key = (c ->> 'key')::bigint then w.b_user else w.a_user end as other, w.at into m
      from public.marriages w where (w.a_user = me and w.a_key = (c ->> 'key')::bigint) or (w.b_user = me and w.b_key = (c ->> 'key')::bigint) limit 1;
    heirs := heirs || jsonb_build_array(jsonb_build_object('card', c, 'seeking', s.user_id is not null,
      'married', case when m.card is not null then jsonb_build_object('card', m.card, 'at', floor(extract(epoch from m.at) * 1000),
        'house', (select name from public.rulers where user_id = m.other and fair and not hidden)) end,
      'sent', (select jsonb_build_object('id', p.id, 'card', o.card, 'house', r.name, 'level', r.level, 'leftSeconds', floor(extract(epoch from p.at + interval '3 days' - now())))
        from public.proposals p join public.seekers o on o.user_id = p.to_user and o.heir = p.to_heir join public.rulers r on r.user_id = p.to_user where p.from_user = me and p.from_heir = i),
      'offers', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'card', o.card, 'house', r.name, 'level', r.level, 'leftSeconds', floor(extract(epoch from p.at + interval '3 days' - now()))) order by p.at), '[]'::jsonb)
        from public.proposals p join public.seekers o on o.user_id = p.from_user and o.heir = p.from_heir join public.rulers r on r.user_id = p.from_user
        where p.to_user = me and p.to_heir = i and r.fair and not r.hidden)));
  end loop;
  select coalesce(jsonb_agg(jsonb_build_object('tag', q.tag, 'card', q.card, 'house', q.name, 'level', q.level, 'asked', q.asked) order by q.asked, q.far, q.since), '[]'::jsonb) into people from (
    select o.tag, o.card, o.since, r.name, r.level, abs(r.level - coalesce(made, 1)) as far,
      exists (select 1 from public.refusals f where f.from_user = me and f.to_user = o.user_id and f.at > now() - interval '7 days') as asked
    from public.seekers o join public.rulers r using (user_id) where o.user_id <> me and r.fair and not r.hidden order by asked, far, o.since limit 30) q;
  return jsonb_build_object('ranked', public.ruler_shown(me), 'heirs', heirs, 'people', people);
end $$;

-- The player lets an heir meet other families, or calls the heir home again.
create or replace function public.offer_heir(p_heir int, p_on boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); c jsonb;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_on is not true then delete from public.seekers where user_id = me and heir = p_heir; return '{}'::jsonb; end if;
  if not public.ruler_shown(me) then return jsonb_build_object('problem', 'not_ranked'); end if;
  c := public.heir_card((select save from public.kingdoms where user_id = me), p_heir);
  if c is null or public.heir_married(me, (c ->> 'key')::bigint) then return jsonb_build_object('problem', 'not_free'); end if;
  insert into public.seekers (user_id, heir, card) values (me, p_heir, c) on conflict (user_id, heir) do update set card = excluded.card;
  return '{}'::jsonb;
end $$;

-- Both heirs leave the search, and every question to or from them ends with it.
create or replace function public.wed_heirs(p_a public.seekers, p_b public.seekers) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.marriages (a_user, a_heir, a_key, a_card, b_user, b_heir, b_key, b_card)
    values (p_a.user_id, p_a.heir, (p_a.card ->> 'key')::bigint, p_a.card, p_b.user_id, p_b.heir, (p_b.card ->> 'key')::bigint, p_b.card);
  delete from public.seekers where (user_id = p_a.user_id and heir = p_a.heir) or (user_id = p_b.user_id and heir = p_b.heir);
end $$;

create or replace function public.propose_marriage(p_heir int, p_tag uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); mine public.seekers; theirs public.seekers;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('marriage', 0)); -- one at a time, so nobody marries twice
  if not public.ruler_shown(me) then return jsonb_build_object('problem', 'not_ranked'); end if;
  delete from public.proposals where at < now() - interval '3 days' and from_user = me;
  select * into mine from public.seekers where user_id = me and heir = p_heir;
  if not found or public.heir_married(me, (mine.card ->> 'key')::bigint) then return jsonb_build_object('problem', 'not_free'); end if;
  select * into theirs from public.seekers where tag = p_tag and user_id <> me;
  if not found or not public.ruler_shown(theirs.user_id) or public.heir_married(theirs.user_id, (theirs.card ->> 'key')::bigint)
    or exists (select 1 from public.refusals where from_user = me and to_user = theirs.user_id and at > now() - interval '7 days') then return jsonb_build_object('problem', 'left'); end if;
  if not public.heir_likes(mine.card, theirs.card) or not public.heir_likes(theirs.card, mine.card) then return jsonb_build_object('problem', 'unwilling'); end if;
  if exists (select 1 from public.proposals where from_user = theirs.user_id and from_heir = theirs.heir and to_user = me and to_heir = p_heir and at > now() - interval '3 days') then
    perform public.wed_heirs(theirs, mine); -- they had asked first
    return jsonb_build_object('wed', true);
  end if;
  if exists (select 1 from public.proposals where from_user = me and from_heir = p_heir) then return jsonb_build_object('problem', 'waiting'); end if;
  insert into public.proposals (from_user, from_heir, to_user, to_heir) values (me, p_heir, theirs.user_id, theirs.heir);
  return '{}'::jsonb;
end $$;

-- The answer to a proposal. The one who asked may also take it back, which is a "no" that nobody remembers.
create or replace function public.answer_marriage(p_id uuid, p_yes boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); p public.proposals; a public.seekers; b public.seekers;
begin
  if me is null then raise exception 'not allowed' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('marriage', 0));
  select * into p from public.proposals where id = p_id and (to_user = me or from_user = me) and at > now() - interval '3 days';
  if not found then return jsonb_build_object('problem', 'left'); end if;
  if p.from_user = me then
    if p_yes is true then raise exception 'not allowed' using errcode = '42501'; end if;
    delete from public.proposals where id = p_id;
    return '{}'::jsonb;
  end if;
  if p_yes is not true then
    delete from public.proposals where id = p_id;
    insert into public.refusals (from_user, to_user) values (p.from_user, me) on conflict (from_user, to_user) do update set at = clock_timestamp();
    return '{}'::jsonb;
  end if;
  select * into a from public.seekers where user_id = p.from_user and heir = p.from_heir;
  select * into b from public.seekers where user_id = me and heir = p.to_heir;
  if not public.ruler_shown(me) then return jsonb_build_object('problem', 'not_ranked'); end if;
  if not public.ruler_shown(a.user_id) or public.heir_married(a.user_id, (a.card ->> 'key')::bigint) then return jsonb_build_object('problem', 'left'); end if;
  if public.heir_married(me, (b.card ->> 'key')::bigint) then return jsonb_build_object('problem', 'not_free'); end if;
  if not public.heir_likes(a.card, b.card) or not public.heir_likes(b.card, a.card) then return jsonb_build_object('problem', 'unwilling'); end if;
  perform public.wed_heirs(a, b);
  return jsonb_build_object('wed', true);
end $$;

revoke all on function public.heir_card(text, int), public.heir_likes(jsonb, jsonb), public.heir_married(uuid, bigint), public.ruler_shown(uuid), public.view_marriages(),
  public.offer_heir(int, boolean), public.wed_heirs(public.seekers, public.seekers), public.propose_marriage(int, uuid), public.answer_marriage(uuid, boolean) from public, anon, authenticated;
grant execute on function public.view_marriages(), public.offer_heir(int, boolean), public.propose_marriage(int, uuid), public.answer_marriage(uuid, boolean) to authenticated;
