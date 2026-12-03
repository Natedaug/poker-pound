-- Poker Pound update 6: your clone bot, Hand of the Day reward, and campaign page 4.
-- Run this ONCE in the SQL Editor of your poker project (after update 5).

alter table public.profiles add column if not exists last_clone timestamptz;

-- Clone: first call activates it; later calls pay out (up to 8 hours of earnings, 1 hour minimum).
create or replace function public.claim_clone() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  p public.profiles%rowtype; hrs numeric; rate int; wr numeric; reward bigint := 0;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into p from public.profiles where id = auth.uid() for update;
  if p.last_clone is null then
    update public.profiles set last_clone = now() where id = auth.uid();
    return jsonb_build_object('reward', 0, 'bankroll', p.bankroll);
  end if;
  hrs := least(8, extract(epoch from (now() - p.last_clone)) / 3600);
  if hrs < 1 then
    return jsonb_build_object('reward', 0, 'bankroll', p.bankroll);
  end if;
  wr := case when p.hands_played >= 20 then p.hands_won::numeric / p.hands_played else 0.25 end;
  rate := 100 + round(least(wr, 0.6) * 600);
  reward := floor(hrs * rate);
  update public.profiles set bankroll = bankroll + reward, last_clone = now()
   where id = auth.uid() returning bankroll into p.bankroll;
  return jsonb_build_object('reward', reward, 'bankroll', p.bankroll);
end $$;
revoke all on function public.claim_clone() from public, anon;
grant execute on function public.claim_clone() to authenticated;

-- Progress saving: campaign now has 28 stages, more achievements, and Hand of the Day pays £150.
create or replace function public.save_progress(p jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  old jsonb; oa int; na int; oc int; nc int; od text; nd text; odone int; ndone int; reward bigint; b bigint; hot int := 0;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(p) <> 'object' or length(p::text) > 12000 then raise exception 'bad progress'; end if;
  select progress into old from public.profiles where id = auth.uid();
  oa := case when jsonb_typeof(old->'ach') = 'array' then jsonb_array_length(old->'ach') else 0 end;
  na := case when jsonb_typeof(p->'ach') = 'array' then least(jsonb_array_length(p->'ach'), 60) else 0 end;
  oc := case when old->>'camp' ~ '^[0-9]+$' then (old->>'camp')::int else 0 end;
  nc := case when p->>'camp' ~ '^[0-9]+$' then least((p->>'camp')::int, 28) else 0 end;
  od := old->'dc'->>'d'; nd := p->'dc'->>'d';
  odone := case when od = nd and jsonb_typeof(old->'dc'->'done') = 'array' then jsonb_array_length(old->'dc'->'done') else 0 end;
  ndone := case when nd = to_char(current_date, 'YYYY-MM-DD') and jsonb_typeof(p->'dc'->'done') = 'array'
                then least(jsonb_array_length(p->'dc'->'done'), 3) else 0 end;
  if p->'hotd'->>'d' = to_char(current_date, 'YYYY-MM-DD')
     and coalesce(p->'hotd'->>'ok','false') = 'true'
     and coalesce(old->'hotd'->>'d','') <> p->'hotd'->>'d' then hot := 150; end if;
  reward := greatest(na - oa, 0) * 500 + greatest(nc - oc, 0) * 2000 + greatest(ndone - odone, 0) * 300 + hot;
  update public.profiles set progress = p, bankroll = bankroll + reward
   where id = auth.uid() returning bankroll into b;
  return b;
end $$;
revoke all on function public.save_progress(jsonb) from public, anon;
grant execute on function public.save_progress(jsonb) to authenticated;
