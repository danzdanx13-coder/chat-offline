-- JALANKAN SEKALI di Supabase > SQL Editor
-- Sebelum itu: Authentication > Providers > Email > matikan "Confirm email"

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  phone text unique not null,
  name text not null default 'User',
  avatar_url text,
  verified boolean not null default false,
  created_at timestamptz default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references profiles(id) on delete cascade,
  receiver_id uuid not null references profiles(id) on delete cascade,
  kind text not null default 'text',      -- 'text' | 'voice'
  content text,
  media_url text,
  created_at timestamptz default now()
);

-- Badge centang biru otomatis untuk nomor admin
create or replace function set_profile_defaults() returns trigger as $$
begin
  new.verified := (new.phone = '62882006038555');
  return new;
end $$ language plpgsql security definer;

drop trigger if exists trg_profile_defaults on profiles;
create trigger trg_profile_defaults before insert on profiles
for each row execute function set_profile_defaults();

-- User biasa tidak bisa mengubah kolom verified
create or replace function protect_verified() returns trigger as $$
begin
  new.verified := old.verified;
  new.phone := old.phone;
  return new;
end $$ language plpgsql;

drop trigger if exists trg_protect_verified on profiles;
create trigger trg_protect_verified before update on profiles
for each row execute function protect_verified();

alter table profiles enable row level security;
alter table messages enable row level security;

create policy "profiles read" on profiles for select to authenticated using (true);
create policy "profiles insert own" on profiles for insert to authenticated with check (auth.uid() = id);
create policy "profiles update own" on profiles for update to authenticated using (auth.uid() = id);

create policy "msg read own" on messages for select to authenticated
  using (auth.uid() = sender_id or auth.uid() = receiver_id);
create policy "msg insert own" on messages for insert to authenticated
  with check (auth.uid() = sender_id);
create policy "msg delete own" on messages for delete to authenticated
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

-- Realtime untuk chat
alter publication supabase_realtime add table messages;

-- Storage untuk voice note & foto profil
insert into storage.buckets (id, name, public) values ('media', 'media', true)
on conflict (id) do nothing;

create policy "media upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'media');
create policy "media read" on storage.objects for select to public
  using (bucket_id = 'media');
