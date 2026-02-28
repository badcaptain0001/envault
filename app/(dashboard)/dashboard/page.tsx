"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import {
  ArrowRightIcon,
  FolderPlusIcon,
  KeyRoundIcon,
  LayersIcon,
  MoreHorizontalIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { DeleteConfirmDialog } from "@/components/vault/delete-confirm-dialog"
import type { ProjectWithCount } from "@/types"

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString()
}

export default function DashboardPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [projects, setProjects] = useState<ProjectWithCount[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [creating, setCreating] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<ProjectWithCount | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadProjects = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/projects", { cache: "no-store" })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || "Unable to load projects")
      setProjects(payload.projects)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load projects")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [])

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setCreateOpen(true)
      router.replace("/dashboard")
    }
  }, [searchParams, router])

  const createProject = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setCreating(true)
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || "Project creation failed")
      setProjects((current) => [payload.project, ...current])
      setName("")
      setDescription("")
      setCreateOpen(false)
      toast.success(`"${payload.project.name}" created`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Creation failed")
    } finally {
      setCreating(false)
    }
  }

  const handleDeleteProject = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/projects/${deleteTarget.id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        const payload = await response.json()
        throw new Error(payload.error || "Delete failed")
      }
      setProjects((current) => current.filter((p) => p.id !== deleteTarget.id))
      toast.success(`"${deleteTarget.name}" deleted`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed")
    } finally {
      setIsDeleting(false)
      setDeleteTarget(null)
    }
  }

  return (
    <>
      {/* Page header */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-4 mb-1">
          <h1 className="text-xl font-semibold tracking-tight">Projects</h1>
          <Button onClick={() => setCreateOpen(true)} size="sm" className="gap-1.5 h-8">
            <FolderPlusIcon className="size-3.5" />
            New project
          </Button>
        </div>
        {!loading ? (
          <p className="text-sm text-muted-foreground">
            {projects.length === 0
              ? "No projects yet"
              : `${projects.length} ${projects.length === 1 ? "project" : "projects"}`}
          </p>
        ) : null}
      </div>

      {/* Error */}
      {error ? (
        <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      ) : null}

      {/* Loading skeletons */}
      {loading ? (
        <div className="rounded-lg border divide-y overflow-hidden">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3.5">
              <Skeleton className="size-8 rounded-md shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
      ) : null}

      {/* Empty state */}
      {!loading && projects.length === 0 && !error ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted">
            <LayersIcon className="size-5 text-muted-foreground" />
          </div>
          <h2 className="mb-1.5 text-sm font-semibold">No projects yet</h2>
          <p className="mb-6 text-sm text-muted-foreground max-w-xs">
            Projects hold your encrypted environment variables. Create one to get started.
          </p>
          <Button onClick={() => setCreateOpen(true)} size="sm" className="gap-1.5">
            <FolderPlusIcon className="size-3.5" />
            Create project
          </Button>
        </div>
      ) : null}

      {/* Project list */}
      {!loading && projects.length > 0 ? (
        <div className="rounded-lg border overflow-hidden">
          {projects.map((project, idx) => (
            <div
              key={project.id}
              className={`group relative flex items-center gap-3 px-4 py-3.5 hover:bg-muted/40 transition-colors ${
                idx < projects.length - 1 ? "border-b" : ""
              }`}
            >
              {/* Project icon */}
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <KeyRoundIcon className="size-3.5" />
              </div>

              {/* Project info */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/${project.id}`}
                    className="text-sm font-medium hover:underline underline-offset-4 truncate"
                  >
                    {project.name}
                  </Link>
                  <span className="shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] text-muted-foreground tabular-nums">
                    {project.variable_count} {project.variable_count === 1 ? "var" : "vars"}
                  </span>
                </div>
                {project.description ? (
                  <p className="mt-0.5 text-xs text-muted-foreground truncate">
                    {project.description}
                  </p>
                ) : null}
              </div>

              {/* Right side */}
              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden sm:block text-xs text-muted-foreground">
                  {formatRelativeTime(project.updated_at)}
                </span>

                {/* Open button — shown on hover */}
                <Link
                  href={`/dashboard/${project.id}`}
                  className="hidden group-hover:flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Open
                  <ArrowRightIcon className="size-3" />
                </Link>

                {/* Actions dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="h-7 w-7 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Project actions"
                    >
                      <MoreHorizontalIcon className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/${project.id}`}>Open vault</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/${project.id}/export`}>Export .env</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => setDeleteTarget(project)}
                    >
                      <Trash2Icon className="size-3.5 mr-1.5" />
                      Delete project
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Create project dialog */}
      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          if (!open) {
            setName("")
            setDescription("")
          }
          setCreateOpen(open)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New project</DialogTitle>
            <DialogDescription>
              Group your encrypted environment variables by project or environment.
            </DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={createProject}>
            <div className="grid gap-2">
              <Label htmlFor="project-name">Project name</Label>
              <Input
                id="project-name"
                placeholder="my-saas-app"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="project-description">
                Description{" "}
                <span className="text-muted-foreground font-normal">(optional)</span>
              </Label>
              <Textarea
                id="project-description"
                placeholder="Production API config"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="resize-none"
                rows={2}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={creating} className="w-full">
                {creating ? "Creating..." : "Create project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title={`Delete "${deleteTarget?.name}"?`}
        description="This will permanently delete the project and all its encrypted variables. This action cannot be undone."
        onConfirm={handleDeleteProject}
        isDeleting={isDeleting}
      />
    </>
  )
}
