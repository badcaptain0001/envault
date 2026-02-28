# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev          # Start development server
pnpm build        # Production build
pnpm lint         # ESLint
pnpm typecheck    # TypeScript type-check (no emit)
pnpm test         # Run all tests (Vitest, single run)
pnpm test:watch   # Watch mode
pnpm security:versions  # Audit dependency versions (scripts/check-security-versions.mjs)
```

To run a single test file:
```bash
pnpm vitest run lib/crypto.test.ts
```

## Architecture

EnvVault is a **zero-knowledge** env var manager: secret values are encrypted in the browser before any network request; only ciphertext ever reaches Supabase.

### Request / session flow

1. **Auth**: Supabase OAuth (Google / GitHub). Session cookies are managed by `@supabase/ssr`.
2. **Vault unlock**: `MasterPasswordModal` prompts for a master password, calls `lib/crypto.ts → deriveKey(password, userId)` (Argon2id via `hash-wasm` WASM + AES-GCM via Web Crypto), and stores the resulting `CryptoKey` in Zustand (`lib/vault-store.ts`). The key is **never persisted**; locking or closing the tab wipes it.
3. **Encrypt then POST**: Client components call `encryptValue(plaintext, derivedKey)` before submitting to API routes. API schemas (`lib/schemas.ts`) only accept `valueEncrypted`; `value` is rejected at the schema level.
4. **Auto-lock**: `components/auto-lock-timer.tsx` polls `lastActivityAt` from the store; after `autoLockMinutes` of inactivity it calls `lockVault()`.

### Key directories

| Path | Purpose |
|---|---|
| `app/(auth)/auth/` | Supabase auth callback / OAuth redirect handler |
| `app/(dashboard)/` | Protected layout (`DashboardLayout`) — server-checks auth, renders `VaultShell` |
| `app/api/projects/`, `app/api/variables/`, `app/api/export/` | Next.js Route Handlers; all call `requireUser()` from `lib/auth.ts` |
| `components/vault/` | Vault UI: `VaultShell`, `MasterPasswordModal`, `AddVariableForm`, `ExportModal`, `VariableRow` |
| `lib/crypto.ts` | `deriveKey`, `encryptValue`, `decryptValue` — marked `"use client"`, uses Web Crypto + WASM |
| `lib/vault-store.ts` | Zustand store holding the in-memory `CryptoKey` and lock state |
| `lib/schemas.ts` | Zod schemas for API input validation (strict, no `value` field allowed) |
| `lib/env.ts` | Typed, validated env vars (Zod); imported by Supabase client factories |
| `lib/supabase/` | Three Supabase client factories: `client.ts` (browser), `server.ts` (RSC/Route Handler), `middleware.ts` |
| `types/index.ts` | Shared TypeScript types (`Project`, `VariableCipher`, `VaultState`) |
| `supabase/migrations/` | Single init migration defining tables + RLS policies |

### Environment variables

Copy `.env.example` → `.env.local`. Required:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (also accepted as `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- `SUPABASE_SERVICE_ROLE_KEY` (server-only, optional but used by service-role client)

### Security constraints to preserve

- `lib/crypto.ts` must stay `"use client"` — it uses browser-only APIs (`crypto.subtle`, `atob`/`btoa`).
- API route handlers must call `requireUser()` at the top before touching any DB or body.
- Zod schemas for variable creation/update must remain `.strict()` and must not add a `value` field.
- `next.config.ts` sets a strict CSP; `connect-src` is intentionally limited to `*.supabase.co`. Avoid adding CDN origins.
- Vitest is configured with `maxWorkers: 1` because `hash-wasm` WASM initialisation is not safe for parallel threads.
