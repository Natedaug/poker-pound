-- Poker Pound update 2: progress (XP, achievements, campaign) and the daily login bonus.
-- Run this ONCE in the SQL Editor of your poker project, after supabase-setup.sql.

alter table public.profiles
  add column if not exists progress jsonb not null default '{}'::jsonb,
  add column if not exists streak int not null default 0,
  add column if not exists last_daily date;

-- Save XP / achievements / campaign progress. New achievements pay £500 each and
-- each newly cleared campaign stage pays £2,000 (worked out here, not by the app).
create or replace function public.save_progress(p jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  old jsonb; oa int; na int; oc int; nc int; reward bigint; b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(p) <> 'object' or length(p::text) > 4000 then raise exception 'bad progress'; end if;
  select progress into old from public.profiles where id = auth.uid();
  oa := case when jsonb_typeof(old->'ach') = 'array' then jsonb_array_length(old->'ach') else 0 end;
  na := case when jsonb_typeof(p->'ach') = 'array' then least(jsonb_array_length(p->'ach'), 40) else 0 end;
  oc := case when old->>'camp' ~ '^[0-9]+$' then (old->>'camp')::int else 0 end;
  nc := case when p->>'camp' ~ '^[0-9]+$' then least((p->>'camp')::int, 12) else 0 end;
  reward := greatest(na - oa, 0) * 500 + greatest(nc - oc, 0) * 2000;
  update public.profiles set progress = p, bankroll = bankroll + reward
   where id = auth.uid() returning bankroll into b;
  return b;
end $$;

-- Daily login bonus: £500, plus £250 for each extra day in a row (up to £2,000).
create or replace function public.claim_daily() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_last date; v_streak int; v_reward int; b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select last_daily, streak into v_last, v_streak from public.profiles where id = auth.uid();
  if v_last = current_date then raise exception 'already claimed'; end if;
  if v_last = current_date - 1 then v_streak := coalesce(v_streak, 0) + 1; else v_streak := 1; end if;
  v_reward := 500 + 250 * least(v_streak - 1, 6);
  update public.profiles set bankroll = bankroll + v_reward, streak = v_streak, last_daily = current_date
   where id = auth.uid() returning bankroll into b;
  return jsonb_build_object('bankroll', b, 'streak', v_streak, 'reward', v_reward);
end $$;

revoke all on function public.save_progress(jsonb) from public, anon;
revoke all on function public.claim_daily() from public, anon;
grant execute on function public.save_progress(jsonb) to authenticated;
grant execute on function public.claim_daily() to authenticated;
