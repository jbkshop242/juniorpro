-- JuniorPro : base de synchronisation chiffrée
-- Le serveur ne stocke que des données chiffrées sur l'appareil (illisibles sans la phrase secrète).

create table if not exists public.jp_profile (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  salt text not null,
  check_ct text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.jp_records (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null,
  payload text not null,
  deleted boolean not null default false,
  client_updated bigint not null,
  updated_at timestamptz not null default now()
);
create index if not exists jp_records_user_updated on public.jp_records (user_id, updated_at);

-- Date serveur à chaque écriture ; la version la plus récente gagne
create or replace function public.jp_records_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if new.client_updated < old.client_updated then
      old.updated_at := now();
      return old;
    end if;
    new.user_id := old.user_id;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists jp_records_touch on public.jp_records;
create trigger jp_records_touch before insert or update on public.jp_records
  for each row execute function public.jp_records_touch();

-- Chaque compte ne voit et ne modifie que ses propres lignes
alter table public.jp_profile enable row level security;
alter table public.jp_records enable row level security;

drop policy if exists jp_profile_select on public.jp_profile;
drop policy if exists jp_profile_insert on public.jp_profile;
create policy jp_profile_select on public.jp_profile for select to authenticated using (user_id = (select auth.uid()));
create policy jp_profile_insert on public.jp_profile for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists jp_records_select on public.jp_records;
drop policy if exists jp_records_insert on public.jp_records;
drop policy if exists jp_records_update on public.jp_records;
create policy jp_records_select on public.jp_records for select to authenticated using (user_id = (select auth.uid()));
create policy jp_records_insert on public.jp_records for insert to authenticated with check (user_id = (select auth.uid()));
create policy jp_records_update on public.jp_records for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.jp_profile, public.jp_records from anon;
grant select, insert on public.jp_profile to authenticated;
grant select, insert, update on public.jp_records to authenticated;
