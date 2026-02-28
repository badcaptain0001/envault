"use client"

import { useMemo } from "react"
import { GithubIcon } from "lucide-react"

export function OAuthButtons() {
  const nextParam = useMemo(() => {
    if (typeof window === "undefined") {
      return ""
    }

    const params = new URLSearchParams(window.location.search)
    const redirectedFrom = params.get("redirectedFrom")
    if (redirectedFrom && redirectedFrom.startsWith("/")) {
      return `?next=${encodeURIComponent(redirectedFrom)}`
    }
    return ""
  }, [])

  const googleUrl = `/auth/start/google${nextParam}`
  const githubUrl = `/auth/start/github${nextParam}`

  return (
    <div className="space-y-3">
      <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
        <a
          href={googleUrl}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          Continue with Google
        </a>

        <a
          href={githubUrl}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          <GithubIcon className="mr-2 size-4" />
          Continue with GitHub
        </a>
      </div>

      <p className="text-xs text-slate-500">
        Browser-side encryption · No standalone app password
      </p>
    </div>
  )
}
