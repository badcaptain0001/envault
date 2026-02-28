create extension if not exists "pgcrypto";

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'variable_type'
      and n.nspname = 'public'
  ) then
    create type public.variable_type as enum ('required', 'optional', 'secret');
  end if;
end
$$;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.variables (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  value_encrypted text not null,
  description text,
  type variable_type not null default 'secret',
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_id_idx on public.projects(user_id);
create index if not exists variables_project_id_idx on public.variables(project_id);
create index if not exists variables_user_id_idx on public.variables(user_id);
create index if not exists variables_tags_gin_idx on public.variables using gin(tags);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists set_variables_updated_at on public.variables;
create trigger set_variables_updated_at
before update on public.variables
for each row execute function public.set_updated_at();

alter table public.projects enable row level security;
alter table public.variables enable row level security;

drop policy if exists "projects_select_own" on public.projects;
create policy "projects_select_own"
  on public.projects
  for select
  using (auth.uid() = user_id);

drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own"
  on public.projects
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "projects_update_own" on public.projects;
create policy "projects_update_own"
  on public.projects
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own"
  on public.projects
  for delete
  using (auth.uid() = user_id);

drop policy if exists "variables_select_own" on public.variables;
create policy "variables_select_own"
  on public.variables
  for select
  using (auth.uid() = user_id);

drop policy if exists "variables_insert_own" on public.variables;
create policy "variables_insert_own"
  on public.variables
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "variables_update_own" on public.variables;
create policy "variables_update_own"
  on public.variables
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "variables_delete_own" on public.variables;
create policy "variables_delete_own"
  on public.variables
  for delete
  using (auth.uid() = user_id);
