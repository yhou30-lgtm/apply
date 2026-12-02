-- Counsellor and student accounts. Run once in the Supabase SQL editor, after schema.sql.
-- Safe to run twice: every statement is guarded or replaces itself.

-- 1. One profile per account: role, student ID, display name.
create table if not exists public.apply_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('student', 'counsellor')),
  student_code text unique,                 -- like K7M2-9QXP, students only
  display_name text not null default '',
  email text not null default '',
  created_at timestamptz not null default now()
);
alter table public.apply_profiles enable row level security;
drop policy if exists "own profile select" on public.apply_profiles;
create policy "own profile select" on public.apply_profiles for select using (auth.uid() = user_id);
-- No insert, update or delete policy: nobody can change a role or ID from the browser.

-- 2. Connections between a counsellor and a student. Changed only through the functions below.
create table if not exists public.apply_connections (
  id uuid primary key default gen_random_uuid(),
  counsellor_id uuid not null references auth.users (id) on delete cascade,
  student_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved')),
  created_at timestamptz not null default now(),
  unique (counsellor_id, student_id),
  check (counsellor_id <> student_id)
);
alter table public.apply_connections enable row level security;
drop policy if exists "party select" on public.apply_connections;
create policy "party select" on public.apply_connections
  for select using (auth.uid() = counsellor_id or auth.uid() = student_id);

-- 3. Student ID generator (no 0, O, 1, I, L).
create or replace function public.apply_new_code() returns text
language plpgsql set search_path = public as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1..8 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    code := substr(code, 1, 4) || '-' || substr(code, 5, 4);
    exit when not exists (select 1 from public.apply_profiles where student_code = code);
  end loop;
  return code;
end $$;

-- 4. Create the profile when someone signs up. The role comes from the sign-up form.
create or replace function public.apply_handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text := coalesce(new.raw_user_meta_data ->> 'apply_role', 'student');
begin
  if r not in ('student', 'counsellor') then r := 'student'; end if;
  insert into public.apply_profiles (user_id, role, student_code, display_name, email)
  values (new.id, r, case when r = 'student' then public.apply_new_code() end,
          left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80), coalesce(new.email, ''))
  on conflict (user_id) do nothing;
  return new;
end $$;
drop trigger if exists apply_on_signup on auth.users;
create trigger apply_on_signup after insert on auth.users
  for each row execute function public.apply_handle_new_user();

-- Existing accounts become students.
insert into public.apply_profiles (user_id, role, student_code, email)
select u.id, 'student', public.apply_new_code(), coalesce(u.email, '')
from auth.users u
where not exists (select 1 from public.apply_profiles p where p.user_id = u.id);

-- 5. Access check: your own data, or an approved student's data.
create or replace function public.apply_can_access(owner text) returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid()::text = owner
      or exists (select 1 from public.apply_connections c
                 where c.counsellor_id = auth.uid() and c.student_id::text = owner and c.status = 'approved');
$$;

-- Workspace data: a connected counsellor can read and edit (not create or delete) the student's row.
drop policy if exists "connected select" on public.apply_workspaces;
create policy "connected select" on public.apply_workspaces for select using (public.apply_can_access(user_id::text));
drop policy if exists "connected update" on public.apply_workspaces;
create policy "connected update" on public.apply_workspaces
  for update using (public.apply_can_access(user_id::text)) with check (public.apply_can_access(user_id::text));

-- Uploaded files in the student's folder.
drop policy if exists "connected files select" on storage.objects;
create policy "connected files select" on storage.objects
  for select using (bucket_id = 'apply-files' and public.apply_can_access((storage.foldername(name))[1]));
drop policy if exists "connected files insert" on storage.objects;
create policy "connected files insert" on storage.objects
  for insert with check (bucket_id = 'apply-files' and public.apply_can_access((storage.foldername(name))[1]));
drop policy if exists "connected files update" on storage.objects;
create policy "connected files update" on storage.objects
  for update using (bucket_id = 'apply-files' and public.apply_can_access((storage.foldername(name))[1]));
drop policy if exists "connected files delete" on storage.objects;
create policy "connected files delete" on storage.objects
  for delete using (bucket_id = 'apply-files' and public.apply_can_access((storage.foldername(name))[1]));

-- 6. Functions the app calls.

-- A counsellor sends a request using a student ID. Returns sent, exists, not_found or not_counsellor.
create or replace function public.apply_request_connection(p_code text) returns text
language plpgsql security definer set search_path = public as $$
declare me_role text; stu uuid; norm text;
begin
  select role into me_role from public.apply_profiles where user_id = auth.uid();
  if me_role is distinct from 'counsellor' then return 'not_counsellor'; end if;
  norm := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  select user_id into stu from public.apply_profiles
   where role = 'student' and replace(student_code, '-', '') = norm;
  if stu is null then return 'not_found'; end if;
  if exists (select 1 from public.apply_connections where counsellor_id = auth.uid() and student_id = stu) then
    return 'exists';
  end if;
  insert into public.apply_connections (counsellor_id, student_id) values (auth.uid(), stu);
  return 'sent';
end $$;

-- Your connections. Counsellors see their students (name and email only after approval).
-- Students see the counsellors who asked to connect.
create or replace function public.apply_list_connections()
returns table (conn_id uuid, other_id uuid, other_name text, other_email text, other_code text, status text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.id, c.student_id,
         case when c.status = 'approved'
              then coalesce(nullif(w.data -> 'profile' ->> 'name', ''), nullif(sp.display_name, ''), '') else '' end,
         case when c.status = 'approved' then sp.email else '' end,
         sp.student_code, c.status, c.created_at
    from public.apply_connections c
    join public.apply_profiles sp on sp.user_id = c.student_id
    left join public.apply_workspaces w on w.user_id = c.student_id
   where c.counsellor_id = auth.uid()
  union all
  select c.id, c.counsellor_id, cp.display_name, cp.email, null::text, c.status, c.created_at
    from public.apply_connections c
    join public.apply_profiles cp on cp.user_id = c.counsellor_id
   where c.student_id = auth.uid()
  order by 7 desc;
$$;

-- A student approves a request.
create or replace function public.apply_approve_connection(p_id uuid) returns void
language sql security definer set search_path = public as $$
  update public.apply_connections set status = 'approved'
   where id = p_id and student_id = auth.uid() and status = 'pending';
$$;

-- Decline a request, remove a connection, or cancel a request. Either side can do it.
create or replace function public.apply_remove_connection(p_id uuid) returns void
language sql security definer set search_path = public as $$
  delete from public.apply_connections
   where id = p_id and (student_id = auth.uid() or counsellor_id = auth.uid());
$$;

revoke all on function public.apply_new_code() from public, anon, authenticated;
revoke all on function public.apply_handle_new_user() from public, anon, authenticated;
revoke all on function public.apply_can_access(text) from public, anon;
revoke all on function public.apply_request_connection(text) from public, anon;
revoke all on function public.apply_list_connections() from public, anon;
revoke all on function public.apply_approve_connection(uuid) from public, anon;
revoke all on function public.apply_remove_connection(uuid) from public, anon;
grant execute on function public.apply_can_access(text) to authenticated;
grant execute on function public.apply_request_connection(text) to authenticated;
grant execute on function public.apply_list_connections() to authenticated;
grant execute on function public.apply_approve_connection(uuid) to authenticated;
grant execute on function public.apply_remove_connection(uuid) to authenticated;

-- 7. Table permissions for signed-in users. Without these, Supabase refuses every query with
-- "permission denied" even when the row-level rules allow it. This also covers apply_workspaces from schema.sql.
grant select, insert, update, delete on public.apply_workspaces to authenticated;
grant select on public.apply_profiles to authenticated;
grant select on public.apply_connections to authenticated;
