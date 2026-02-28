"use client"

import { useState } from "react"
import { ShieldCheckIcon } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { deriveKey } from "@/lib/crypto"
import { useVaultStore } from "@/lib/vault-store"

export function MasterPasswordModal({ userId }: { userId: string }) {
  const isLocked = useVaultStore((state) => state.isLocked)
  const setDerivedKey = useVaultStore((state) => state.setDerivedKey)
  const [masterPassword, setMasterPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const unlockVault = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      const key = await deriveKey(masterPassword, userId)
      setDerivedKey(key)
      setMasterPassword("")
    } catch {
      setError("Unable to unlock vault. Check your password and try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isLocked}>
      <DialogContent className="sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheckIcon className="size-5 text-emerald-600" />
            <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">ENVCRYPT</span>
          </div>
          <DialogTitle>Unlock your vault</DialogTitle>
          <DialogDescription>
            Your master password is used locally to derive your encryption key.
            It is never sent to the server.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={unlockVault}>
          <div className="grid gap-2">
            <Label htmlFor="master-password">Master password</Label>
            <Input
              id="master-password"
              type="password"
              autoComplete="current-password"
              value={masterPassword}
              onChange={(event) => setMasterPassword(event.target.value)}
              required
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Unlocking..." : "Unlock vault"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
