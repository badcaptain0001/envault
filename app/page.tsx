import Link from "next/link";
import {
  ArrowRightIcon,
  CheckIcon,
  LockKeyholeIcon,
  ShieldCheckIcon,
  ZapIcon,
} from "lucide-react";

import { OAuthButtons } from "@/components/auth/oauth-buttons";

const MOCK_VARS = [
  { key: "DATABASE_URL", preview: "q5q7f...:fNw8Y...", type: "secret" },
  { key: "STRIPE_SECRET_KEY", preview: "YjRkY...:V2j3n...", type: "secret" },
  { key: "OPENAI_API_KEY", preview: "c2Fsd...:x81aa...", type: "secret" },
  {
    key: "NEXT_PUBLIC_APP_URL",
    preview: "c2lnb...:a9s2m...",
    type: "optional",
  },
];

const BREACH_FACTS = [
  {
    title: "Attacker gets ciphertext, not secret values",
    body: "Your database stores encrypted blobs in value_encrypted. Without the decrypt key, those values are unreadable.",
  },
  {
    title: "Master password is never stored server-side",
    body: "The key is derived in the browser from your master password and user ID, then kept in memory only.",
  },
  {
    title: "Breaking one layer is not enough",
    body: "An attacker would still need to crack your master password against Argon2id before AES-256-GCM decryption becomes possible.",
  },
];

const GUARANTEES = [
  "AES-256-GCM encryption per value with random 12-byte IV",
  "Argon2id key derivation (iterations: 3, memory: 64 MB, hash: 32 bytes)",
  "API routes reject plaintext payloads (value field)",
  "RLS policies scope rows to auth.uid() ownership",
  "Vault key held in-memory and cleared on lock",
  "Auto-lock defaults to 15 minutes",
];

const HOW = [
  {
    n: "01",
    title: "Sign in with Google or GitHub",
    body: "Authentication identifies you. It does not decrypt your secrets.",
  },
  {
    n: "02",
    title: "Create your master password",
    body: "Argon2id runs in your browser and derives your AES key locally.",
  },
  {
    n: "03",
    title: "Save environment variables",
    body: "Each value is encrypted on-device before your app sends it to the API.",
  },
  {
    n: "04",
    title: "Export when needed",
    body: "Decryption happens in-browser, then you download a clean .env file.",
  },
];

const SERVER_CAN_SEE = [
  "Project and variable keys (metadata)",
  "Encrypted value blob (iv:ciphertext)",
  "Timestamps, tags, and variable type",
];

const SERVER_CANNOT_SEE = [
  "Your master password",
  "Derived AES decryption key",
  "Plaintext secret values",
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ authError?: string }>;
}) {
  const { authError } = await searchParams;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f5f5f2] text-slate-800 selection:bg-slate-200">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-0 top-0 h-[20rem] w-[20rem] rounded-full bg-slate-200/70 blur-3xl" />
        <div className="absolute right-0 top-10 h-[18rem] w-[18rem] rounded-full bg-stone-200/80 blur-3xl" />
      </div>

      <nav className="fixed top-0 z-40 w-full border-b border-slate-200/80 bg-[#f5f5f2]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700">
              <ShieldCheckIcon className="size-3.5" strokeWidth={2.2} />
            </span>
            <span className="text-sm font-semibold tracking-tight text-slate-800">
              ENVCRYPT
            </span>
          </Link>

          <div className="flex items-center gap-5">
            <Link
              href="#security"
              className="hidden text-sm text-slate-600 hover:text-slate-800 sm:block"
            >
              Security
            </Link>
            <Link
              href="#how-it-works"
              className="hidden text-sm text-slate-600 hover:text-slate-800 sm:block"
            >
              How it works
            </Link>
            <Link
              href="/auth/start/google"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Sign in
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      <main>
        <section className="mx-auto max-w-6xl px-6 pb-14 pt-28 sm:pt-32">
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <div className="space-y-5">
              <p className="inline-flex items-center rounded-full border border-slate-300 bg-white/80 px-3 py-1 text-xs font-medium text-slate-600">
                Security architecture-first
              </p>

              <div className="space-y-4">
                <h1 className="max-w-2xl text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-slate-900 sm:text-5xl lg:text-[3.2rem]">
                  Even if your database is compromised, your env values stay
                  protected.
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  ENVCRYPT is designed so your server stores ciphertext, not
                  secrets. Decryption requires your master password, which never
                  leaves your browser.
                </p>
              </div>

              {authError ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5">
                  <p className="text-sm text-red-700">
                    Login failed: {authError}
                  </p>
                </div>
              ) : null}

              <OAuthButtons />

              <p className="max-w-xl text-xs leading-relaxed text-slate-500">
                Security note: strong protection depends on a strong master
                password. Weak passwords reduce resistance to offline guessing.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-[0_20px_45px_-35px_rgba(15,23,42,0.6)]">
              <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/85 px-4 py-3">
                <span className="size-2 rounded-full bg-slate-300" />
                <span className="size-2 rounded-full bg-slate-300" />
                <span className="size-2 rounded-full bg-slate-300" />
                <span className="ml-3 rounded border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] text-slate-500">
                  variables table preview
                </span>
              </div>

              <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-slate-100 px-4 py-2 text-[10px] uppercase tracking-[0.14em] text-slate-500">
                <span>Stored in database</span>
                <span>Type</span>
              </div>

              <div className="divide-y divide-slate-100">
                {MOCK_VARS.map((row) => (
                  <div
                    key={row.key}
                    className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-[11px] text-slate-700">
                        {row.key}
                      </p>
                      <p className="truncate font-mono text-[11px] text-slate-400">
                        {row.preview}
                      </p>
                    </div>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] text-slate-500">
                      {row.type}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-[11px] text-slate-600">
                <p className="flex items-center gap-1.5">
                  <LockKeyholeIcon className="size-3" />
                  plaintext is never written to value_encrypted
                </p>
                <p className="flex items-center gap-1.5">
                  <ShieldCheckIcon className="size-3" />
                  decryption key is not stored in the database
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="security"
          className="border-y border-slate-200 bg-white/75"
        >
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="mb-8 max-w-3xl">
              <p className="mb-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                Breach scenario
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                What happens if your database is leaked?
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {BREACH_FACTS.map((fact) => (
                <article
                  key={fact.title}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <h3 className="mb-2 text-sm font-semibold text-slate-800">
                    {fact.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {fact.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-8 lg:grid-cols-2">
            <article className="rounded-xl border border-slate-200 bg-white p-6">
              <p className="mb-3 text-xs uppercase tracking-[0.16em] text-slate-500">
                Server can see
              </p>
              <ul className="space-y-2">
                {SERVER_CAN_SEE.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm text-slate-600"
                  >
                    <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-slate-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="rounded-xl border border-slate-200 bg-white p-6">
              <p className="mb-3 text-xs uppercase tracking-[0.16em] text-slate-500">
                Server cannot see
              </p>
              <ul className="space-y-2">
                {SERVER_CANNOT_SEE.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm text-slate-600"
                  >
                    <ShieldCheckIcon className="mt-0.5 size-3.5 shrink-0 text-slate-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white/70">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="mb-8 max-w-3xl">
              <p className="mb-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                Implementation details
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                Security guarantees enforced in code.
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {GUARANTEES.map((guarantee) => (
                <div
                  key={guarantee}
                  className="rounded-lg border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-600"
                >
                  {guarantee}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.16em] text-slate-500">
                How it works
              </p>
              <h2 className="mb-8 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                End-to-end flow in four steps.
              </h2>

              <ol className="space-y-6">
                {HOW.map((step) => (
                  <li key={step.n} className="flex gap-3.5">
                    <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-[11px] font-semibold text-slate-600">
                      {step.n}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {step.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {step.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="font-mono text-[11px] text-slate-500">
                  secure save path
                </p>
              </div>
              <pre className="overflow-x-auto bg-slate-50 p-5 text-[11px] leading-6 text-slate-700 sm:text-xs">
                {`const key = await deriveKey(masterPassword, userId)
const valueEncrypted = await encryptValue(secretValue, key)

await fetch('/api/variables', {
  method: 'POST',
  body: JSON.stringify({ key: 'DATABASE_URL', valueEncrypted })
})

// API rejects plaintext 'value' fields`}
              </pre>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-6 pb-20 pt-4">
          <div className="rounded-2xl border border-slate-200 bg-white px-8 py-12 text-center">
            <p className="mb-2 text-xs uppercase tracking-[0.16em] text-slate-500">
              Start secure by default
            </p>
            <h2 className="mx-auto mb-3 max-w-2xl text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Protect secrets even under worst-case infrastructure events.
            </h2>
            <p className="mx-auto mb-7 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Keep plaintext out of storage. Keep decryption keys in the
              browser. Keep operational security simple.
            </p>

            <Link
              href="/auth/start/google"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-slate-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Start with Google
              <ArrowRightIcon className="size-4" />
            </Link>
            <p className="mt-3 text-xs text-slate-500">
              Google and GitHub OAuth supported.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="flex size-6 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600">
              <ShieldCheckIcon className="size-3" strokeWidth={2.2} />
            </span>
            <span className="text-xs font-semibold tracking-tight text-slate-700">
              ENVCRYPT
            </span>
          </div>

          <p className="text-xs text-slate-500">
            Ciphertext-only storage with local decryption.
          </p>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ZapIcon className="size-3" />
            fast export when needed
          </div>
        </div>
      </footer>
    </div>
  );
}
