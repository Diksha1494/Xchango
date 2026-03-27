create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  name text,
  username text unique,
  avatar_url text,
  bio text,
  college text,
  profession text,
  working_at text,
  cv_link text,
  skills_offered text[] default '{}',
  skills_wanted text[] default '{}',
  tokens integer not null default 0,
  trust_score integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.emergency_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  helper_id uuid references public.profiles(id) on delete set null,
  title text not null,
  description text not null,
  category text,
  urgency_level text not null default 'High',
  location text,
  mode text default 'chat',
  deadline timestamptz,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skill_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  accepted_by uuid references public.profiles(id) on delete set null,
  title text not null,
  description text not null,
  category text,
  level text,
  mode text,
  availability text,
  skill_type text not null default 'offer',
  tokens_offered integer not null default 0,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text,
  message text not null,
  link text,
  related_entity_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.token_transactions (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references public.profiles(id) on delete set null,
  receiver_id uuid references public.profiles(id) on delete set null,
  amount integer not null,
  description text not null,
  type text not null default 'transfer',
  created_at timestamptz not null default now()
);

create table if not exists public.reels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  prompt text not null,
  style text not null default 'fun',
  script text not null,
  captions text[] not null default '{}',
  scenes text[] not null default '{}',
  caption text,
  video_url text,
  likes_count integer not null default 0,
  comments_count integer not null default 0,
  shares_count integer not null default 0,
  created_at timestamptz not null default now()
);

create or replace function public.increment_tokens(profile_id uuid, amount_delta integer)
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles
  set tokens = coalesce(tokens, 0) + amount_delta,
      updated_at = now()
  where id = profile_id;
$$;

alter table public.profiles enable row level security;
alter table public.messages enable row level security;
alter table public.emergency_posts enable row level security;
alter table public.skill_posts enable row level security;
alter table public.notifications enable row level security;
alter table public.token_transactions enable row level security;
alter table public.reels enable row level security;

drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all" on public.profiles for select using (true);
drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles for update using (auth.uid() = id);

drop policy if exists "messages_participants" on public.messages;
create policy "messages_participants" on public.messages for select using (auth.uid() = sender_id or auth.uid() = receiver_id);
drop policy if exists "messages_insert_sender" on public.messages;
create policy "messages_insert_sender" on public.messages for insert with check (auth.uid() = sender_id);
drop policy if exists "messages_update_receiver" on public.messages;
create policy "messages_update_receiver" on public.messages for update using (auth.uid() = receiver_id);

drop policy if exists "emergencies_select_all" on public.emergency_posts;
create policy "emergencies_select_all" on public.emergency_posts for select using (true);
drop policy if exists "emergencies_insert_self" on public.emergency_posts;
create policy "emergencies_insert_self" on public.emergency_posts for insert with check (auth.uid() = user_id);
drop policy if exists "emergencies_update_owner_or_helper" on public.emergency_posts;
create policy "emergencies_update_owner_or_helper" on public.emergency_posts for update using (auth.uid() = user_id or auth.uid() = helper_id);

drop policy if exists "skills_select_all" on public.skill_posts;
create policy "skills_select_all" on public.skill_posts for select using (true);
drop policy if exists "skills_insert_self" on public.skill_posts;
create policy "skills_insert_self" on public.skill_posts for insert with check (auth.uid() = user_id);
drop policy if exists "skills_update_owner_or_acceptor" on public.skill_posts;
create policy "skills_update_owner_or_acceptor" on public.skill_posts for update using (auth.uid() = user_id or auth.uid() = accepted_by);

drop policy if exists "notifications_owner" on public.notifications;
create policy "notifications_owner" on public.notifications for select using (auth.uid() = user_id);
drop policy if exists "notifications_insert_authenticated" on public.notifications;
create policy "notifications_insert_authenticated" on public.notifications for insert with check (auth.role() = 'authenticated');
drop policy if exists "notifications_update_owner" on public.notifications;
create policy "notifications_update_owner" on public.notifications for update using (auth.uid() = user_id);

drop policy if exists "transactions_participants" on public.token_transactions;
create policy "transactions_participants" on public.token_transactions for select using (auth.uid() = sender_id or auth.uid() = receiver_id);
drop policy if exists "transactions_insert_authenticated" on public.token_transactions;
create policy "transactions_insert_authenticated" on public.token_transactions for insert with check (auth.role() = 'authenticated');

drop policy if exists "reels_select_all" on public.reels;
create policy "reels_select_all" on public.reels for select using (true);
drop policy if exists "reels_insert_self" on public.reels;
create policy "reels_insert_self" on public.reels for insert with check (auth.uid() = user_id);
drop policy if exists "reels_update_authenticated" on public.reels;
create policy "reels_update_authenticated" on public.reels for update using (auth.role() = 'authenticated');
