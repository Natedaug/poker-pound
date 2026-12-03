-- Poker Pound update 7: the campaign grows to 5 pages x 7 levels (35 stages).
-- Run this ONCE in the SQL Editor of your poker project (after update 6).
-- It lets the database pay the £2,000 stage reward for all 35 stages instead of stopping at 28.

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
  nc := case when p->>'camp' ~ '^[0-9]+$' then least((p->>'camp')::int, 35) else 0 end;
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
