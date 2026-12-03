-- Poker Pound update 10: weekly community season (everyone vs the bots).
-- Run ONCE in the SQL Editor of the poker project (after update 9).

create table if not exists public.season (
  week date not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  net bigint not null default 0,
  hands int not null default 0,
  claimed boolean not null default false,
  primary key (week, user_id)
);
alter table public.season enable row level security;
drop policy if exists "season readable" on public.season;
create policy "season readable" on public.season for select to authenticated using (true);

-- Report your net result against bots (chips won minus chips put in). Capped per call and per week.
create or replace function public.season_add(delta bigint, nh int) returns void
language plpgsql security definer set search_path = public as $$
declare w date := date_trunc('week', now())::date;
begin
  if auth.uid() is null then return; end if;
  insert into public.season (week, user_id, net, hands) values (w, auth.uid(), 0, 0) on conflict do nothing;
  update public.season
     set net = least(greatest(season.net + least(greatest(delta, -50000), 50000), -300000), 300000),
         hands = least(season.hands + least(greatest(nh, 0), 200), 100000)
   where week = w and user_id = auth.uid();
end $$;
revoke all on function public.season_add(bigint, int) from public, anon;
grant execute on function public.season_add(bigint, int) to authenticated;

-- Totals for this week: community net, players, the goal, and your own line.
create or replace function public.season_totals() returns jsonb
language plpgsql security definer set search_path = public as $$
declare w date := date_trunc('week', now())::date; tot bigint; pl int; mine record;
begin
  select coalesce(sum(net),0), count(*) into tot, pl from public.season where week = w and hands > 0;
  select * into mine from public.season where week = w and user_id = auth.uid();
  return jsonb_build_object('week', w, 'total', tot, 'players', pl,
    'goal', 50000 + 15000 * pl,
    'mynet', coalesce(mine.net, 0), 'myhands', coalesce(mine.hands, 0), 'claimed', coalesce(mine.claimed, false));
end $$;
revoke all on function public.season_totals() from public, anon;
grant execute on function public.season_totals() to authenticated;

-- Everyone who played at least 15 hands gets $1,500 once the community beats this week's goal.
create or replace function public.season_claim() returns bigint
language plpgsql security definer set search_path = public as $$
declare w date := date_trunc('week', now())::date; t jsonb; b bigint; ok boolean;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  t := public.season_totals();
  if (t->>'total')::bigint < (t->>'goal')::bigint then raise exception 'goal not reached yet'; end if;
  update public.season set claimed = true
   where week = w and user_id = auth.uid() and hands >= 15 and not claimed returning true into ok;
  if ok is null then raise exception 'nothing to claim'; end if;
  update public.profiles set bankroll = bankroll + 1500 where id = auth.uid() returning bankroll into b;
  return b;
end $$;
revoke all on function public.season_claim() from public, anon;
grant execute on function public.season_claim() to authenticated;
