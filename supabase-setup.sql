-- Hyperion: cole tudo isto em Supabase → SQL Editor → New query → Run.
create table if not exists public.hyperion_items (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null,
  id text not null,
  data jsonb,
  updated bigint not null default 0,
  deleted boolean not null default false,
  server_ts timestamptz not null default now(),
  primary key (user_id, kind, id)
);
create index if not exists hyperion_items_ts on public.hyperion_items (user_id, server_ts);

create or replace function public.hyperion_touch() returns trigger language plpgsql as $$
begin new.server_ts := now(); return new; end $$;
drop trigger if exists hyperion_touch on public.hyperion_items;
create trigger hyperion_touch before insert or update on public.hyperion_items
for each row execute function public.hyperion_touch();

alter table public.hyperion_items enable row level security;
drop policy if exists "dono le e escreve" on public.hyperion_items;
create policy "dono le e escreve" on public.hyperion_items
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
