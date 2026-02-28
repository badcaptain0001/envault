# EnvVault

Secure, local-first environment variable manager built with Next.js 16, shadcn/ui, and Supabase.

## Stack

- Next.js 16 (App Router, TypeScript)
- React 19
- Tailwind CSS v4 + shadcn/ui
- Supabase Auth + Postgres + RLS
- Client-side encryption: Argon2id (`hash-wasm`) + AES-256-GCM (Web Crypto API)
- Zustand state management
- Vitest for unit tests

## Setup

1. Copy env template and fill values:

```bash
cp .env.example .env.local
```

Required variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only)

2. Install dependencies:

```bash
pnpm install
```

3. Run development server:

```bash
pnpm dev
```

## Database

Supabase migration is included at:

- `supabase/migrations/20260227143000_init.sql`

Apply it through Supabase CLI or SQL editor.

## Commands

```bash
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run security:versions
pnpm run build
```

## Security guarantees in this implementation

- Secret values are encrypted in the browser before API submission.
- API routes reject plaintext `value` payloads.
- Only ciphertext is stored (`value_encrypted`).
- Vault key is in-memory only and wiped on lock/tab close.
- Auto-lock timer defaults to 15 minutes.
- RLS policies isolate data per `auth.uid()`.
