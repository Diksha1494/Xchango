# Supabase Upgrade (XCHANGO)

## 1) Required environment variables

Add these to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

## 2) Run migration

Execute this SQL in Supabase SQL Editor:

- `supabase/migrations/20260227_xconnect_upgrade.sql`
- `supabase/migrations/20260310_course_marketplace.sql`

This creates:

- `emergencies`
- `emergency_applications`
- `chat_rooms`
- `messages`
- `profiles`
- `courses`
- `course_purchases`
- `token_transactions`
- `platform_settings`
- `escrow_wallet`
- `refund_requests`

And enables RLS policies for participant/requester/helper access.

## 3) Enable Google OAuth

In Supabase dashboard:

1. Go to `Authentication` -> `Providers` -> `Google`.
2. Enable provider.
3. Add your Google OAuth client ID and secret.
4. Set redirect URL to your app callback domain (for local: `http://localhost:3000`).

## 3.1) Enable Realtime for commerce tables

In `Database` -> `Replication`, enable Realtime for:

- `course_purchases`
- `escrow_wallet`
- `refund_requests`
- `token_transactions`

## 4) Forgot password

Built-in pages added:

- `/forgot-password`
- `/reset-password`

Supabase sends recovery email and redirects to `/reset-password`.

## 5) New API routes

All routes require `Authorization: Bearer <supabase_access_token>`.

- `GET /api/xconnect/emergencies`
- `POST /api/xconnect/emergencies`
- `GET /api/xconnect/emergencies/:id/applications`
- `POST /api/xconnect/emergencies/:id/apply`
- `POST /api/xconnect/emergencies/:id/select-helper`
- `POST /api/xconnect/emergencies/:id/complete`
- `GET /api/xconnect/rooms`
- `GET /api/xconnect/rooms/:roomId`
- `GET /api/xconnect/rooms/:roomId/messages`
- `POST /api/xconnect/rooms/:roomId/messages`

## 6) Realtime chat page

Participant-only chat page:

- `/xconnect/chat/:roomId`

Features:

- loads old messages on room open
- subscribes to realtime `messages` inserts
- enforces room participant access via API + RLS

## 7) Course marketplace

New dashboard page:

- `/dashboard/courses`

This page talks directly to Supabase and uses:

- `purchase_course(target_course uuid)`
- `request_refund(target_escrow uuid, reason text)`

It requires an active Supabase auth session. Legacy cookie/JWT login can still power the older app sections, but the marketplace and the upgraded wallet read from the new Supabase commerce tables.
