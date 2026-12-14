-- RPCs. All run as the caller (RLS applies) except delete_account.

create function public.create_action(
  p_aspect_id uuid, p_position int, p_title text, p_type text,
  p_unit text, p_target numeric, p_effective_from date
) returns public.actions language plpgsql security invoker as $$
declare r public.actions;
begin
  if p_type = 'numeric' and (p_target is null or p_target <= 0) then
    raise exception 'Isi target awal untuk aksi angka';
  end if;
  insert into public.actions (aspect_id, position, title, type, unit, current_target)
    values (p_aspect_id, p_position, p_title, p_type,
            case when p_type = 'numeric' then p_unit end,
            case when p_type = 'numeric' then p_target end)
    returning * into r;
  if p_type = 'numeric' then
    insert into public.target_history (action_id, target, effective_from, reason)
      values (r.id, p_target, p_effective_from, 'initial');
  end if;
  return r;
end $$;

create function public.set_target(
  p_action_id uuid, p_target numeric, p_reason text, p_effective_from date
) returns void language plpgsql security invoker as $$
begin
  update public.actions set current_target = p_target
    where id = p_action_id and type = 'numeric' and removed_at is null;
  if not found then raise exception 'Aksi tidak ditemukan'; end if;
  insert into public.target_history (action_id, target, effective_from, reason)
    values (p_action_id, p_target, p_effective_from, p_reason)
    on conflict (action_id, effective_from)
    do update set target = excluded.target, reason = excluded.reason, created_at = now();
  if p_reason in ('suggest_up', 'suggest_down') then
    update public.suggestions set resolved = 'accepted', resolved_at = now()
      where action_id = p_action_id and resolved is null;
  else
    -- a manual change makes any pending suggestion stale
    update public.suggestions set resolved = 'dismissed', resolved_at = now()
      where action_id = p_action_id and resolved is null;
  end if;
end $$;

create function public.archive_mandalart(p_id uuid) returns void
  language plpgsql security invoker as $$
begin
  update public.mandalarts set status = 'archived', archived_at = now()
    where id = p_id and status = 'active';
  if not found then raise exception 'Mandalart aktif tidak ditemukan'; end if;
end $$;

create function public.delete_account() returns void
  language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Belum masuk'; end if;
  delete from auth.users where id = uid; -- cascades to every table
end $$;

revoke execute on function public.delete_account() from public, anon;
grant execute on function public.create_action(uuid, int, text, text, text, numeric, date),
  public.set_target(uuid, numeric, text, date),
  public.archive_mandalart(uuid),
  public.delete_account() to authenticated;
