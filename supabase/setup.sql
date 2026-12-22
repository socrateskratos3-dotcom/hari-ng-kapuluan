-- Hari ng Kapuluan: accounts and online saves. Paste all of it into the Supabase SQL editor and run it once.
-- It is safe to run again: it never deletes a kingdom.

create table if not exists public.kingdoms (
  user_id uuid primary key references auth.users (id) on delete cascade,
  save text check (length(save) <= 300000),
  revision bigint not null default 0,
  -- The device that has the kingdom open, and the one that saved it last.
  device text not null,
  saved_by text,
  updated_at timestamptz not null default now()
);

-- Nobody reads or writes the table directly; players only have the functions below, for their own kingdom.
alter table public.kingdoms enable row level security;
revoke all on public.kingdoms from public, anon, authenticated;

create or replace function public.open_kingdom(p_device text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare k public.kingdoms;
begin
  if auth.uid() is null or p_device is null or length(p_device) not between 8 and 80 then raise exception 'not allowed' using errcode = '42501'; end if;
  insert into public.kingdoms (user_id, device) values (auth.uid(), p_device)
    on conflict (user_id) do update set device = excluded.device
    returning * into k;
  return jsonb_build_object('save', k.save, 'revision', k.revision, 'saved_by', k.saved_by, 'now', floor(extract(epoch from clock_timestamp()) * 1000));
end $$;

-- Only the device that has the kingdom open may save, and never over a later save.
create or replace function public.save_kingdom(p_device text, p_revision bigint, p_save text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or p_save is null then raise exception 'not allowed' using errcode = '42501'; end if;
  update public.kingdoms set save = p_save, revision = p_revision, saved_by = p_device, updated_at = now()
    where user_id = auth.uid() and device = p_device and revision < p_revision;
  return jsonb_build_object('ok', found, 'now', floor(extract(epoch from clock_timestamp()) * 1000));
end $$;

-- Deletes the player's account, and the kingdom with it.
create or replace function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.open_kingdom(text), public.save_kingdom(text, bigint, text), public.delete_account() from public, anon;
grant execute on function public.open_kingdom(text), public.save_kingdom(text, bigint, text), public.delete_account() to authenticated;
