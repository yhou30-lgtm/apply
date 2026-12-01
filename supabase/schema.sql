-- Run once in the Supabase SQL editor.
-- One JSON document per user, locked down so a user can only read and write their own row.

create table if not exists public.apply_workspaces (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.apply_workspaces enable row level security;

create policy "own row select" on public.apply_workspaces
  for select using (auth.uid() = user_id);
create policy "own row insert" on public.apply_workspaces
  for insert with check (auth.uid() = user_id);
create policy "own row update" on public.apply_workspaces
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own row delete" on public.apply_workspaces
  for delete using (auth.uid() = user_id);
