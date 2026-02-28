"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Project } from "@/types"

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [creating, setCreating] = useState(false)

  const loadProjects = async () => {
    setLoading(true)
    const response = await fetch("/api/projects", { cache: "no-store" })
    const payload = await response.json()

    if (!response.ok) {
      setError(payload.error || "Unable to load projects")
      setLoading(false)
      return
    }

    setProjects(payload.projects)
    setError(null)
    setLoading(false)
  }

  useEffect(() => {
    loadProjects().catch(() => {
      setError("Unable to load projects")
      setLoading(false)
    })
  }, [])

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

      if (!response.ok) {
        throw new Error(payload.error || "Project creation failed")
      }

      setProjects((current) => [payload.project, ...current])
      setName("")
      setDescription("")
      setError(null)
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Creation failed")
    } finally {
      setCreating(false)
    }
  }

  const deleteProject = async (projectId: string) => {
    const response = await fetch(`/api/projects/${projectId}`, {
      method: "DELETE",
    })
    if (!response.ok) {
      const payload = await response.json()
      setError(payload.error || "Delete failed")
      return
    }

    setProjects((current) => current.filter((project) => project.id !== projectId))
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create project</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={createProject}>
            <div className="grid gap-2">
              <Label htmlFor="project-name">Project name</Label>
              <Input
                id="project-name"
                placeholder="my-saas-app"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="project-description">Description</Label>
              <Textarea
                id="project-description"
                placeholder="Production config for API"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>
            <Button type="submit" disabled={creating}>
              {creating ? "Creating..." : "Create project"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Projects</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {!loading && projects.length === 0 ? (
            <p className="text-sm text-muted-foreground">No projects yet.</p>
          ) : null}
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between gap-3 rounded-md border p-3 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-medium">{project.name}</p>
                {project.description ? (
                  <p className="text-sm text-muted-foreground">{project.description}</p>
                ) : null}
              </div>
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link href={`/dashboard/${project.id}`}>Open vault</Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/dashboard/${project.id}/export`}>Export</Link>
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => deleteProject(project.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
