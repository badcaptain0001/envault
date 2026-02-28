"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { ArrowLeftIcon, ShieldCheckIcon } from "lucide-react"

import { ExportModal } from "@/components/vault/export-modal"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { ProjectWithCount } from "@/types"

export default function ExportPage() {
  const params = useParams<{ projectId: string }>()
  const projectId = params.projectId
  const [project, setProject] = useState<ProjectWithCount | null>(null)

  useEffect(() => {
    fetch("/api/projects", { cache: "no-store" })
      .then((r) => r.json())
      .then((payload) => {
        setProject(
          (payload.projects as ProjectWithCount[]).find((p) => p.id === projectId) || null
        )
      })
      .catch(() => setProject(null))
  }, [projectId])

  return (
    <>
      <div className="mb-6 flex items-center gap-3">
        <Button asChild size="sm" variant="ghost" className="gap-2">
          <Link href={`/dashboard/${projectId}`}>
            <ArrowLeftIcon className="size-4" />
            Back to vault
          </Link>
        </Button>
      </div>

      <div className="max-w-xl space-y-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Export .env</h1>
          {project ? (
            <p className="text-sm text-muted-foreground">
              {project.name} · {project.variable_count}{" "}
              {project.variable_count === 1 ? "variable" : "variables"}
            </p>
          ) : null}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Generate .env file</CardTitle>
            <CardDescription>
              Ciphertext is fetched from the server and decrypted entirely inside your
              browser. The plaintext is never sent anywhere — only the downloaded file
              touches disk.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 dark:border-emerald-900 dark:bg-emerald-950/30">
              <p className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
                <ShieldCheckIcon className="size-3.5 shrink-0" />
                Decryption happens in browser memory only. Delete the file after use.
              </p>
            </div>
            <ExportModal
              projectId={projectId}
              projectName={project?.name || "project-env"}
            />
          </CardContent>
        </Card>
      </div>
    </>
  )
}
