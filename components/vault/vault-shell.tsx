"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { MenuIcon, ShieldCheckIcon } from "lucide-react"
import { toast } from "sonner"

import { AppSidebar } from "@/components/vault/app-sidebar"
import { AutoLockTimer } from "@/components/auto-lock-timer"
import { Button } from "@/components/ui/button"
import { MasterPasswordModal } from "@/components/vault/master-password-modal"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { createClient } from "@/lib/supabase/client"
import { useVaultStore } from "@/lib/vault-store"
import type { ProjectWithCount } from "@/types"

type VaultShellProps = {
  userId: string
  email: string
  children: React.ReactNode
}

export function VaultShell({ userId, email, children }: VaultShellProps) {
  const router = useRouter()
  const lockVault = useVaultStore((state) => state.lockVault)
  const setEmail = useVaultStore((state) => state.setEmail)

  const [projects, setProjects] = useState<ProjectWithCount[]>([])
  const [mobileOpen, setMobileOpen] = useState(false)

  const loadProjects = useCallback(async () => {
    try {
      const response = await fetch("/api/projects", { cache: "no-store" })
      const payload = await response.json()
      if (response.ok) {
        setProjects(payload.projects ?? [])
      }
    } catch {
      // sidebar silently fails — pages will show their own errors
    }
  }, [])

  useEffect(() => {
    setEmail(email)
  }, [email, setEmail])

  useEffect(() => {
    loadProjects() // eslint-disable-line react-hooks/set-state-in-effect
  }, [loadProjects])

  const handleNewProject = () => {
    // Navigate to dashboard and signal it to open the create dialog
    router.push("/dashboard?new=1")
    setMobileOpen(false)
  }

  const handleDeleteProject = (projectId: string) => {
    setProjects((current) => current.filter((p) => p.id !== projectId))
    router.push("/dashboard")
    toast.success("Project deleted")
  }

  const handleLockVault = () => {
    lockVault()
    setMobileOpen(false)
  }

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    lockVault()
    router.push("/")
    router.refresh()
  }

  const sidebarProps = {
    email,
    projects,
    onNewProject: handleNewProject,
    onDeleteProject: handleDeleteProject,
    onLockVault: handleLockVault,
    onSignOut: handleSignOut,
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AutoLockTimer />
      <MasterPasswordModal userId={userId} />

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:shrink-0">
        <AppSidebar {...sidebarProps} />
      </div>

      {/* Mobile sidebar (Sheet) */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0 w-60">
          <AppSidebar {...sidebarProps} />
        </SheetContent>
      </Sheet>

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="flex h-14 items-center gap-3 border-b bg-background px-4 lg:hidden shrink-0">
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="h-8 w-8"
          >
            <MenuIcon className="size-4" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="flex size-5 items-center justify-center rounded bg-emerald-600">
              <ShieldCheckIcon className="size-3 text-white" />
            </div>
            <span className="text-sm font-semibold tracking-tight">ENVCRYPT</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
