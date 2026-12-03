-- Poker Pound update 11: anti-cheat hardening. Run ONCE in the SQL Editor of the poker project (after update 10).
-- The game still runs in the browser, so these rules cannot make cheating impossible, but they stop the cheap tricks:
--  * award() can only pay out what a player's own stakes could plausibly have earned (plus a small daily allowance)
--  * cash_out() / sync_stack() cap a table stack by the buy-in and how long the player sat there, and
--    table profit is capped at $1,000,000 a day (change DAILY_TABLE_CAP below if your stakes are bigger)
--  * save_progress() pays each achievement / campaign stage / daily challenge reward once, ever (no reset-and-reclaim loop)
--  * record_hand() stats are clamped and rate limited, and the season total counts at most $20,000 per player

alter table public.profiles
  add column if not exists table_buyin bigint not null default 0,
  add column if not exists table_since timestamptz,
  add column if not exists game_credit bigint not null default 0,
  add column if not exists tour_credit bigint not null default 0,
  add column if not exists free_day date,
  add column if not exists free_used bigint not null default 0,
  add column if not exists max_ach int not null default 0,
  add column if not exists max_camp int not null default 0,
  add column if not exists done_day date,
  add column if not exists max_done int not null default 0,
  add column if not exists last_hot date,
  add column if not exists last_stats timestamptz,
  add column if not exists table_day date,
  add column if not exists table_profit bigint not null default 0;

-- Start the high-water marks from what players already have, so nobody is paid twice for old progress.
update public.profiles set
  max_ach = greatest(max_ach, case when jsonb_typeof(progress->'ach') = 'array' then least(jsonb_array_length(progress->'ach'), 60) else 0 end),
  max_camp = greatest(max_camp, case when progress->>'camp' ~ '^[0-9]+$' then least((progress->>'camp')::int, 35) else 0 end),
  last_hot = coalesce(last_hot, case when progress->'hotd'->>'d' ~ '^\d{4}-\d{2}-\d{2}$' then (progress->'hotd'->>'d')::date end);

-- A stack that was already on a table when you run this keeps working.
update public.profiles set table_buyin = table_stack, table_since = now() where table_stack > 0 and table_buyin = 0;

create or replace function public.buy_in(amount int) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if amount < 100 or amount > 2000000 then raise exception 'bad amount'; end if;
  update public.profiles
     set bankroll = bankroll - amount,
         table_buyin = case when table_stack = 0 then amount else table_buyin + amount end,
         table_since = case when table_stack = 0 then now() else table_since end,
         table_stack = table_stack + amount
   where id = auth.uid() and bankroll >= amount
  returning bankroll into b;
  if b is null then raise exception 'insufficient funds'; end if;
  return b;
end $$;

-- Largest stack that is believable for this player right now: 1.5x the buy-in, growing to 9x over about 15 minutes.
create or replace function public.stack_cap(buyin bigint, since timestamptz, cur bigint) returns bigint
language sql immutable as $$
  select greatest(cur, floor(greatest(buyin, 1) *
    least(9, 1.5 + extract(epoch from (now() - coalesce(since, now()))) / 120.0))::bigint)
$$;

create or replace function public.sync_stack(stack int) returns void
language plpgsql security definer set search_path = public as $$
declare p public.profiles%rowtype;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into p from public.profiles where id = auth.uid();
  update public.profiles
     set table_stack = least(greatest(stack, 0), public.stack_cap(p.table_buyin, p.table_since, 0))
   where id = auth.uid();
end $$;

create or replace function public.cash_out(stack int default null) returns bigint
language plpgsql security definer set search_path = public as $$
declare p public.profiles%rowtype; s bigint; b bigint; prof bigint; used bigint; daily_cap constant bigint := 1000000; -- DAILY_TABLE_CAP
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into p from public.profiles where id = auth.uid() for update;
  s := least(greatest(coalesce(stack, p.table_stack), 0), public.stack_cap(p.table_buyin, p.table_since, 0));
  used := case when p.table_day = current_date then p.table_profit else 0 end;
  prof := s - p.table_buyin;
  if prof > 0 then
    prof := least(prof, greatest(daily_cap - used, 0));
    s := p.table_buyin + prof;
  end if;
  update public.profiles
     set bankroll = bankroll + s, table_stack = 0, table_buyin = 0, table_since = null,
         table_day = current_date, table_profit = greatest(used + (s - p.table_buyin), 0)
   where id = auth.uid() returning bankroll into b;
  return b;
end $$;

-- Stakes create a credit that winnings can draw on (mini-games x10, tournaments x60).
create or replace function public.spend(amount int, item text) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if amount <= 0 or amount > 500000 then raise exception 'bad amount'; end if;
  update public.profiles
     set bankroll = bankroll - amount,
         game_credit = game_credit + case when item like 'game:%' then amount::bigint * 10 else 0 end,
         tour_credit = tour_credit + case when item = 'tourney' then amount::bigint * 60 else 0 end
   where id = auth.uid() and bankroll >= amount
  returning bankroll into b;
  if b is null then raise exception 'insufficient funds'; end if;
  return b;
end $$;

-- Payouts: 'game' draws on game credit first, then a $30,000 daily allowance (daily run, chips, events).
--          'tourney' / 'refund' draw on tournament credit. Anything else only gets the allowance.
create or replace function public.award(amount int, reason text) returns bigint
language plpgsql security definer set search_path = public as $$
declare p public.profiles%rowtype; b bigint; rest bigint; use_c bigint := 0; use_t bigint := 0; use_f bigint := 0; allow bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if amount < 1 or amount > 5000000 then raise exception 'bad amount'; end if;
  select * into p from public.profiles where id = auth.uid() for update;
  if p.last_award is not null and p.last_award > now() - interval '15 seconds' then raise exception 'too soon'; end if;
  if p.free_day is distinct from current_date then p.free_day := current_date; p.free_used := 0; end if;
  rest := amount;
  if reason = 'game' then use_c := least(rest, p.game_credit); rest := rest - use_c;
  elsif reason in ('tourney', 'refund') then use_t := least(rest, p.tour_credit); rest := rest - use_t;
  end if;
  allow := greatest(30000 - p.free_used, 0);
  use_f := least(rest, allow); rest := rest - use_f;
  if use_c + use_t + use_f = 0 then return p.bankroll; end if; -- nothing justified: pay nothing, quietly
  -- pay what is justified; anything beyond is dropped rather than failing the whole batch
  update public.profiles
     set bankroll = bankroll + use_c + use_t + use_f, last_award = now(),
         game_credit = game_credit - use_c, tour_credit = tour_credit - use_t,
         free_day = p.free_day, free_used = p.free_used + use_f
   where id = auth.uid() returning bankroll into b;
  return b;
end $$;

create or replace function public.record_hand(won boolean, net int, pot int, rank int) returns void
language plpgsql security definer set search_path = public as $$
declare p public.profiles%rowtype; lim bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into p from public.profiles where id = auth.uid() for update;
  if p.last_stats is not null and p.last_stats > now() - interval '2 seconds' then return; end if;
  lim := greatest(p.table_buyin, 1000) * 9;
  update public.profiles set
    last_stats = now(),
    hands_played = hands_played + 1,
    hands_won = hands_won + (case when won then 1 else 0 end),
    total_net = total_net + least(greatest(net, -lim), lim),
    biggest_pot = case when won then greatest(biggest_pot, least(greatest(pot, 0), lim)) else biggest_pot end,
    best_rank = case when won and rank between 0 and 8 then greatest(best_rank, rank) else best_rank end
  where id = auth.uid();
end $$;

-- Progress: each reward is paid only above the player's all-time high-water mark.
create or replace function public.save_progress(p jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  me public.profiles%rowtype; na int; nc int; nd text; ndone int; reward bigint := 0; b bigint; today date := current_date;
  base_done int; hot int := 0;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(p) <> 'object' or length(p::text) > 12000 then raise exception 'bad progress'; end if;
  select * into me from public.profiles where id = auth.uid() for update;
  na := case when jsonb_typeof(p->'ach') = 'array' then least(jsonb_array_length(p->'ach'), 60) else 0 end;
  nc := case when p->>'camp' ~ '^[0-9]+$' then least((p->>'camp')::int, 35) else 0 end;
  nd := p->'dc'->>'d';
  ndone := case when nd = to_char(today, 'YYYY-MM-DD') and jsonb_typeof(p->'dc'->'done') = 'array'
                then least(jsonb_array_length(p->'dc'->'done'), 3) else 0 end;
  base_done := case when me.done_day = today then me.max_done else 0 end;
  -- campaign stages can only be earned one at a time per save (no jumping from 0 to 35 in one call)
  nc := least(nc, me.max_camp + 3);
  if p->'hotd'->>'d' = to_char(today, 'YYYY-MM-DD') and coalesce(p->'hotd'->>'ok','false') = 'true'
     and (me.last_hot is null or me.last_hot < today) then hot := 150; end if;
  reward := greatest(na - me.max_ach, 0) * 500 + greatest(nc - me.max_camp, 0) * 2000
          + greatest(ndone - base_done, 0) * 300 + hot;
  update public.profiles set
    progress = p,
    bankroll = bankroll + reward,
    max_ach = greatest(max_ach, na),
    max_camp = greatest(max_camp, nc),
    done_day = today,
    max_done = greatest(base_done, ndone),
    last_hot = case when hot > 0 then today else last_hot end
  where id = auth.uid() returning bankroll into b;
  return b;
end $$;

-- Season: each player counts for at most $20,000 toward the community goal; reports at most every 20s.
alter table public.season add column if not exists upd timestamptz;
create or replace function public.season_add(delta bigint, nh int) returns void
language plpgsql security definer set search_path = public as $$
declare w date := date_trunc('week', now())::date; u timestamptz;
begin
  if auth.uid() is null then return; end if;
  insert into public.season (week, user_id, net, hands) values (w, auth.uid(), 0, 0) on conflict do nothing;
  select upd into u from public.season where week = w and user_id = auth.uid();
  if u is not null and u > now() - interval '20 seconds' then raise exception 'too soon'; end if;
  update public.season
     set net = least(greatest(season.net + least(greatest(delta, -50000), 50000), -300000), 300000),
         hands = least(season.hands + least(greatest(nh, 0), 200), 100000), upd = now()
   where week = w and user_id = auth.uid();
end $$;

create or replace function public.season_totals() returns jsonb
language plpgsql security definer set search_path = public as $$
declare w date := date_trunc('week', now())::date; tot bigint; pl int; mine record;
begin
  select coalesce(sum(least(net, 20000)),0), count(*) into tot, pl from public.season where week = w and hands > 0;
  select * into mine from public.season where week = w and user_id = auth.uid();
  return jsonb_build_object('week', w, 'total', tot, 'players', pl,
    'goal', 50000 + 15000 * pl,
    'mynet', coalesce(mine.net, 0), 'myhands', coalesce(mine.hands, 0), 'claimed', coalesce(mine.claimed, false));
end $$;

revoke all on function public.stack_cap(bigint, timestamptz, bigint) from public, anon, authenticated;
revoke all on function public.buy_in(int), public.sync_stack(int), public.cash_out(int), public.spend(int, text),
  public.award(int, text), public.record_hand(boolean, int, int, int), public.save_progress(jsonb),
  public.season_add(bigint, int), public.season_totals() from public, anon;
grant execute on function public.buy_in(int), public.sync_stack(int), public.cash_out(int), public.spend(int, text),
  public.award(int, text), public.record_hand(boolean, int, int, int), public.save_progress(jsonb),
  public.season_add(bigint, int), public.season_totals() to authenticated;
