"use client"

import Link from "next/link"
import { KeyRoundIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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

type ProjectCardProps = {
  project: ProjectWithCount
  onDelete: (project: ProjectWithCount) => void
}

export function ProjectCard({ project, onDelete }: ProjectCardProps) {
  return (
    <Card className="group flex flex-col transition-shadow hover:shadow-md">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="truncate text-base">{project.name}</CardTitle>
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() => onDelete(project)}
            aria-label={`Delete ${project.name}`}
            className="shrink-0 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-opacity"
          >
            <Trash2Icon className="size-4" />
          </Button>
        </div>
        {project.description ? (
          <CardDescription className="line-clamp-2 text-xs">
            {project.description}
          </CardDescription>
        ) : null}
      </CardHeader>

      <CardContent className="flex-1 pb-3">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <KeyRoundIcon className="size-3.5" />
            {project.variable_count}{" "}
            {project.variable_count === 1 ? "variable" : "variables"}
          </span>
          <span>·</span>
          <span>Updated {formatRelativeTime(project.updated_at)}</span>
        </div>
      </CardContent>

      <CardFooter className="flex gap-2 pt-0">
        <Button asChild size="sm" className="flex-1">
          <Link href={`/dashboard/${project.id}`}>Open vault</Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href={`/dashboard/${project.id}/export`}>Export</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
