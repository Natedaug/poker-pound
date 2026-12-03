-- Poker Pound: accounts, £ bankroll and stats.
-- Run this once: Supabase dashboard > SQL Editor > New query > paste > Run.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 2 and 12),
  avatar text not null default '🙂' check (char_length(avatar) <= 8),
  color text not null default '#E3B23C' check (color ~ '^#[0-9a-fA-F]{6}$'),
  bankroll bigint not null default 10000 check (bankroll >= 0),
  table_stack bigint not null default 0 check (table_stack >= 0),
  hands_played int not null default 0,
  hands_won int not null default 0,
  total_net bigint not null default 0,
  biggest_pot bigint not null default 0,
  best_rank int not null default -1,
  last_topup timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles are readable" on public.profiles;
create policy "profiles are readable" on public.profiles
  for select to authenticated using (true);

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Players may only edit their name, avatar and color directly.
-- Bankroll and stats change only through the functions below.
revoke insert, update, delete on public.profiles from authenticated, anon;
grant update (username, avatar, color) on public.profiles to authenticated;

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare u text;
begin
  u := left(trim(coalesce(new.raw_user_meta_data->>'username', '')), 12);
  if char_length(u) < 2 then u := 'Player' || floor(random() * 9000 + 1000)::int; end if;
  begin
    insert into public.profiles (id, username) values (new.id, u);
  exception when unique_violation then
    insert into public.profiles (id, username) values (new.id, left(u, 8) || floor(random() * 900 + 100)::int);
  end;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Move £ from bankroll onto the table (buy-in or rebuy).
create or replace function public.buy_in(amount int) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if amount < 100 or amount > 5000 then raise exception 'bad amount'; end if;
  update public.profiles
     set bankroll = bankroll - amount, table_stack = table_stack + amount
   where id = auth.uid() and bankroll >= amount
  returning bankroll into b;
  if b is null then raise exception 'insufficient funds'; end if;
  return b;
end $$;

-- Remember how many chips a player currently has at a table.
create or replace function public.sync_stack(stack int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.profiles set table_stack = least(greatest(stack, 0), 200000) where id = auth.uid();
end $$;

-- Move the table stack back into the bankroll (pass null to use the saved stack).
create or replace function public.cash_out(stack int default null) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.profiles
     set table_stack = least(greatest(coalesce(stack, table_stack), 0), 200000)
   where id = auth.uid();
  update public.profiles set bankroll = bankroll + table_stack, table_stack = 0
   where id = auth.uid() returning bankroll into b;
  return b;
end $$;

-- Record the result of one hand.
create or replace function public.record_hand(won boolean, net int, pot int, rank int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.profiles set
    hands_played = hands_played + 1,
    hands_won = hands_won + (case when won then 1 else 0 end),
    total_net = total_net + net,
    biggest_pot = case when won then greatest(biggest_pot, pot) else biggest_pot end,
    best_rank = case when won then greatest(best_rank, rank) else best_rank end
  where id = auth.uid();
end $$;

-- Free £5,000 once a day when the player is nearly broke.
create or replace function public.claim_topup() returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.profiles set bankroll = bankroll + 5000, last_topup = now()
   where id = auth.uid() and bankroll + table_stack < 1000
     and (last_topup is null or last_topup < now() - interval '1 day')
  returning bankroll into b;
  if b is null then raise exception 'not available'; end if;
  return b;
end $$;

-- Only signed-in players can call these.
revoke all on function public.buy_in(int) from public, anon;
revoke all on function public.sync_stack(int) from public, anon;
revoke all on function public.cash_out(int) from public, anon;
revoke all on function public.record_hand(boolean, int, int, int) from public, anon;
revoke all on function public.claim_topup() from public, anon;
grant execute on function public.buy_in(int) to authenticated;
grant execute on function public.sync_stack(int) to authenticated;
grant execute on function public.cash_out(int) to authenticated;
grant execute on function public.record_hand(boolean, int, int, int) to authenticated;
grant execute on function public.claim_topup() to authenticated;
