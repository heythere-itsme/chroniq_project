-- ChroniQ schema for a fresh Supabase project
-- Safe to run in Supabase Dashboard -> SQL Editor -> New query

-- 1. Tables
create table if not exists public.user_info (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  user_name text not null unique,
  user_email text not null unique,
  "user_DOB" text default '',
  "createdAt" timestamptz not null default now(),
  avatar_url text not null default '/chroniq.svg'
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_info(id) on delete cascade,
  task_title text not null,
  task_description text default '',
  task_priority text not null default 'High',
  activity_status text not null default 'Not Started',
  start_date date,
  end_date date,
  is_public boolean not null default false,
  is_completed boolean not null default false,
  is_deleted boolean not null default false,
  completion_per numeric not null default 0,
  assign_to jsonb not null default '[]'::jsonb,
  completed_at timestamptz,
  deleted_at timestamptz,
  "createdAt" timestamptz not null default now()
);

create table if not exists public.sub_tasks (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  sub_task_title text not null,
  task_description text default '',
  end_date date,
  priority text not null default 'High',
  is_completed boolean not null default false
);

create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_info(id) on delete cascade,
  title text not null,
  description text default '',
  date_time timestamptz not null,
  venue text default '',
  priority text not null default 'High',
  is_completed boolean not null default false,
  is_deleted boolean not null default false,
  invite jsonb not null default '[]'::jsonb,
  completed_at timestamptz,
  deleted_at timestamptz
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_info(id) on delete cascade,
  title text not null default '',
  text_data jsonb not null default '{}'::jsonb,
  is_deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.timer (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_info(id) on delete cascade,
  name text not null,
  total text not null,
  used text not null default '00:00:00'
);

create table if not exists public.chat (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.user_info(id) on delete cascade,
  reciever uuid not null references public.user_info(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'friends', 'blocked')),
  created_at timestamptz not null default now()
);

create unique index if not exists chat_unique_pair_idx
  on public.chat (least(created_by, reciever), greatest(created_by, reciever));

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chat(id) on delete cascade,
  sender_id uuid not null references public.user_info(id) on delete cascade,
  content jsonb not null default '{}'::jsonb,
  type text not null default 'text' check (type in ('text', 'image', 'task', 'meeting')),
  created_at timestamptz not null default now(),
  edited_at timestamptz
);

-- 2. Row Level Security
alter table public.user_info enable row level security;
alter table public.tasks enable row level security;
alter table public.sub_tasks enable row level security;
alter table public.meetings enable row level security;
alter table public.notes enable row level security;
alter table public.timer enable row level security;
alter table public.chat enable row level security;
alter table public.messages enable row level security;

drop policy if exists "user_info_select_auth" on public.user_info;
drop policy if exists "user_info_insert_self" on public.user_info;
drop policy if exists "user_info_update_self" on public.user_info;
create policy "user_info_select_auth" on public.user_info for select to authenticated using (true);
create policy "user_info_insert_self" on public.user_info for insert to authenticated with check (auth.uid() = id);
create policy "user_info_update_self" on public.user_info for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "tasks_select_own" on public.tasks;
drop policy if exists "tasks_insert_own" on public.tasks;
drop policy if exists "tasks_update_own" on public.tasks;
drop policy if exists "tasks_delete_own" on public.tasks;
create policy "tasks_select_own" on public.tasks for select to authenticated using (auth.uid() = user_id or is_public = true);
create policy "tasks_insert_own" on public.tasks for insert to authenticated with check (auth.uid() = user_id);
create policy "tasks_update_own" on public.tasks for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tasks_delete_own" on public.tasks for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "sub_tasks_all_own" on public.sub_tasks;
create policy "sub_tasks_all_own" on public.sub_tasks for all to authenticated
  using (exists (select 1 from public.tasks t where t.id = task_id and t.user_id = auth.uid()))
  with check (exists (select 1 from public.tasks t where t.id = task_id and t.user_id = auth.uid()));

drop policy if exists "meetings_all_own" on public.meetings;
create policy "meetings_all_own" on public.meetings for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "notes_all_own" on public.notes;
create policy "notes_all_own" on public.notes for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "timer_all_own" on public.timer;
create policy "timer_all_own" on public.timer for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "chat_select_participant" on public.chat;
drop policy if exists "chat_insert_sender" on public.chat;
drop policy if exists "chat_update_participant" on public.chat;
drop policy if exists "chat_delete_participant" on public.chat;
create policy "chat_select_participant" on public.chat for select to authenticated
  using (auth.uid() in (created_by, reciever));
create policy "chat_insert_sender" on public.chat for insert to authenticated
  with check (auth.uid() = created_by and created_by <> reciever);
create policy "chat_update_participant" on public.chat for update to authenticated
  using (auth.uid() in (created_by, reciever))
  with check (auth.uid() in (created_by, reciever));
create policy "chat_delete_participant" on public.chat for delete to authenticated
  using (auth.uid() in (created_by, reciever));

drop policy if exists "messages_select_participant" on public.messages;
drop policy if exists "messages_insert_sender" on public.messages;
drop policy if exists "messages_update_sender" on public.messages;
drop policy if exists "messages_delete_sender" on public.messages;
create policy "messages_select_participant" on public.messages for select to authenticated
  using (exists (select 1 from public.chat c where c.id = chat_id and auth.uid() in (c.created_by, c.reciever)));
create policy "messages_insert_sender" on public.messages for insert to authenticated
  with check (
    auth.uid() = sender_id
    and exists (select 1 from public.chat c where c.id = chat_id and auth.uid() in (c.created_by, c.reciever))
  );
create policy "messages_update_sender" on public.messages for update to authenticated
  using (auth.uid() = sender_id) with check (auth.uid() = sender_id);
create policy "messages_delete_sender" on public.messages for delete to authenticated
  using (auth.uid() = sender_id);

-- 4. Auto-create user_info profile whenever a user signs up (Email, GitHub, Google, or Dashboard)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  display_name text;
  avatar text;
begin
  base_username := 'u_' || substring(replace(new.id::text, '-', '') from 1 for 8);
  display_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'User'
  );
  avatar := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), ''),
    '/chroniq.svg'
  );

  insert into public.user_info (id, name, user_name, user_email, "user_DOB", "createdAt", avatar_url)
  values (
    new.id,
    display_name,
    base_username,
    coalesce(new.email, base_username || '@chroniq.local'),
    '',
    now(),
    avatar
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill any existing auth.users rows missing a user_info profile
insert into public.user_info (id, name, user_name, user_email, "user_DOB", "createdAt", avatar_url)
select
  u.id,
  coalesce(
    nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(u.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    'User'
  ),
  'u_' || substring(replace(u.id::text, '-', '') from 1 for 8),
  coalesce(u.email, 'u_' || substring(replace(u.id::text, '-', '') from 1 for 8) || '@chroniq.local'),
  '',
  coalesce(u.created_at, now()),
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'avatar_url'), ''), '/chroniq.svg')
from auth.users u
left join public.user_info i on i.id = u.id
where i.id is null
on conflict (id) do nothing;

-- 3. Realtime (idempotent)
do $$
declare
  tbl text;
begin
  foreach tbl in array array['tasks', 'sub_tasks', 'meetings', 'notes', 'timer', 'chat', 'messages']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;
