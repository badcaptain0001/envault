"use client"

import { useRef, useState } from "react"
import { PlusIcon, ShieldCheckIcon, Trash2Icon, UploadIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { encryptValue } from "@/lib/crypto"
import { useVaultStore } from "@/lib/vault-store"
import type { VariableCipher, VariableType } from "@/types"

type Row = {
  id: number
  key: string
  value: string
  type: VariableType
}

type AddVariableSheetProps = {
  projectId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (variable: VariableCipher) => void
}

let nextId = 1

function makeRow(): Row {
  return { id: nextId++, key: "", value: "", type: "secret" }
}

function parseEnvContent(content: string): Pick<Row, "key" | "value">[] {
  return content
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .flatMap((line) => {
      const eqIdx = line.indexOf("=")
      if (eqIdx === -1) return []
      const key = line.slice(0, eqIdx).trim()
      let value = line.slice(eqIdx + 1).trim()
      // Strip surrounding quotes
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1)
      }
      if (!key) return []
      return [{ key, value }]
    })
}

export function AddVariableSheet({
  projectId,
  open,
  onOpenChange,
  onCreated,
}: AddVariableSheetProps) {
  const derivedKey = useVaultStore((state) => state.derivedKey)
  const isLocked = useVaultStore((state) => state.isLocked)

  const [rows, setRows] = useState<Row[]>([makeRow()])
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const reset = () => {
    setRows([makeRow()])
    setError(null)
  }

  const updateRow = (id: number, patch: Partial<Omit<Row, "id">>) => {
    setRows((current) =>
      current.map((r) => (r.id === id ? { ...r, ...patch } : r))
    )
  }

  const removeRow = (id: number) => {
    setRows((current) => (current.length > 1 ? current.filter((r) => r.id !== id) : current))
  }

  const addRow = () => setRows((current) => [...current, makeRow()])

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      const parsed = parseEnvContent(text)
      if (parsed.length === 0) {
        toast.error("No valid KEY=VALUE pairs found in file")
        return
      }
      setRows(parsed.map((p) => ({ ...makeRow(), ...p })))
      toast.success(`Imported ${parsed.length} variable${parsed.length > 1 ? "s" : ""}`)
    }
    reader.readAsText(file)
    // Reset so same file can be re-imported
    e.target.value = ""
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, rowId: number) => {
    const text = e.clipboardData.getData("text")
    // If it looks like a .env block (multiple KEY=VALUE lines), parse it
    if (text.includes("\n") && text.includes("=")) {
      e.preventDefault()
      const parsed = parseEnvContent(text)
      if (parsed.length > 1) {
        setRows((current) => {
          const without = current.filter((r) => r.id !== rowId)
          return [...without, ...parsed.map((p) => ({ ...makeRow(), ...p }))]
        })
        return
      }
    }
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!derivedKey || isLocked) {
      setError("Unlock the vault before adding variables.")
      return
    }

    const valid = rows.filter((r) => r.key.trim())
    if (valid.length === 0) {
      setError("Enter at least one variable key.")
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      const results: VariableCipher[] = []

      for (const row of valid) {
        const valueEncrypted = await encryptValue(row.value, derivedKey)
        const response = await fetch("/api/variables", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            projectId,
            key: row.key.trim(),
            valueEncrypted,
            description: "",
            type: row.type,
            tags: [],
          }),
        })

        const payload = await response.json()
        if (!response.ok) {
          throw new Error(payload.error || `Failed to save ${row.key}`)
        }
        results.push(payload.variable)
      }

      for (const variable of results) {
        onCreated(variable)
      }

      const count = results.length
      toast.success(
        count === 1
          ? `${results[0].key} added`
          : `${count} variables added`
      )
      reset()
      onOpenChange(false)
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Failed to add variables"
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) reset()
        onOpenChange(next)
      }}
    >
      <SheetContent className="flex flex-col w-full sm:max-w-2xl overflow-hidden p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b shrink-0">
          <SheetTitle>Add environment variables</SheetTitle>
          <SheetDescription>
            Values are encrypted in your browser before saving. Plaintext never leaves your device.
          </SheetDescription>
        </SheetHeader>

        <form
          className="flex flex-col flex-1 overflow-hidden"
          onSubmit={onSubmit}
        >
          {/* Column headers */}
          <div className="grid grid-cols-[1fr_1fr_130px_36px] gap-2 px-6 py-2 border-b bg-muted/40 shrink-0">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Key</span>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Value</span>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</span>
            <span />
          </div>

          {/* Rows */}
          <div className="flex-1 overflow-y-auto px-6 py-3 space-y-2">
            {rows.map((row) => (
              <div key={row.id} className="grid grid-cols-[1fr_1fr_130px_36px] gap-2 items-center">
                <Input
                  placeholder="DATABASE_URL"
                  value={row.key}
                  onChange={(e) => updateRow(row.id, { key: e.target.value })}
                  onPaste={(e) => handlePaste(e, row.id)}
                  className="font-mono text-sm h-9"
                  maxLength={120}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                />
                <Input
                  placeholder="value"
                  value={row.value}
                  onChange={(e) => updateRow(row.id, { value: e.target.value })}
                  className="font-mono text-sm h-9"
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                  type={row.type === "secret" ? "password" : "text"}
                />
                <Select
                  value={row.type}
                  onValueChange={(v) => updateRow(row.id, { type: v as VariableType })}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="secret">
                      <span className="flex items-center gap-1.5">
                        <span className="inline-block size-1.5 rounded-full bg-purple-500" />
                        Secret
                      </span>
                    </SelectItem>
                    <SelectItem value="required">
                      <span className="flex items-center gap-1.5">
                        <span className="inline-block size-1.5 rounded-full bg-amber-500" />
                        Required
                      </span>
                    </SelectItem>
                    <SelectItem value="optional">
                      <span className="flex items-center gap-1.5">
                        <span className="inline-block size-1.5 rounded-full bg-sky-500" />
                        Optional
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                  onClick={() => removeRow(row.id)}
                  disabled={rows.length === 1}
                  aria-label="Remove row"
                >
                  <Trash2Icon className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>

          {/* Add another + Import */}
          <div className="px-6 py-3 border-t flex items-center gap-3 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="gap-1.5 text-muted-foreground h-8"
              onClick={addRow}
            >
              <PlusIcon className="size-3.5" />
              Add another
            </Button>

            <span className="text-border">|</span>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="gap-1.5 text-muted-foreground h-8"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadIcon className="size-3.5" />
              Import .env
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleImportFile}
            />
            <span className="text-xs text-muted-foreground">
              Can&apos;t see `.env` on macOS? Press `Cmd + Shift + .` in the picker.
            </span>
          </div>

          {/* Security notice + errors + save */}
          <div className="px-6 pb-6 pt-3 border-t shrink-0 space-y-3">
            <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 dark:border-emerald-900 dark:bg-emerald-950/30">
              <p className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
                <ShieldCheckIcon className="size-3.5 shrink-0" />
                Values are encrypted with AES-256-GCM in your browser. Only ciphertext is stored.
              </p>
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  reset()
                  onOpenChange(false)
                }}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isSaving} className="min-w-24">
                {isSaving
                  ? "Saving..."
                  : `Save${rows.filter((r) => r.key.trim()).length > 1 ? ` ${rows.filter((r) => r.key.trim()).length} variables` : ""}`}
              </Button>
            </div>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
