-- Row Level Security: every row belongs to auth.uid(), and children may only
-- attach to parents the same user owns (FKs alone do not check ownership).

alter table public.profiles enable row level security;
alter table public.mandalarts enable row level security;
alter table public.aspects enable row level security;
alter table public.actions enable row level security;
alter table public.target_history enable row level security;
alter table public.logs enable row level security;
alter table public.suggestions enable row level security;

create policy profiles_own on public.profiles for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy mandalarts_own on public.mandalarts for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy aspects_own on public.aspects for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (
    select 1 from public.mandalarts m where m.id = mandalart_id and m.user_id = auth.uid()));

create policy actions_own on public.actions for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (
    select 1 from public.aspects a where a.id = aspect_id and a.user_id = auth.uid()));

create policy target_history_own on public.target_history for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (
    select 1 from public.actions a where a.id = action_id and a.user_id = auth.uid()));

create policy logs_own on public.logs for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (
    select 1 from public.actions a where a.id = action_id and a.user_id = auth.uid()));

create policy suggestions_own on public.suggestions for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (
    select 1 from public.actions a where a.id = action_id and a.user_id = auth.uid()));

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
