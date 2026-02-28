"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import { AutoLockTimer } from "@/components/auto-lock-timer"
import { Button } from "@/components/ui/button"
import { MasterPasswordModal } from "@/components/vault/master-password-modal"
import { useVaultStore } from "@/lib/vault-store"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/settings", label: "Settings" },
]

type VaultShellProps = {
  userId: string
  email: string
  children: React.ReactNode
}

export function VaultShell({ userId, email, children }: VaultShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const isLocked = useVaultStore((state) => state.isLocked)
  const lockVault = useVaultStore((state) => state.lockVault)

  const signOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    lockVault()
    router.push("/")
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/40">
      <AutoLockTimer />
      <MasterPasswordModal userId={userId} />

      <header className="border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-lg font-semibold">EnvVault</p>
            <p className="text-xs text-muted-foreground">{email}</p>
          </div>
          <nav className="flex items-center gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-muted",
                  pathname === link.href && "bg-muted font-medium"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "rounded-full border px-2 py-1 text-xs",
                isLocked ? "text-destructive" : "text-emerald-600"
              )}
            >
              {isLocked ? "Locked" : "Unlocked"}
            </span>
            <Button variant="outline" size="sm" onClick={lockVault}>
              Lock now
            </Button>
            <Button variant="destructive" size="sm" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6">{children}</main>
    </div>
  )
}
