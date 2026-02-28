"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useVaultStore } from "@/lib/vault-store"

export default function SettingsPage() {
  const autoLockMinutes = useVaultStore((state) => state.autoLockMinutes)
  const setAutoLockMinutes = useVaultStore((state) => state.setAutoLockMinutes)
  const lockVault = useVaultStore((state) => state.lockVault)
  const [value, setValue] = useState(String(autoLockMinutes))

  const apply = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const minutes = Number(value)
    if (!Number.isNaN(minutes)) {
      setAutoLockMinutes(minutes)
      setValue(String(Math.min(120, Math.max(1, Math.floor(minutes)))))
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Vault security</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="grid max-w-sm gap-3" onSubmit={apply}>
            <Label htmlFor="auto-lock">Auto-lock (minutes)</Label>
            <Input
              id="auto-lock"
              type="number"
              min={1}
              max={120}
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
            <Button type="submit">Apply</Button>
          </form>
          <div className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
            Master passwords are never stored or sent to server. If you forget it,
            existing encrypted values cannot be decrypted.
          </div>
          <Button variant="outline" onClick={lockVault}>
            Lock vault now
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
