"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { encryptValue } from "@/lib/crypto"
import { useVaultStore } from "@/lib/vault-store"
import type { VariableCipher, VariableType } from "@/types"

type AddVariableFormProps = {
  projectId: string
  onCreated: (variable: VariableCipher) => void
}

export function AddVariableForm({ projectId, onCreated }: AddVariableFormProps) {
  const derivedKey = useVaultStore((state) => state.derivedKey)
  const isLocked = useVaultStore((state) => state.isLocked)

  const [fieldKey, setFieldKey] = useState("")
  const [value, setValue] = useState("")
  const [description, setDescription] = useState("")
  const [type, setType] = useState<VariableType>("secret")
  const [tags, setTags] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!derivedKey || isLocked) {
      setError("Unlock the vault before adding variables.")
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      const valueEncrypted = await encryptValue(value, derivedKey)
      const response = await fetch("/api/variables", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId,
          key: fieldKey,
          valueEncrypted,
          description,
          type,
          tags: tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        }),
      })

      const payload = await response.json()

      if (!response.ok) {
        throw new Error(payload.error || "Failed to create variable")
      }

      onCreated(payload.variable)
      setFieldKey("")
      setValue("")
      setDescription("")
      setType("secret")
      setTags("")
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Failed to add variable"
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add variable</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="key">Variable key</Label>
            <Input
              id="key"
              placeholder="DATABASE_URL"
              value={fieldKey}
              onChange={(event) => setFieldKey(event.target.value)}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="value">Variable value (encrypted client-side)</Label>
            <Textarea
              id="value"
              placeholder="postgres://..."
              value={value}
              onChange={(event) => setValue(event.target.value)}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Used for main database connection"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label>Type</Label>
            <Select value={type} onValueChange={(next) => setType(next as VariableType)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="required">required</SelectItem>
                <SelectItem value="optional">optional</SelectItem>
                <SelectItem value="secret">secret</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              placeholder="backend,production"
              value={tags}
              onChange={(event) => setTags(event.target.value)}
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Adding..." : "Add encrypted variable"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
