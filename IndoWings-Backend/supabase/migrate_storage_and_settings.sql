-- ==============================================================================
-- IndoFleet Persistent Media Bucket & App Settings Migration
-- Safe to re-run (idempotent). Run in Supabase SQL Editor.
-- ==============================================================================

create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;

insert into storage.buckets (id, name, public)
values ('indofleet-media', 'indofleet-media', false)
on conflict (id) do nothing;
