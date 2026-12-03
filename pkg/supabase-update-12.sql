-- Poker Pound update 12: Weekly Showdown (a free tournament everyone plays any time during the week).
-- Run ONCE in the SQL Editor of the poker project (after update 11).

create table if not exists public.tourney_week (
  week date not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  entered_at timestamptz not null default now(),
  place int,
  field int,
  hands int not null default 0,
  finished_at timestamptz,
  claimed boolean not null default false,
  primary key (week, user_id)
);
alter table public.tourney_week enable row level security;
drop policy if exists "tourney readable" on public.tourney_week;
create policy "tourney readable" on public.tourney_week for select to authenticated using (true);

-- One scored run per week. Returns true if this run is the scored one, false if you already played (practice).
create or replace function public.tourney_enter() returns boolean
language plpgsql security definer set search_path = public as $$
declare w date := date_trunc('week', now())::date; n int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  insert into public.tourney_week (week, user_id) values (w, auth.uid()) on conflict do nothing;
  get diagnostics n = row_count;
  return n > 0;
end $$;
revoke all on function public.tourney_enter() from public, anon;
grant execute on function public.tourney_enter() to authenticated;

-- Report the finish. Only once, only after a minimum play time, only sane numbers.
create or replace function public.tourney_finish(p int, f int, h int) returns boolean
language plpgsql security definer set search_path = public as $$
declare w date := date_trunc('week', now())::date; n int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if f < 2 or f > 200 or p < 1 or p > f then raise exception 'bad result'; end if;
  update public.tourney_week
     set place = p, field = f, hands = least(greatest(h, 0), 2000), finished_at = now()
   where week = w and user_id = auth.uid() and place is null
     and (p = f or now() - entered_at >= interval '45 seconds' + (least(greatest(h,0),2000) * interval '1 second'));
  get diagnostics n = row_count;
  return n > 0;
end $$;
revoke all on function public.tourney_finish(int, int, int) from public, anon;
grant execute on function public.tourney_finish(int, int, int) to authenticated;

-- Board for this week (top 25) plus your own line. Ranking: better place, then more hands survived, then earlier finish.
create or replace function public.tourney_board(wk date default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare w date := coalesce(wk, date_trunc('week', now())::date); rows jsonb; mine jsonb; ent int;
begin
  select count(*) into ent from public.tourney_week where week = w;
  select coalesce(jsonb_agg(x order by x.rk), '[]'::jsonb) into rows from (
    select row_number() over (order by t.place, t.hands desc, t.finished_at) as rk, t.user_id as id,
           p.username, p.avatar, p.color, t.place, t.field, t.hands
      from public.tourney_week t join public.profiles p on p.id = t.user_id
     where t.week = w and t.place is not null
     order by 1 limit 25) x;
  select to_jsonb(y) into mine from (
    select (select count(*) + 1 from public.tourney_week o where o.week = w and o.place is not null
              and (o.place, -o.hands, o.finished_at) < (t.place, -t.hands, t.finished_at)) as rk,
           t.place, t.field, t.hands, t.claimed, (t.place is not null) as done
      from public.tourney_week t where t.week = w and t.user_id = auth.uid()) y;
  return jsonb_build_object('week', w, 'entrants', ent, 'rows', rows, 'mine', mine);
end $$;
revoke all on function public.tourney_board(date) from public, anon;
grant execute on function public.tourney_board(date) to authenticated;

-- Last week's prizes: 1st $50,000, 2nd $25,000, 3rd $10,000, 4th-10th $2,500, everyone who finished $500.
create or replace function public.tourney_claim() returns jsonb
language plpgsql security definer set search_path = public as $$
declare w date := (date_trunc('week', now())::date - 7); b jsonb; r int; amt bigint; ok boolean; nb bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  b := public.tourney_board(w);
  if b->'mine' is null or (b->'mine'->>'done')::boolean is not true then raise exception 'nothing to claim'; end if;
  r := (b->'mine'->>'rk')::int;
  amt := case when r = 1 then 50000 when r = 2 then 25000 when r = 3 then 10000 when r <= 10 then 2500 else 500 end;
  update public.tourney_week set claimed = true where week = w and user_id = auth.uid() and not claimed returning true into ok;
  if ok is null then raise exception 'already claimed'; end if;
  update public.profiles set bankroll = bankroll + amt where id = auth.uid() returning bankroll into nb;
  return jsonb_build_object('rank', r, 'amount', amt, 'bankroll', nb);
end $$;
revoke all on function public.tourney_claim() from public, anon;
grant execute on function public.tourney_claim() to authenticated;
