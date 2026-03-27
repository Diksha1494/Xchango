require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

async function runMigration() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const alterCommands = [
    "alter table public.profiles add column if not exists name text",
    "alter table public.profiles add column if not exists college text",
    "alter table public.profiles add column if not exists bio text",
    "alter table public.profiles add column if not exists profile_picture text",
    "alter table public.profiles add column if not exists cv_link text",
    "alter table public.profiles add column if not exists profession text",
    "alter table public.profiles add column if not exists working_at text",
    "alter table public.profiles add column if not exists experience text",
    "alter table public.profiles add column if not exists skills_offered text[] not null default '{}'::text[]",
    "alter table public.profiles add column if not exists skills_wanted text[] not null default '{}'::text[]",
    "alter table public.profiles add column if not exists xpoints integer not null default 0",
    "alter table public.profiles add column if not exists xp integer not null default 0",
    "alter table public.profiles add column if not exists level integer not null default 1",
    "alter table public.profiles add column if not exists rating numeric(4,2) not null default 0",
    "alter table public.profiles add column if not exists verified_college boolean not null default false",
    "alter table public.profiles add column if not exists location text",
    "alter table public.profiles add column if not exists role text not null default 'student'",
    "alter table public.profiles add column if not exists plan text not null default 'free'",
    "alter table public.profiles add column if not exists premium_badge boolean not null default false",
    "alter table public.profiles add column if not exists referral_code text",
    "alter table public.profiles add column if not exists referred_by uuid references public.profiles(id) on delete set null",
    "alter table public.profiles add column if not exists referrals_count integer not null default 0",
    "alter table public.profiles add column if not exists response_rate numeric(5,2) not null default 0",
    "alter table public.profiles add column if not exists public_profile_slug text"
  ];

  for (const sql of alterCommands) {
    try {
      // Note: This won't work with standard Supabase client
      // We need to use a PostgreSQL client or run this in Supabase dashboard
      console.log('Would run:', sql);
    } catch (err) {
      console.error('Error running:', sql, err);
    }
  }

  console.log('Migration script created. Please run these ALTER commands in Supabase SQL Editor.');
}

runMigration();