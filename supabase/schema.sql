-- Run this SQL in your Supabase SQL Editor to create the secrets table.

create extension if not exists "pgcrypto";

create table if not exists secrets (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table secrets enable row level security;

-- Allow anyone to insert (create a secret)
create policy "Anyone can insert a secret"
  on secrets
  for insert
  with check (true);

-- Allow anyone to select by id (for the one-time view)
create policy "Anyone can read a secret by id"
  on secrets
  for select
  using (true);

-- Allow anyone to delete by id (after reading)
create policy "Anyone can delete a secret by id"
  on secrets
  for delete
  using (true);
