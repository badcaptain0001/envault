import { ShieldCheckIcon } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { OAuthButtons } from "@/components/auth/oauth-buttons"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-background to-teal-100/50">
      <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-10">
        <div className="grid w-full gap-8 lg:grid-cols-2 lg:items-center">
          <section className="space-y-6">
            <p className="inline-flex items-center rounded-full border px-3 py-1 text-xs text-muted-foreground">
              <ShieldCheckIcon className="mr-1 size-3.5" /> Zero-knowledge secrets
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Manage your environment variables without exposing plaintext secrets.
            </h1>
            <p className="max-w-xl text-muted-foreground">
              EnvVault encrypts every variable value in-browser before storage. Use
              OAuth to sign in, unlock with your master password, and export .env
              files only when you need them.
            </p>
            <OAuthButtons />
          </section>

          <Card className="border-2">
            <CardHeader>
              <CardTitle>How it works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>1. Login with Google or GitHub via Supabase Auth.</p>
              <p>2. Derive your encryption key from master password locally.</p>
              <p>3. Store only AES-GCM ciphertext in Supabase.</p>
              <p>4. Auto-lock clears in-memory key after inactivity.</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
