-- Poker Pound update 4: tournament prizes and refunds.
-- Run this ONCE in the SQL Editor of your poker project, after the earlier setup/update files.

alter table public.profiles add column if not exists last_award timestamptz;

-- Pay out a tournament prize (or refund an entry fee if you leave before it starts).
-- Limited to one payout every 15 seconds and £100,000 at a time.
create or replace function public.award(amount int, reason text) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if amount < 1 or amount > 100000 then raise exception 'bad amount'; end if;
  update public.profiles set bankroll = bankroll + amount, last_award = now()
   where id = auth.uid() and (last_award is null or last_award < now() - interval '15 seconds')
  returning bankroll into b;
  if b is null then raise exception 'too soon'; end if;
  return b;
end $$;

revoke all on function public.award(int, text) from public, anon;
grant execute on function public.award(int, text) to authenticated;
