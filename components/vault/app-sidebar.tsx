"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  FolderIcon,
  KeyRoundIcon,
  LockIcon,
  LogOutIcon,
  PlusIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UnlockIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { DeleteConfirmDialog } from "@/components/vault/delete-confirm-dialog"
import { cn } from "@/lib/utils"
import { useVaultStore } from "@/lib/vault-store"
import type { ProjectWithCount } from "@/types"

type AppSidebarProps = {
  email: string
  projects: ProjectWithCount[]
  onNewProject: () => void
  onDeleteProject: (projectId: string) => void
  onLockVault: () => void
  onSignOut: () => void
}

function getInitials(email: string) {
  const name = email.split("@")[0]
  return name.slice(0, 2).toUpperCase()
}

export function AppSidebar({
  email,
  projects,
  onNewProject,
  onDeleteProject,
  onLockVault,
  onSignOut,
}: AppSidebarProps) {
  const pathname = usePathname()
  const isLocked = useVaultStore((state) => state.isLocked)
  const [deleteTarget, setDeleteTarget] = useState<ProjectWithCount | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null)

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/projects/${deleteTarget.id}`, {
        method: "DELETE",
      })
      if (response.ok) {
        onDeleteProject(deleteTarget.id)
      }
    } finally {
      setIsDeleting(false)
      setDeleteTarget(null)
    }
  }

  return (
    <>
      <aside className="flex h-full w-60 flex-col bg-sidebar border-r border-border/60">

        {/* Header — brand */}
        <div className="flex h-14 items-center gap-2.5 px-4 border-b border-border/60 shrink-0">
          <div className="flex size-7 items-center justify-center rounded-md bg-emerald-600 shrink-0">
            <ShieldCheckIcon className="size-3.5 text-white" />
          </div>
          <span className="font-semibold tracking-tight text-sm">ENVCRYPT</span>
          <div className="ml-auto">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                isLocked
                  ? "bg-destructive/10 text-destructive"
                  : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              )}
            >
              {isLocked ? (
                <LockIcon className="size-2.5" />
              ) : (
                <UnlockIcon className="size-2.5" />
              )}
              {isLocked ? "Locked" : "Unlocked"}
            </span>
          </div>
        </div>

        {/* Nav */}
        <ScrollArea className="flex-1 px-2 py-3">

          {/* Projects section */}
          <div className="mb-1 flex items-center justify-between px-2">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">
              Projects
            </span>
            <button
              onClick={onNewProject}
              className="flex size-4 items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              title="New project"
              type="button"
            >
              <PlusIcon className="size-3" />
            </button>
          </div>

          <div className="space-y-0.5 mb-4">
            {projects.length === 0 ? (
              <button
                type="button"
                onClick={onNewProject}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
              >
                <PlusIcon className="size-3.5" />
                New project
              </button>
            ) : null}

            {projects.map((project) => {
              const isActive =
                pathname === `/dashboard/${project.id}` ||
                pathname.startsWith(`/dashboard/${project.id}/`)
              const isHovered = hoveredProjectId === project.id

              return (
                <div
                  key={project.id}
                  className="group relative flex items-center"
                  onMouseEnter={() => setHoveredProjectId(project.id)}
                  onMouseLeave={() => setHoveredProjectId(null)}
                >
                  <Link
                    href={`/dashboard/${project.id}`}
                    className={cn(
                      "flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors min-w-0 pr-7",
                      isActive
                        ? "bg-accent text-accent-foreground font-medium"
                        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                    )}
                  >
                    <FolderIcon
                      className={cn(
                        "size-3.5 shrink-0",
                        isActive ? "text-foreground" : "text-muted-foreground"
                      )}
                    />
                    <span className="truncate text-xs">{project.name}</span>
                    <span
                      className={cn(
                        "ml-auto shrink-0 text-[10px] tabular-nums",
                        isActive ? "text-muted-foreground" : "text-muted-foreground/60"
                      )}
                    >
                      {project.variable_count}
                    </span>
                  </Link>

                  {/* Delete button — appears on hover */}
                  {isHovered ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        setDeleteTarget(project)
                      }}
                      className="absolute right-1 flex size-5 items-center justify-center rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title={`Delete ${project.name}`}
                    >
                      <span className="text-sm leading-none">×</span>
                    </button>
                  ) : null}
                </div>
              )
            })}
          </div>

          {/* Workspace section */}
          <div className="mb-1 px-2">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">
              Workspace
            </span>
          </div>

          <div className="space-y-0.5">
            <Link
              href="/dashboard"
              className={cn(
                "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors",
                pathname === "/dashboard"
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              )}
            >
              <KeyRoundIcon className="size-3.5 shrink-0" />
              All projects
            </Link>

            <Link
              href="/settings"
              className={cn(
                "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors",
                pathname === "/settings"
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              )}
            >
              <SettingsIcon className="size-3.5 shrink-0" />
              Settings
            </Link>
          </div>
        </ScrollArea>

        {/* Footer — user account */}
        <div className="border-t border-border/60 p-3 shrink-0">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground select-none">
              {getInitials(email)}
            </div>
            <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground" title={email}>
              {email}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 justify-start gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
              onClick={onLockVault}
            >
              <LockIcon className="size-3.5 shrink-0" />
              Lock
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="h-7 justify-start gap-1.5 px-2 text-xs text-destructive/70 hover:text-destructive hover:bg-destructive/10"
              onClick={onSignOut}
            >
              <LogOutIcon className="size-3.5 shrink-0" />
              Sign out
            </Button>
          </div>
        </div>
      </aside>

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title={`Delete "${deleteTarget?.name}"?`}
        description="This will permanently delete the project and all its encrypted variables. This action cannot be undone."
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </>
  )
}
