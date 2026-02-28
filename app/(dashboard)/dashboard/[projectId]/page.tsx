"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useCallback, useEffect, useMemo, useState } from "react"

import { AddVariableForm } from "@/components/vault/add-variable-form"
import { VariableRow } from "@/components/vault/variable-row"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import type { Project, VariableCipher } from "@/types"

export default function ProjectVaultPage() {
  const params = useParams<{ projectId: string }>()
  const projectId = params.projectId

  const [project, setProject] = useState<Project | null>(null)
  const [variables, setVariables] = useState<VariableCipher[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadPage = useCallback(async () => {
    setLoading(true)

    try {
      const [projectsResponse, variablesResponse] = await Promise.all([
        fetch("/api/projects", { cache: "no-store" }),
        fetch(`/api/variables/${projectId}`, { cache: "no-store" }),
      ])

      const projectsPayload = await projectsResponse.json()
      const variablesPayload = await variablesResponse.json()

      if (!projectsResponse.ok) {
        throw new Error(projectsPayload.error || "Unable to load projects")
      }
      if (!variablesResponse.ok) {
        throw new Error(variablesPayload.error || "Unable to load variables")
      }

      setProject(
        (projectsPayload.projects as Project[]).find(
          (candidate) => candidate.id === projectId
        ) || null
      )
      setVariables(variablesPayload.variables)
      setError(null)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load page")
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    loadPage().catch(() => {
      setError("Unable to load page")
      setLoading(false)
    })
  }, [loadPage])

  const visibleVariables = useMemo(() => {
    const normalized = search.trim().toLowerCase()

    if (!normalized) {
      return variables
    }

    return variables.filter((variable) => {
      const haystack = [
        variable.key,
        variable.description || "",
        variable.type,
        ...(variable.tags || []),
      ]
        .join(" ")
        .toLowerCase()

      return haystack.includes(normalized)
    })
  }, [search, variables])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{project?.name || "Project vault"}</h1>
          {project?.description ? (
            <p className="text-sm text-muted-foreground">{project.description}</p>
          ) : null}
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/dashboard">Back</Link>
          </Button>
          <Button asChild>
            <Link href={`/dashboard/${projectId}/export`}>Export .env</Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Variables</span>
            <Badge variant="secondary">{visibleVariables.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Search by key, type, tag, description"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          {!loading && visibleVariables.length === 0 ? (
            <p className="text-sm text-muted-foreground">No matching variables.</p>
          ) : null}

          <div className="space-y-3">
            {visibleVariables.map((variable) => (
              <VariableRow
                key={variable.id}
                variable={variable}
                onUpdated={(updated) =>
                  setVariables((current) =>
                    current.map((item) => (item.id === updated.id ? updated : item))
                  )
                }
                onDeleted={(id) =>
                  setVariables((current) => current.filter((item) => item.id !== id))
                }
              />
            ))}
          </div>
        </CardContent>
      </Card>

      <AddVariableForm
        projectId={projectId}
        onCreated={(variable) => setVariables((current) => [variable, ...current])}
      />
    </div>
  )
}
