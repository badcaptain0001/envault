"use client"

import { useState } from "react"
import { GithubIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

export function OAuthButtons() {
  const [loadingProvider, setLoadingProvider] = useState<
    "google" | "github" | null
  >(null)

  const signIn = async (provider: "google" | "github") => {
    setLoadingProvider(provider)
    const supabase = createClient()

    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    setLoadingProvider(null)
  }

  return (
    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
      <Button
        className="w-full sm:w-auto"
        disabled={loadingProvider !== null}
        onClick={() => signIn("google")}
      >
        {loadingProvider === "google" ? "Redirecting..." : "Login with Google"}
      </Button>
      <Button
        variant="outline"
        className="w-full sm:w-auto"
        disabled={loadingProvider !== null}
        onClick={() => signIn("github")}
      >
        <GithubIcon className="mr-2 size-4" />
        {loadingProvider === "github" ? "Redirecting..." : "Login with GitHub"}
      </Button>
    </div>
  )
}
