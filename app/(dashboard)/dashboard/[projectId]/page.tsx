"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useCallback, useEffect, useMemo, useState } from "react"
import {
  ChevronRightIcon,
  DownloadIcon,
  KeyRoundIcon,
  PlusIcon,
  SearchIcon,
  SlidersHorizontalIcon,
} from "lucide-react"
import { toast } from "sonner"

import { AddVariableSheet } from "@/components/vault/add-variable-sheet"
import { VariableRow } from "@/components/vault/variable-row"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Project, VariableCipher, VariableType } from "@/types"

type SortKey = "key-asc" | "key-desc" | "newest" | "oldest"

export default function ProjectVaultPage() {
  const params = useParams<{ projectId: string }>()
  const projectId = params.projectId

  const [project, setProject] = useState<Project | null>(null)
  const [variables, setVariables] = useState<VariableCipher[]>([])
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<VariableType | "all">("all")
  const [sort, setSort] = useState<SortKey>("newest")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  const loadPage = useCallback(async () => {
    setLoading(true)
    try {
      const [projectsRes, variablesRes] = await Promise.all([
        fetch("/api/projects", { cache: "no-store" }),
        fetch(`/api/variables/${projectId}`, { cache: "no-store" }),
      ])
      const projectsPayload = await projectsRes.json()
      const variablesPayload = await variablesRes.json()
      if (!projectsRes.ok) throw new Error(projectsPayload.error || "Unable to load projects")
      if (!variablesRes.ok) throw new Error(variablesPayload.error || "Unable to load variables")
      setProject(
        (projectsPayload.projects as Project[]).find((p) => p.id === projectId) || null
      )
      setVariables(variablesPayload.variables)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load page")
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    loadPage()
  }, [loadPage])

  const visibleVariables = useMemo(() => {
    let result = variables

    const normalized = search.trim().toLowerCase()
    if (normalized) {
      result = result.filter((v) =>
        [v.key, v.description || "", v.type, ...(v.tags || [])]
          .join(" ")
          .toLowerCase()
          .includes(normalized)
      )
    }

    if (typeFilter !== "all") {
      result = result.filter((v) => v.type === typeFilter)
    }

    result = [...result].sort((a, b) => {
      if (sort === "key-asc") return a.key.localeCompare(b.key)
      if (sort === "key-desc") return b.key.localeCompare(a.key)
      if (sort === "oldest")
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

    return result
  }, [variables, search, typeFilter, sort])

  const counts = useMemo(
    () => ({
      required: variables.filter((v) => v.type === "required").length,
      optional: variables.filter((v) => v.type === "optional").length,
      secret: variables.filter((v) => v.type === "secret").length,
    }),
    [variables]
  )

  return (
    <>
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/dashboard" className="hover:text-foreground transition-colors">
          Projects
        </Link>
        <ChevronRightIcon className="size-3.5" />
        <span className="text-foreground font-medium">
          {loading ? "..." : (project?.name ?? "Project")}
        </span>
      </div>

      {/* Page header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            {loading ? <Skeleton className="h-6 w-40" /> : (project?.name ?? "Project vault")}
          </h1>
          {project?.description ? (
            <p className="mt-1 text-sm text-muted-foreground">{project.description}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="outline" className="gap-1.5 h-8">
            <Link href={`/dashboard/${projectId}/export`}>
              <DownloadIcon className="size-3.5" />
              Export .env
            </Link>
          </Button>
          <Button size="sm" className="gap-1.5 h-8" onClick={() => setAddOpen(true)}>
            <PlusIcon className="size-3.5" />
            Add variable
          </Button>
        </div>
      </div>

      {/* Stats chips */}
      {!loading && variables.length > 0 ? (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTypeFilter("all")}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
              typeFilter === "all"
                ? "border-foreground/20 bg-foreground/5 text-foreground font-medium"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <KeyRoundIcon className="size-3" />
            All{" "}
            <span className="tabular-nums">{variables.length}</span>
          </button>

          {counts.secret > 0 ? (
            <button
              type="button"
              onClick={() => setTypeFilter(typeFilter === "secret" ? "all" : "secret")}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                typeFilter === "secret"
                  ? "border-purple-300 bg-purple-50 text-purple-700 font-medium dark:border-purple-800 dark:bg-purple-950/30 dark:text-purple-400"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="size-1.5 rounded-full bg-purple-400 inline-block" />
              Secret{" "}
              <span className="tabular-nums">{counts.secret}</span>
            </button>
          ) : null}

          {counts.required > 0 ? (
            <button
              type="button"
              onClick={() => setTypeFilter(typeFilter === "required" ? "all" : "required")}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                typeFilter === "required"
                  ? "border-amber-300 bg-amber-50 text-amber-700 font-medium dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-400"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="size-1.5 rounded-full bg-amber-400 inline-block" />
              Required{" "}
              <span className="tabular-nums">{counts.required}</span>
            </button>
          ) : null}

          {counts.optional > 0 ? (
            <button
              type="button"
              onClick={() => setTypeFilter(typeFilter === "optional" ? "all" : "optional")}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                typeFilter === "optional"
                  ? "border-sky-300 bg-sky-50 text-sky-700 font-medium dark:border-sky-800 dark:bg-sky-950/30 dark:text-sky-400"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="size-1.5 rounded-full bg-sky-400 inline-block" />
              Optional{" "}
              <span className="tabular-nums">{counts.optional}</span>
            </button>
          ) : null}

          <div className="ml-auto">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 text-xs text-muted-foreground"
              onClick={() => setShowFilters((v) => !v)}
            >
              <SlidersHorizontalIcon className="size-3.5" />
              Filters
            </Button>
          </div>
        </div>
      ) : null}

      {/* Search + sort toolbar */}
      {showFilters || search ? (
        <div className="mb-4 flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-48">
            <SearchIcon className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by key, tag, or description…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-8 text-sm"
              autoFocus
            />
          </div>
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="w-36 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="key-asc">Key A → Z</SelectItem>
              <SelectItem value="key-desc">Key Z → A</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ) : null}

      {/* Error */}
      {error ? (
        <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      ) : null}

      {/* Loading skeletons */}
      {loading ? (
        <div className="rounded-lg border overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={`flex items-center gap-4 px-4 py-3 ${i < 3 ? "border-b" : ""}`}
            >
              <Skeleton className="size-1.5 rounded-full shrink-0" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-16 ml-auto" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>
      ) : null}

      {/* Empty state — no variables at all */}
      {!loading && variables.length === 0 && !error ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted">
            <KeyRoundIcon className="size-5 text-muted-foreground" />
          </div>
          <h2 className="mb-1.5 text-sm font-semibold">No variables yet</h2>
          <p className="mb-6 text-sm text-muted-foreground max-w-xs">
            Add your first encrypted variable. Values are encrypted in your browser before saving.
          </p>
          <Button size="sm" className="gap-1.5" onClick={() => setAddOpen(true)}>
            <PlusIcon className="size-3.5" />
            Add variable
          </Button>
        </div>
      ) : null}

      {/* Empty search/filter result */}
      {!loading && variables.length > 0 && visibleVariables.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-sm text-muted-foreground">No variables match your filter.</p>
          <button
            type="button"
            className="mt-2 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
            onClick={() => {
              setSearch("")
              setTypeFilter("all")
            }}
          >
            Clear filters
          </button>
        </div>
      ) : null}

      {/* Variable table */}
      {!loading && visibleVariables.length > 0 ? (
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent bg-muted/30">
                <TableHead className="h-9 text-xs w-64">Key</TableHead>
                <TableHead className="h-9 text-xs w-24">Type</TableHead>
                <TableHead className="h-9 text-xs">Value</TableHead>
                <TableHead className="h-9 text-xs">Tags</TableHead>
                <TableHead className="h-9 text-right w-36" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleVariables.map((variable) => (
                <VariableRow
                  key={variable.id}
                  variable={variable}
                  onUpdated={(updated) =>
                    setVariables((current) =>
                      current.map((v) => (v.id === updated.id ? updated : v))
                    )
                  }
                  onDeleted={(id) => {
                    setVariables((current) => current.filter((v) => v.id !== id))
                    toast.success("Variable deleted")
                  }}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}

      {/* Add variable sheet */}
      <AddVariableSheet
        projectId={projectId}
        open={addOpen}
        onOpenChange={setAddOpen}
        onCreated={(variable) => {
          setVariables((current) => [variable, ...current])
        }}
      />
    </>
  )
}
