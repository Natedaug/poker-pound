-- Poker Pound update 8: bigger tournaments and super-high stakes.
-- Run this ONCE in the SQL Editor of your poker project, after update 7.
-- Raises the server-side limits so 100+ player main events (big buy-ins and prizes)
-- and the Titan / Sovereign cash games can work.

create or replace function public.buy_in(amount int) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if amount < 100 or amount > 2000000 then raise exception 'bad amount'; end if;
  update public.profiles
     set bankroll = bankroll - amount, table_stack = table_stack + amount
   where id = auth.uid() and bankroll >= amount
  returning bankroll into b;
  if b is null then raise exception 'insufficient funds'; end if;
  return b;
end $$;

create or replace function public.spend(amount int, item text) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if amount <= 0 or amount > 500000 then raise exception 'bad amount'; end if;
  update public.profiles set bankroll = bankroll - amount
   where id = auth.uid() and bankroll >= amount returning bankroll into b;
  if b is null then raise exception 'insufficient funds'; end if;
  return b;
end $$;

create or replace function public.award(amount int, reason text) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if amount < 1 or amount > 5000000 then raise exception 'bad amount'; end if;
  update public.profiles set bankroll = bankroll + amount, last_award = now()
   where id = auth.uid() and (last_award is null or last_award < now() - interval '15 seconds')
  returning bankroll into b;
  if b is null then raise exception 'too soon'; end if;
  return b;
end $$;

create or replace function public.sync_stack(stack int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.profiles set table_stack = least(greatest(stack, 0), 5000000) where id = auth.uid();
end $$;

create or replace function public.cash_out(stack int default null) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.profiles
     set table_stack = least(greatest(coalesce(stack, table_stack), 0), 5000000)
   where id = auth.uid();
  update public.profiles set bankroll = bankroll + table_stack, table_stack = 0
   where id = auth.uid() returning bankroll into b;
  return b;
end $$;

revoke all on function public.award(int, text) from public, anon;
grant execute on function public.award(int, text) to authenticated;
