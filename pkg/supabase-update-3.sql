-- Poker Pound update 3: stakes tiers, daily challenges, the £ shop, friends and weekly leaderboards.
-- Run this ONCE in the SQL Editor of your poker project, after supabase-setup.sql and supabase-update-2.sql.

alter table public.profiles
  add column if not exists week_net bigint not null default 0,
  add column if not exists week_start date;

-- Higher stakes need bigger buy-ins (was limited to £5,000).
create or replace function public.buy_in(amount int) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if amount < 100 or amount > 100000 then raise exception 'bad amount'; end if;
  update public.profiles
     set bankroll = bankroll - amount, table_stack = table_stack + amount
   where id = auth.uid() and bankroll >= amount
  returning bankroll into b;
  if b is null then raise exception 'insufficient funds'; end if;
  return b;
end $$;

-- Record a hand, now also tracking this week's winnings (weeks start on Monday).
create or replace function public.record_hand(won boolean, net int, pot int, rank int) returns void
language plpgsql security definer set search_path = public as $$
declare wk date := date_trunc('week', current_date)::date;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.profiles set
    hands_played = hands_played + 1,
    hands_won = hands_won + (case when won then 1 else 0 end),
    total_net = total_net + net,
    biggest_pot = case when won then greatest(biggest_pot, pot) else biggest_pot end,
    best_rank = case when won then greatest(best_rank, rank) else best_rank end,
    week_net = case when week_start = wk then week_net + net else net end,
    week_start = wk
  where id = auth.uid();
end $$;

-- Spend £ in the shop.
create or replace function public.spend(amount int, item text) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if amount <= 0 or amount > 20000 then raise exception 'bad amount'; end if;
  update public.profiles set bankroll = bankroll - amount
   where id = auth.uid() and bankroll >= amount returning bankroll into b;
  if b is null then raise exception 'insufficient funds'; end if;
  return b;
end $$;

-- Progress saving, now also paying £300 per daily challenge completed today.
create or replace function public.save_progress(p jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  old jsonb; oa int; na int; oc int; nc int; od text; nd text; odone int; ndone int; reward bigint; b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(p) <> 'object' or length(p::text) > 8000 then raise exception 'bad progress'; end if;
  select progress into old from public.profiles where id = auth.uid();
  oa := case when jsonb_typeof(old->'ach') = 'array' then jsonb_array_length(old->'ach') else 0 end;
  na := case when jsonb_typeof(p->'ach') = 'array' then least(jsonb_array_length(p->'ach'), 40) else 0 end;
  oc := case when old->>'camp' ~ '^[0-9]+$' then (old->>'camp')::int else 0 end;
  nc := case when p->>'camp' ~ '^[0-9]+$' then least((p->>'camp')::int, 12) else 0 end;
  od := old->'dc'->>'d'; nd := p->'dc'->>'d';
  odone := case when od = nd and jsonb_typeof(old->'dc'->'done') = 'array' then jsonb_array_length(old->'dc'->'done') else 0 end;
  ndone := case when nd = to_char(current_date, 'YYYY-MM-DD') and jsonb_typeof(p->'dc'->'done') = 'array'
                then least(jsonb_array_length(p->'dc'->'done'), 3) else 0 end;
  reward := greatest(na - oa, 0) * 500 + greatest(nc - oc, 0) * 2000 + greatest(ndone - odone, 0) * 300;
  update public.profiles set progress = p, bankroll = bankroll + reward
   where id = auth.uid() returning bankroll into b;
  return b;
end $$;

-- Friends list.
create table if not exists public.friendships (
  user_id uuid not null references auth.users(id) on delete cascade,
  friend_id uuid not null references auth.users(id) on delete cascade,
  primary key (user_id, friend_id)
);
alter table public.friendships enable row level security;
drop policy if exists "read own friends" on public.friendships;
create policy "read own friends" on public.friendships for select to authenticated using (user_id = auth.uid());
drop policy if exists "add own friends" on public.friendships;
create policy "add own friends" on public.friendships for insert to authenticated
  with check (user_id = auth.uid() and friend_id <> auth.uid());
drop policy if exists "remove own friends" on public.friendships;
create policy "remove own friends" on public.friendships for delete to authenticated using (user_id = auth.uid());
grant select, insert, delete on public.friendships to authenticated;

revoke all on function public.buy_in(int) from public, anon;
revoke all on function public.record_hand(boolean, int, int, int) from public, anon;
revoke all on function public.spend(int, text) from public, anon;
revoke all on function public.save_progress(jsonb) from public, anon;
grant execute on function public.buy_in(int) to authenticated;
grant execute on function public.record_hand(boolean, int, int, int) to authenticated;
grant execute on function public.spend(int, text) to authenticated;
grant execute on function public.save_progress(jsonb) to authenticated;
