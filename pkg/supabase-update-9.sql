-- Poker Pound update 9: community. Run ONCE in the SQL Editor of the poker project (after update 8).
-- Adds: last seen, a profile wall (cheers / challenges / gifts), and a community feed.
-- Nothing here lets anyone type free text to another player: messages are fixed presets.

alter table public.profiles add column if not exists last_seen timestamptz;

create or replace function public.touch_seen() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  update public.profiles set last_seen = now() where id = auth.uid();
end $$;
revoke all on function public.touch_seen() from public, anon;
grant execute on function public.touch_seen() to authenticated;

-- ---------- wall ----------
create table if not exists public.wall (
  id bigint generated always as identity primary key,
  to_id uuid not null references public.profiles(id) on delete cascade,
  from_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('cheer','gg','respect','rematch','challenge','gift')),
  amount int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists wall_to_idx on public.wall (to_id, created_at desc);
alter table public.wall enable row level security;
drop policy if exists "wall readable" on public.wall;
create policy "wall readable" on public.wall for select to authenticated using (true);

create or replace function public.post_wall(to_id uuid, kind text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if to_id = auth.uid() then raise exception 'not yourself'; end if;
  if kind not in ('cheer','gg','respect','rematch','challenge') then raise exception 'bad kind'; end if;
  if not exists (select 1 from public.profiles where id = to_id) then raise exception 'no such player'; end if;
  if (select count(*) from public.wall w where w.from_id = auth.uid() and w.created_at > now() - interval '1 day') >= 40 then
    raise exception 'slow down, try again tomorrow';
  end if;
  if exists (select 1 from public.wall w where w.from_id = auth.uid() and w.to_id = post_wall.to_id
             and w.kind = post_wall.kind and w.created_at > now() - interval '1 hour') then
    raise exception 'already sent that recently';
  end if;
  insert into public.wall (to_id, from_id, kind) values (to_id, auth.uid(), kind);
end $$;
revoke all on function public.post_wall(uuid, text) from public, anon;
grant execute on function public.post_wall(uuid, text) to authenticated;

-- Gifts: the sender pays the full amount, the receiver gets 90% (the rest leaves the economy).
create or replace function public.send_gift(to_id uuid, amount int) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if to_id = auth.uid() then raise exception 'not yourself'; end if;
  if amount < 50 or amount > 500 then raise exception 'gifts are $50 to $500'; end if;
  if not exists (select 1 from public.profiles where id = to_id) then raise exception 'no such player'; end if;
  if (select count(*) from public.wall w where w.from_id = auth.uid() and w.kind = 'gift' and w.created_at > now() - interval '1 day') >= 5 then
    raise exception 'five gifts a day is the limit';
  end if;
  update public.profiles set bankroll = bankroll - amount
   where id = auth.uid() and bankroll >= amount returning bankroll into b;
  if b is null then raise exception 'not enough bankroll'; end if;
  update public.profiles set bankroll = bankroll + floor(amount * 0.9) where id = to_id;
  insert into public.wall (to_id, from_id, kind, amount) values (to_id, auth.uid(), 'gift', floor(amount * 0.9));
  return b;
end $$;
revoke all on function public.send_gift(uuid, int) from public, anon;
grant execute on function public.send_gift(uuid, int) to authenticated;

-- ---------- community feed ----------
create table if not exists public.feed (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('bigpot','level','camp','streak','tourney','hof')),
  n bigint not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists feed_time_idx on public.feed (created_at desc);
create index if not exists feed_user_idx on public.feed (user_id, created_at desc);
alter table public.feed enable row level security;
drop policy if exists "feed readable" on public.feed;
create policy "feed readable" on public.feed for select to authenticated using (true);

create or replace function public.post_feed(kind text, n bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  if kind not in ('bigpot','level','camp','streak','tourney','hof') then return; end if;
  if exists (select 1 from public.feed f where f.user_id = auth.uid() and f.kind = post_feed.kind
             and f.created_at > now() - interval '10 minutes') then return; end if;
  insert into public.feed (user_id, kind, n) values (auth.uid(), kind, least(greatest(n, 0), 100000000));
end $$;
revoke all on function public.post_feed(text, bigint) from public, anon;
grant execute on function public.post_feed(text, bigint) to authenticated;
