"use client"

import { useMemo, useState } from "react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { decryptValue } from "@/lib/crypto"
import { useVaultStore } from "@/lib/vault-store"

type ExportVariable = {
  key: string
  value_encrypted: string
}

type ExportModalProps = {
  projectId: string
  projectName: string
}

export function ExportModal({ projectId, projectName }: ExportModalProps) {
  const derivedKey = useVaultStore((state) => state.derivedKey)
  const isLocked = useVaultStore((state) => state.isLocked)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [envText, setEnvText] = useState("")

  const fileName = useMemo(
    () => `${projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-") || "env"}.env`,
    [projectName]
  )

  const loadBundle = async () => {
    if (!open || envText || loading) {
      return
    }

    if (!derivedKey || isLocked) {
      setError("Unlock your vault before exporting.")
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`/api/export/${projectId}`)
      const payload = await response.json()

      if (!response.ok) {
        throw new Error(payload.error || "Failed to load export bundle")
      }

      const lines: string[] = []
      for (const variable of payload.variables as ExportVariable[]) {
        const plain = await decryptValue(variable.value_encrypted, derivedKey)
        lines.push(`${variable.key}=${plain}`)
      }
      setEnvText(lines.join("\n"))
      setError(null)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Export failed")
    } finally {
      setLoading(false)
    }
  }

  const download = () => {
    const blob = new Blob([envText], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) {
          setError(null)
          setEnvText("")
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>Open export preview</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Export .env</DialogTitle>
          <DialogDescription>
            Decryption happens in browser memory only.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Button variant="outline" onClick={loadBundle} disabled={loading}>
            {loading ? "Preparing..." : "Generate .env preview"}
          </Button>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {envText ? (
            <pre className="max-h-80 overflow-auto rounded-md border bg-muted p-4 text-xs">
              {envText}
            </pre>
          ) : null}
        </div>
        <DialogFooter>
          <Button onClick={download} disabled={!envText}>
            Download {fileName}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
