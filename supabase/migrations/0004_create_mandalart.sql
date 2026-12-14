-- Create a whole mandalart (aspects + actions + initial targets) in one transaction,
-- so a flaky connection never leaves a half-built grid behind.
create function public.create_mandalart(p jsonb) returns uuid
  language plpgsql security invoker as $$
declare
  m_id uuid;
  asp jsonb;
  act jsonb;
  asp_id uuid;
begin
  insert into public.mandalarts (goal, period_start, period_end)
    values (trim(p->>'goal'), (p->>'period_start')::date, (p->>'period_end')::date)
    returning id into m_id;
  for asp in select * from jsonb_array_elements(coalesce(p->'aspects', '[]'::jsonb)) loop
    insert into public.aspects (mandalart_id, position, title)
      values (m_id, (asp->>'position')::int, trim(asp->>'title'))
      returning id into asp_id;
    for act in select * from jsonb_array_elements(coalesce(asp->'actions', '[]'::jsonb)) loop
      perform public.create_action(
        asp_id, (act->>'position')::int, act->>'title', act->>'type',
        act->>'unit', nullif(act->>'target', '')::numeric, (p->>'today')::date);
    end loop;
  end loop;
  return m_id;
end $$;

grant execute on function public.create_mandalart(jsonb) to authenticated;
