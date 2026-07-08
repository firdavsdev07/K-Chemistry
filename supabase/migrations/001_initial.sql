-- K-Chemistry Database Schema

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Idols table
create table if not exists idols (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  group_name text,
  mbti text,
  zodiac text,
  color text not null default '#a855f7',
  color_rgb text not null default '168,85,247',
  youtube_mv_id text,
  image_url text,
  keywords text[],
  is_featured boolean default false,
  created_at timestamptz default now()
);

-- Profiles (synced with Supabase auth)
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  name text,
  mbti text,
  zodiac text,
  birth_date date,
  is_premium boolean default false,
  premium_until timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Tests
create table if not exists tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  idol_id uuid references idols(id) on delete cascade not null,
  user_name text,
  user_mbti text,
  user_birth_date date,
  score integer check (score >= 0 and score <= 100),
  result_data jsonb,
  card_url text,
  is_public boolean default true,
  created_at timestamptz default now()
);

-- Payments
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  lemon_squeezy_id text unique,
  order_id text,
  status text not null,
  amount numeric,
  currency text default 'USD',
  created_at timestamptz default now()
);

-- Row Level Security
alter table idols enable row level security;
alter table profiles enable row level security;
alter table tests enable row level security;
alter table payments enable row level security;

-- Idols: public read
create policy "Anyone can read idols" on idols for select using (true);

-- Profiles: users own their data
create policy "Users can read own profile" on profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on profiles
  for insert with check (auth.uid() = id);

-- Tests: public read for shared results, own write
create policy "Anyone can read public tests" on tests
  for select using (is_public = true);

create policy "Users can read own tests" on tests
  for select using (auth.uid() = user_id);

create policy "Anyone can insert tests" on tests
  for insert with check (true);

create policy "Users can update own tests" on tests
  for update using (auth.uid() = user_id);

-- Payments: users own their data
create policy "Users can read own payments" on payments
  for select using (auth.uid() = user_id);

-- Function: auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Function: update profiles.updated_at
create or replace function handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on profiles
  for each row execute function handle_updated_at();

-- Seed popular idols
insert into idols (name, group_name, mbti, zodiac, color, color_rgb, youtube_mv_id, keywords, is_featured) values
  ('BTS V (Taehyung)', 'BTS', 'INFP', 'Capricorn', '#7c3aed', '124,58,237', 'MBdvQ7bVXP8', ARRAY['artistic', 'deep', 'aesthetic', 'unique', 'warm'], true),
  ('BTS Jungkook', 'BTS', 'ISFP', 'Virgo', '#2563eb', '37,99,235', 'gdZLi9oWNZg', ARRAY['golden', 'passionate', 'humble', 'versatile', 'loyal'], true),
  ('BTS Jimin', 'BTS', 'ENFJ', 'Libra', '#db2777', '219,39,119', 'ziemG0sMXIY', ARRAY['graceful', 'empathetic', 'kind', 'perfectionist', 'charming'], true),
  ('Stray Kids Bang Chan', 'Stray Kids', 'ENFJ', 'Capricorn', '#059669', '5,150,105', 'gOMhN-hfMtY', ARRAY['protective', 'hardworking', 'caring', 'leader', 'passionate'], true),
  ('BLACKPINK Jennie', 'BLACKPINK', 'ISFP', 'Capricorn', '#f59e0b', '245,158,11', '2S24dgsx7Bs', ARRAY['charismatic', 'luxurious', 'confident', 'fashion', 'queen'], true),
  ('BLACKPINK Lisa', 'BLACKPINK', 'ESTP', 'Pisces', '#10b981', '16,185,129', 'myO_PZFIBP4', ARRAY['energetic', 'charismatic', 'dancer', 'unique', 'fun'], true),
  ('aespa Karina', 'aespa', 'INTJ', 'Capricorn', '#8b5cf6', '139,92,246', 'WPdWvnAAurg', ARRAY['elegant', 'perfectionist', 'strong', 'aesthetic', 'cool'], true),
  ('NewJeans Minji', 'NewJeans', 'ISFJ', 'Leo', '#f43f5e', '244,63,94', 'ArmDp-zijuc', ARRAY['natural', 'gentle', 'pure', 'sweet', 'leader'], true),
  ('IVE Wonyoung', 'IVE', 'ENFJ', 'August', '#ec4899', '236,72,153', 'vXWBynJHbcc', ARRAY['princess', 'charming', 'tall', 'elegant', 'bright'], true),
  ('EXO Kai', 'EXO', 'INFP', 'January', '#f97316', '249,115,22', 'y5qa0gw7Mko', ARRAY['artistic', 'dancer', 'deep', 'mysterious', 'sensual'], true),
  ('GOT7 BamBam', 'GOT7', 'ESTP', 'May', '#06b6d4', '6,182,212', 'hEWYA8D0Cl4', ARRAY['fashionable', 'fun', 'confident', 'swag', 'energetic'], true),
  ('TWICE Nayeon', 'TWICE', 'ENFJ', 'September', '#f472b6', '244,114,182', 'R4Wf2nEXgP8', ARRAY['bubbly', 'energetic', 'cheerful', 'rabbit', 'charming'], true);
