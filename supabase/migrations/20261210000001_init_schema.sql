-- AI Use-Case Tracker: initial schema
-- Tables, functions, triggers, privileges, RLS policies and seed departments.
-- Meant to be run once on an empty database (Supabase SQL editor or CLI).
--
-- Security notes:
-- * Column-level rules are enforced by triggers. They are skipped only when
--   auth.uid() is null, which is the case in the SQL editor (not via the API).
-- * Nothing here needs the service_role key. The frontend uses the anon key only.

-- =====================================================================
-- 1. Tables
-- =====================================================================

create table public.departments (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text,
  department_id uuid references public.departments (id),
  role          text not null default 'employee'
                check (role in ('employee', 'manager')),
  created_at    timestamptz not null default now()
);

create table public.use_cases (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references public.profiles (id) on delete cascade,
  title                text not null,
  problem              text not null,
  ai_tool              text not null
                       check (ai_tool in ('ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other')),
  department_id        uuid references public.departments (id),
  hours_saved_per_week numeric not null default 0
                       check (hours_saved_per_week >= 0),
  status               text not null default 'Idea'
                       check (status in ('Idea', 'Testing', 'In use', 'Rejected')),
  manager_comment      text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index use_cases_user_id_idx       on public.use_cases (user_id);
create index use_cases_status_idx        on public.use_cases (status);
create index use_cases_department_id_idx on public.use_cases (department_id);

-- RLS on for every table, before any policy exists.
alter table public.departments enable row level security;
alter table public.profiles    enable row level security;
alter table public.use_cases   enable row level security;

-- =====================================================================
-- 2. Functions
-- =====================================================================

-- True if the current API user is a manager. Security definer so it can read
-- profiles without triggering the profiles policies (no recursion).
create function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.role = 'manager' from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

-- Keeps updated_at current on every change.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Creates the profile on sign-up. The role is always 'employee'; it is never
-- read from the sign-up metadata. full_name and department_id come from the
-- sign-up form (options.data). A bad department id becomes null instead of
-- breaking the registration.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_department_id uuid;
begin
  begin
    v_department_id := nullif(new.raw_user_meta_data ->> 'department_id', '')::uuid;
  exception when others then
    v_department_id := null;
  end;

  if v_department_id is not null
     and not exists (select 1 from public.departments d where d.id = v_department_id) then
    v_department_id := null;
  end if;

  insert into public.profiles (id, full_name, department_id, role)
  values (
    new.id,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    v_department_id,
    'employee'
  );

  return new;
end;
$$;

-- Nobody changes a role through the API (SQL editor is allowed).
create function public.guard_profile_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null then
    if new.role is distinct from old.role then
      raise exception 'You cannot change your role.' using errcode = '42501';
    end if;
    if new.id is distinct from old.id then
      raise exception 'You cannot change the profile id.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

-- A new use case by a non-manager must start as Idea with no manager comment.
create function public.guard_use_case_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.is_manager() then
    if new.status is distinct from 'Idea' then
      raise exception 'A new use case must start with status Idea.' using errcode = '42501';
    end if;
    if new.manager_comment is not null then
      raise exception 'You cannot set a manager comment.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

-- Column rules for updates coming through the API.
create function public.guard_use_case_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null then
    return new;  -- SQL editor: no restrictions
  end if;

  if new.id is distinct from old.id
     or new.user_id is distinct from old.user_id
     or new.created_at is distinct from old.created_at then
    raise exception 'id, user_id and created_at cannot be changed.' using errcode = '42501';
  end if;

  if not public.is_manager() then
    if new.status is distinct from old.status
       or new.manager_comment is distinct from old.manager_comment then
      raise exception 'Only a manager can change status or manager comment.' using errcode = '42501';
    end if;
  elsif old.user_id <> auth.uid() then
    -- A manager editing someone else's use case may only touch status and comment.
    if new.title is distinct from old.title
       or new.problem is distinct from old.problem
       or new.ai_tool is distinct from old.ai_tool
       or new.department_id is distinct from old.department_id
       or new.hours_saved_per_week is distinct from old.hours_saved_per_week then
      raise exception 'A manager can only change status and manager comment on other people''s use cases.'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

-- Function privileges: trigger functions are never called directly by API roles.
revoke execute on function public.is_manager()           from public, anon;
revoke execute on function public.set_updated_at()       from public, anon, authenticated;
revoke execute on function public.handle_new_user()      from public, anon, authenticated;
revoke execute on function public.guard_profile_update() from public, anon, authenticated;
revoke execute on function public.guard_use_case_insert() from public, anon, authenticated;
revoke execute on function public.guard_use_case_update() from public, anon, authenticated;
grant  execute on function public.is_manager()           to authenticated;

-- =====================================================================
-- 3. Triggers
-- =====================================================================

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create trigger profiles_guard_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

create trigger use_cases_guard_insert
  before insert on public.use_cases
  for each row execute function public.guard_use_case_insert();

create trigger use_cases_guard_update
  before update on public.use_cases
  for each row execute function public.guard_use_case_update();

create trigger use_cases_set_updated_at
  before update on public.use_cases
  for each row execute function public.set_updated_at();

-- =====================================================================
-- 4. Table privileges (explicit, minimal)
-- =====================================================================

revoke all on public.departments, public.profiles, public.use_cases from anon, authenticated;

-- departments: read-only, also before login (sign-up form)
grant select on public.departments to anon, authenticated;

-- profiles: profile rows are created by the trigger only; no insert/delete.
grant select on public.profiles to authenticated;
grant update (full_name, department_id) on public.profiles to authenticated;

-- use_cases: signed-in users only; row and column rules are enforced below.
grant select, insert, update, delete on public.use_cases to authenticated;

-- =====================================================================
-- 5. RLS policies
-- =====================================================================

-- departments
create policy "departments are readable by everyone"
  on public.departments for select
  to anon, authenticated
  using (true);

-- profiles
create policy "profiles: read own, managers read all"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_manager()));

create policy "profiles: update own"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- use_cases
create policy "use_cases: read own, managers read all"
  on public.use_cases for select
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_manager()));

create policy "use_cases: insert own"
  on public.use_cases for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "use_cases: update own, managers update all"
  on public.use_cases for update
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_manager()))
  with check (user_id = (select auth.uid()) or (select public.is_manager()));

create policy "use_cases: delete own"
  on public.use_cases for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- =====================================================================
-- 6. Seed: departments
-- =====================================================================

insert into public.departments (name) values
  ('Sales'),
  ('Marketing'),
  ('Finance'),
  ('HR'),
  ('IT')
on conflict (name) do nothing;
