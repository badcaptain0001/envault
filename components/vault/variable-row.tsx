"use client"

import { useState } from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  EyeIcon,
  EyeOffIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { DeleteConfirmDialog } from "@/components/vault/delete-confirm-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TableCell, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { decryptValue, encryptValue } from "@/lib/crypto"
import { useVaultStore } from "@/lib/vault-store"
import type { VariableCipher, VariableType } from "@/types"

type VariableRowProps = {
  variable: VariableCipher
  onUpdated: (variable: VariableCipher) => void
  onDeleted: (id: string) => void
}

const TYPE_DOT: Record<VariableType, string> = {
  required: "bg-amber-400",
  optional: "bg-sky-400",
  secret: "bg-purple-400",
}

const TYPE_LABEL: Record<VariableType, string> = {
  required: "Required",
  optional: "Optional",
  secret: "Secret",
}

export function VariableRow({ variable, onUpdated, onDeleted }: VariableRowProps) {
  const derivedKey = useVaultStore((state) => state.derivedKey)
  const isLocked = useVaultStore((state) => state.isLocked)

  const [isVisible, setIsVisible] = useState(false)
  const [plainValue, setPlainValue] = useState<string | null>(null)
  const [isWorking, setIsWorking] = useState(false)
  const [copied, setCopied] = useState(false)

  const [expanded, setExpanded] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  // Edit form state
  const [editKey, setEditKey] = useState(variable.key)
  const [editDescription, setEditDescription] = useState(variable.description || "")
  const [editType, setEditType] = useState<VariableType>(variable.type)
  const [editTags, setEditTags] = useState((variable.tags || []).join(", "))
  const [editPlainValue, setEditPlainValue] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const reveal = async () => {
    if (!derivedKey || isLocked) {
      toast.error("Vault is locked")
      return
    }
    try {
      setIsWorking(true)
      const decrypted = await decryptValue(variable.value_encrypted, derivedKey)
      setPlainValue(decrypted)
      setIsVisible(true)
    } catch {
      toast.error("Unable to decrypt — check your master password")
    } finally {
      setIsWorking(false)
    }
  }

  const hide = () => {
    setIsVisible(false)
    setPlainValue(null)
  }

  const copy = async () => {
    if (!derivedKey || isLocked) {
      toast.error("Vault is locked")
      return
    }
    try {
      setIsWorking(true)
      const decrypted = plainValue ?? await decryptValue(variable.value_encrypted, derivedKey)
      await navigator.clipboard.writeText(decrypted)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      toast.success("Copied — clears in 30s")
      setTimeout(() => {
        navigator.clipboard.writeText(" ").catch(() => {})
      }, 30_000)
    } catch {
      toast.error("Copy failed")
    } finally {
      setIsWorking(false)
    }
  }

  const saveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!derivedKey || isLocked) {
      toast.error("Vault is locked")
      return
    }
    setIsSaving(true)
    try {
      const payload: Record<string, unknown> = {
        key: editKey,
        description: editDescription,
        type: editType,
        tags: editTags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      }
      if (editPlainValue.trim()) {
        payload.valueEncrypted = await encryptValue(editPlainValue, derivedKey)
      }
      const response = await fetch(`/api/variables/${variable.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Update failed")
      onUpdated(result.variable)
      setExpanded(false)
      setEditPlainValue("")
      setIsVisible(false)
      setPlainValue(null)
      toast.success("Variable updated")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/variables/${variable.id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error || "Delete failed")
      }
      onDeleted(variable.id)
      toast.success(`${variable.key} deleted`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed")
    } finally {
      setIsDeleting(false)
      setDeleteOpen(false)
    }
  }

  return (
    <>
      {/* Main row */}
      <TableRow
        className={cn(
          "group cursor-pointer hover:bg-muted/30 transition-colors",
          expanded && "bg-muted/20"
        )}
        onClick={() => setExpanded((v) => !v)}
      >
        {/* Key + description */}
        <TableCell className="py-3">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={cn(
                "inline-block size-1.5 shrink-0 rounded-full",
                TYPE_DOT[variable.type]
              )}
            />
            <span
              className="font-mono text-sm font-medium truncate"
              title={variable.key}
            >
              {variable.key}
            </span>
          </div>
          {variable.description ? (
            <p className="mt-0.5 ml-3.5 text-xs text-muted-foreground truncate">
              {variable.description}
            </p>
          ) : null}
        </TableCell>

        {/* Type */}
        <TableCell className="py-3">
          <span className="text-xs text-muted-foreground">
            {TYPE_LABEL[variable.type]}
          </span>
        </TableCell>

        {/* Value */}
        <TableCell className="py-3">
          <div
            className="flex items-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="font-mono text-xs text-muted-foreground truncate max-w-45">
              {isVisible && plainValue ? plainValue : "•••••••••••••"}
            </span>
          </div>
        </TableCell>

        {/* Tags */}
        <TableCell className="py-3">
          {(variable.tags || []).length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {(variable.tags || []).slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded border px-1.5 py-0.5 text-[10px] text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
              {(variable.tags || []).length > 2 ? (
                <span className="text-[10px] text-muted-foreground">
                  +{(variable.tags || []).length - 2}
                </span>
              ) : null}
            </div>
          ) : null}
        </TableCell>

        {/* Actions */}
        <TableCell className="py-3" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={isVisible ? hide : reveal}
                  disabled={isWorking}
                  aria-label={isVisible ? "Hide value" : "Reveal value"}
                  className="h-7 w-7"
                >
                  {isVisible ? (
                    <EyeOffIcon className="size-3.5" />
                  ) : (
                    <EyeIcon className="size-3.5" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">{isVisible ? "Hide" : "Reveal"}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={copy}
                  disabled={isWorking}
                  aria-label="Copy value"
                  className="h-7 w-7"
                >
                  {copied ? (
                    <CheckIcon className="size-3.5 text-emerald-500" />
                  ) : (
                    <CopyIcon className="size-3.5" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">Copy</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => setDeleteOpen(true)}
                  disabled={isWorking}
                  aria-label="Delete variable"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2Icon className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">Delete</TooltipContent>
            </Tooltip>

            <ChevronDownIcon
              className={cn(
                "size-3.5 text-muted-foreground transition-transform ml-1",
                expanded && "rotate-180"
              )}
            />
          </div>
        </TableCell>
      </TableRow>

      {/* Inline edit panel */}
      {expanded ? (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={5} className="p-0 border-b">
            <div className="border-t bg-muted/20 px-4 py-5">
              <form className="grid gap-4" onSubmit={saveEdit}>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="grid gap-1.5">
                    <Label htmlFor={`key-${variable.id}`} className="text-xs">Key</Label>
                    <Input
                      id={`key-${variable.id}`}
                      value={editKey}
                      onChange={(e) => setEditKey(e.target.value)}
                      className="font-mono h-8 text-sm"
                      required
                    />
                  </div>

                  <div className="grid gap-1.5">
                    <Label className="text-xs">Type</Label>
                    <Select
                      value={editType}
                      onValueChange={(v) => setEditType(v as VariableType)}
                    >
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="secret">
                          <span className="flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-purple-400 inline-block" />
                            Secret
                          </span>
                        </SelectItem>
                        <SelectItem value="required">
                          <span className="flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-amber-400 inline-block" />
                            Required
                          </span>
                        </SelectItem>
                        <SelectItem value="optional">
                          <span className="flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-sky-400 inline-block" />
                            Optional
                          </span>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`val-${variable.id}`} className="text-xs">
                      New value{" "}
                      <span className="font-normal text-muted-foreground">(leave blank to keep current)</span>
                    </Label>
                  </div>
                  <Textarea
                    id={`val-${variable.id}`}
                    value={editPlainValue}
                    onChange={(e) => setEditPlainValue(e.target.value)}
                    placeholder="Leave blank to keep current encrypted value"
                    className="font-mono resize-none text-sm"
                    rows={2}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="grid gap-1.5">
                    <Label htmlFor={`desc-${variable.id}`} className="text-xs">Description</Label>
                    <Input
                      id={`desc-${variable.id}`}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Optional description"
                      className="h-8 text-sm"
                    />
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor={`tags-${variable.id}`} className="text-xs">Tags</Label>
                    <Input
                      id={`tags-${variable.id}`}
                      value={editTags}
                      onChange={(e) => setEditTags(e.target.value)}
                      placeholder="backend, production"
                      className="h-8 text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8"
                    onClick={() => setExpanded(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="h-8" disabled={isSaving}>
                    {isSaving ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              </form>
            </div>
          </TableCell>
        </TableRow>
      ) : null}

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${variable.key}?`}
        description="This will permanently delete the encrypted variable. This action cannot be undone."
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </>
  )
}
