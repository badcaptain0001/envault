"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { KeyRoundIcon, LockIcon, LogOutIcon, ShieldCheckIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { createClient } from "@/lib/supabase/client"
import { useVaultStore } from "@/lib/vault-store"

export default function SettingsPage() {
  const router = useRouter()
  const autoLockMinutes = useVaultStore((state) => state.autoLockMinutes)
  const setAutoLockMinutes = useVaultStore((state) => state.setAutoLockMinutes)
  const lockVault = useVaultStore((state) => state.lockVault)
  const email = useVaultStore((state) => state.email)

  const [value, setValue] = useState(String(autoLockMinutes))

  const apply = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const minutes = Number(value)
    if (!Number.isNaN(minutes)) {
      setAutoLockMinutes(minutes)
      setValue(String(Math.min(120, Math.max(1, Math.floor(minutes)))))
      toast.success("Auto-lock timer updated")
    }
  }

  const handleLock = () => {
    lockVault()
    toast.success("Vault locked")
  }

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    lockVault()
    router.push("/")
    router.refresh()
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your vault security and account.
        </p>
      </div>

      {/* Security card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <LockIcon className="size-4 text-muted-foreground" />
            <CardTitle className="text-base">Vault security</CardTitle>
          </div>
          <CardDescription>
            Configure how long the vault stays unlocked while inactive.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="grid max-w-xs gap-3" onSubmit={apply}>
            <Label htmlFor="auto-lock">Auto-lock after (minutes)</Label>
            <div className="flex gap-2">
              <Input
                id="auto-lock"
                type="number"
                min={1}
                max={120}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-24"
              />
              <Button type="submit" size="sm">
                Apply
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Between 1 and 120 minutes.</p>
          </form>

          <Separator />

          <div className="space-y-2">
            <p className="text-sm font-medium">Lock now</p>
            <p className="text-xs text-muted-foreground">
              Clear the in-memory key immediately. You&apos;ll be prompted for your
              master password on the next action.
            </p>
            <Button variant="outline" size="sm" className="gap-2" onClick={handleLock}>
              <KeyRoundIcon className="size-4" />
              Lock vault now
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Account card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <LogOutIcon className="size-4 text-muted-foreground" />
            <CardTitle className="text-base">Account</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {email ? (
            <div>
              <p className="text-xs text-muted-foreground">Signed in as</p>
              <p className="text-sm font-medium">{email}</p>
            </div>
          ) : null}
          <Button
            variant="outline"
            size="sm"
            className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
            onClick={handleSignOut}
          >
            <LogOutIcon className="size-4" />
            Sign out
          </Button>
        </CardContent>
      </Card>

      {/* About card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheckIcon className="size-4 text-emerald-600" />
            <CardTitle className="text-base">Encryption details</CardTitle>
          </div>
          <CardDescription>
            How ENVCRYPT protects your secrets.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <strong className="text-foreground">Key derivation</strong> — Argon2id
              (64 MB memory, 3 iterations) using your master password + user ID as salt.
            </li>
            <li>
              <strong className="text-foreground">Encryption</strong> — AES-256-GCM
              with a random 96-bit IV per value.
            </li>
            <li>
              <strong className="text-foreground">Zero-knowledge</strong> — Your master
              password and plaintext values never leave your device. Only ciphertext is
              stored in the database.
            </li>
            <li>
              <strong className="text-foreground">In-memory only</strong> — The derived
              key is held in browser memory and wiped on lock, tab close, or inactivity
              timeout.
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
