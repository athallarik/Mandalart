-- Mandalart: tables and constraints (spec §6)

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  timezone text not null default 'Asia/Jakarta',
  created_at timestamptz not null default now()
);

create table public.mandalarts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  goal text not null check (length(trim(goal)) > 0),
  period_start date not null,
  period_end date not null,
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  check (period_end >= period_start)
);
create unique index mandalarts_one_active on public.mandalarts (user_id) where status = 'active';

create table public.aspects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  mandalart_id uuid not null references public.mandalarts (id) on delete cascade,
  position int not null check (position between 0 and 7),
  title text not null check (length(trim(title)) > 0),
  unique (mandalart_id, position)
);

create table public.actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  aspect_id uuid not null references public.aspects (id) on delete cascade,
  position int not null check (position between 0 and 7),
  title text not null check (length(trim(title)) > 0),
  type text not null check (type in ('numeric', 'boolean', 'milestone')),
  unit text,
  current_target numeric check (current_target is null or current_target > 0),
  completed_at timestamptz,
  removed_at timestamptz,
  created_at timestamptz not null default now(),
  check (type <> 'numeric' or current_target is not null)
);
create unique index actions_slot on public.actions (aspect_id, position) where removed_at is null;

create table public.target_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  action_id uuid not null references public.actions (id) on delete cascade,
  target numeric not null check (target > 0),
  effective_from date not null,
  reason text not null check (reason in ('initial', 'manual', 'suggest_up', 'suggest_down')),
  created_at timestamptz not null default now(),
  unique (action_id, effective_from)
);

create table public.logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  action_id uuid not null references public.actions (id) on delete cascade,
  log_date date not null,
  value numeric check (value is null or value >= 0),
  done boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (action_id, log_date)
);

create table public.suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  action_id uuid not null references public.actions (id) on delete cascade,
  kind text not null check (kind in ('up', 'down')),
  from_target numeric not null,
  to_target numeric not null,
  created_at timestamptz not null default now(),
  resolved text check (resolved in ('accepted', 'dismissed')),
  resolved_at timestamptz
);
create unique index suggestions_one_pending on public.suggestions (action_id) where resolved is null;

create index on public.aspects (mandalart_id);
create index on public.actions (aspect_id);
create index on public.logs (user_id, log_date);
create index on public.target_history (action_id);

-- keep logs.updated_at fresh
create function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
create trigger logs_touch before update on public.logs
  for each row execute function public.touch_updated_at();

-- profile on signup
create function public.handle_new_user() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
