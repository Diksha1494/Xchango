create extension if not exists "pgcrypto";

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  user1 uuid not null references auth.users(id) on delete cascade,
  user2 uuid not null references auth.users(id) on delete cascade,
  user_pair_key text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user1 <> user2)
);

alter table public.messages
  add column if not exists chat_id uuid references public.chats(id) on delete cascade,
  add column if not exists receiver_id uuid references auth.users(id) on delete cascade,
  add column if not exists is_read boolean not null default false;

alter table public.skill_posts
  add column if not exists accepted_by uuid references auth.users(id) on delete set null,
  add column if not exists accepted_at timestamptz,
  add column if not exists title text;

update public.skill_posts
set title = coalesce(title, skill_title)
where title is null;

alter table public.emergency_posts
  add column if not exists helper_id uuid references auth.users(id) on delete set null,
  add column if not exists accepted_at timestamptz,
  add column if not exists resolved_at timestamptz;

alter table public.notifications
  add column if not exists link text,
  add column if not exists metadata jsonb not null default '{}'::jsonb;

alter table public.reels
  add column if not exists style text,
  add column if not exists captions jsonb not null default '[]'::jsonb,
  add column if not exists scenes jsonb not null default '[]'::jsonb,
  add column if not exists likes_count integer not null default 0,
  add column if not exists comments_count integer not null default 0,
  add column if not exists shares_count integer not null default 0;

create index if not exists chats_user1_idx on public.chats(user1);
create index if not exists chats_user2_idx on public.chats(user2);
create index if not exists chats_user_pair_key_idx on public.chats(user_pair_key);
create index if not exists messages_chat_id_created_at_idx on public.messages(chat_id, created_at desc);
create index if not exists skill_posts_user_status_idx on public.skill_posts(user_id, status);
create index if not exists emergency_posts_user_status_idx on public.emergency_posts(user_id, status);
create index if not exists notifications_user_read_created_idx on public.notifications(user_id, is_read, created_at desc);

alter table public.chats enable row level security;

drop policy if exists "Users can read own chats" on public.chats;
create policy "Users can read own chats"
on public.chats for select
to authenticated
using (auth.uid() = user1 or auth.uid() = user2);

drop policy if exists "Users can create own chats" on public.chats;
create policy "Users can create own chats"
on public.chats for insert
to authenticated
with check (auth.uid() = user1 or auth.uid() = user2);

drop policy if exists "Users can update own chats" on public.chats;
create policy "Users can update own chats"
on public.chats for update
to authenticated
using (auth.uid() = user1 or auth.uid() = user2)
with check (auth.uid() = user1 or auth.uid() = user2);

drop policy if exists "Users can read own messages" on public.messages;
create policy "Users can read own messages"
on public.messages for select
to authenticated
using (auth.uid() = sender_id or auth.uid() = receiver_id);

drop policy if exists "Users can send own messages" on public.messages;
create policy "Users can send own messages"
on public.messages for insert
to authenticated
with check (auth.uid() = sender_id);

drop policy if exists "Users can update own message reads" on public.messages;
create policy "Users can update own message reads"
on public.messages for update
to authenticated
using (auth.uid() = sender_id or auth.uid() = receiver_id)
with check (auth.uid() = sender_id or auth.uid() = receiver_id);
