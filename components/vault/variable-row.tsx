"use client"

import { useState } from "react"
import { CopyIcon, EyeIcon, EyeOffIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { decryptValue, encryptValue } from "@/lib/crypto"
import { useVaultStore } from "@/lib/vault-store"
import type { VariableCipher, VariableType } from "@/types"

type VariableRowProps = {
  variable: VariableCipher
  onUpdated: (variable: VariableCipher) => void
  onDeleted: (id: string) => void
}

export function VariableRow({ variable, onUpdated, onDeleted }: VariableRowProps) {
  const derivedKey = useVaultStore((state) => state.derivedKey)
  const isLocked = useVaultStore((state) => state.isLocked)

  const [isVisible, setIsVisible] = useState(false)
  const [plainValue, setPlainValue] = useState<string | null>(null)
  const [isWorking, setIsWorking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)

  const [editKey, setEditKey] = useState(variable.key)
  const [editDescription, setEditDescription] = useState(variable.description || "")
  const [editType, setEditType] = useState<VariableType>(variable.type)
  const [editTags, setEditTags] = useState((variable.tags || []).join(","))
  const [editPlainValue, setEditPlainValue] = useState("")

  const reveal = async () => {
    if (!derivedKey || isLocked) {
      setError("Vault is locked")
      return
    }

    try {
      setIsWorking(true)
      const decrypted = await decryptValue(variable.value_encrypted, derivedKey)
      setPlainValue(decrypted)
      setIsVisible(true)
      setError(null)
    } catch {
      setError("Unable to decrypt value. Check master password.")
    } finally {
      setIsWorking(false)
    }
  }

  const copy = async () => {
    if (!derivedKey || isLocked) {
      setError("Vault is locked")
      return
    }

    try {
      setIsWorking(true)
      const decrypted = await decryptValue(variable.value_encrypted, derivedKey)
      await navigator.clipboard.writeText(decrypted)

      // Best-effort clipboard clear after 30 seconds.
      setTimeout(() => {
        navigator.clipboard.writeText(" ").catch(() => {})
      }, 30_000)

      setError(null)
    } catch {
      setError("Copy failed")
    } finally {
      setIsWorking(false)
    }
  }

  const saveEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!derivedKey || isLocked) {
      setError("Unlock the vault to edit values")
      return
    }

    try {
      setIsWorking(true)
      const payload: {
        key: string
        description: string
        type: VariableType
        tags: string[]
        valueEncrypted?: string
      } = {
        key: editKey,
        description: editDescription,
        type: editType,
        tags: editTags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      }

      if (editPlainValue.trim().length > 0) {
        payload.valueEncrypted = await encryptValue(editPlainValue, derivedKey)
      }

      const response = await fetch(`/api/variables/${variable.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Update failed")
      }

      onUpdated(result.variable)
      setEditing(false)
      setEditPlainValue("")
      setIsVisible(false)
      setPlainValue(null)
      setError(null)
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Update failed")
    } finally {
      setIsWorking(false)
    }
  }

  const remove = async () => {
    setIsWorking(true)
    try {
      const response = await fetch(`/api/variables/${variable.id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error || "Delete failed")
      }
      onDeleted(variable.id)
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Delete failed")
    } finally {
      setIsWorking(false)
    }
  }

  return (
    <div className="rounded-lg border p-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="font-semibold">{variable.key}</p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{variable.type}</Badge>
            {(variable.tags || []).map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
          <p className="font-mono text-sm text-muted-foreground break-all">
            {isVisible && plainValue ? plainValue : "••••••••••••••••"}
          </p>
          {variable.description ? (
            <p className="text-sm text-muted-foreground">{variable.description}</p>
          ) : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {isVisible ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsVisible(false)}
              disabled={isWorking}
            >
              <EyeOffIcon className="mr-1 size-4" /> Hide
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={reveal} disabled={isWorking}>
              <EyeIcon className="mr-1 size-4" /> Reveal
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={copy} disabled={isWorking}>
            <CopyIcon className="mr-1 size-4" /> Copy
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setEditing(true)}
            disabled={isWorking}
          >
            <PencilIcon className="mr-1 size-4" /> Edit
          </Button>
          <Button size="sm" variant="destructive" onClick={remove} disabled={isWorking}>
            <Trash2Icon className="mr-1 size-4" /> Delete
          </Button>
        </div>
      </div>

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit variable</DialogTitle>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={saveEdit}>
            <div className="grid gap-2">
              <Label htmlFor="edit-key">Key</Label>
              <Input
                id="edit-key"
                value={editKey}
                onChange={(event) => setEditKey(event.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editDescription}
                onChange={(event) => setEditDescription(event.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label>Type</Label>
              <Select
                value={editType}
                onValueChange={(value) => setEditType(value as VariableType)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="required">required</SelectItem>
                  <SelectItem value="optional">optional</SelectItem>
                  <SelectItem value="secret">secret</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-tags">Tags</Label>
              <Input
                id="edit-tags"
                value={editTags}
                onChange={(event) => setEditTags(event.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-value">New plaintext value (optional)</Label>
              <Textarea
                id="edit-value"
                value={editPlainValue}
                onChange={(event) => setEditPlainValue(event.target.value)}
                placeholder="Leave blank to keep current encrypted value"
              />
            </div>

            <DialogFooter>
              <Button type="submit" disabled={isWorking}>
                {isWorking ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
