import { NextResponse } from "next/server"

import { createClient } from "@/lib/supabase/server"

const ALLOWED_PROVIDERS = new Set(["google", "github"])

export async function GET(
  request: Request,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params

  if (!ALLOWED_PROVIDERS.has(provider)) {
    return NextResponse.json({ error: "Unsupported provider" }, { status: 400 })
  }

  const requestUrl = new URL(request.url)
  const origin = requestUrl.origin
  const next = requestUrl.searchParams.get("next") ?? "/dashboard"
  const safeNext = next.startsWith("/") ? next : "/dashboard"

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: provider as "google" | "github",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
    },
  })

  if (error || !data.url) {
    return NextResponse.redirect(
      new URL(`/?authError=${encodeURIComponent(error?.message ?? "OAuth start failed")}`, origin)
    )
  }

  return NextResponse.redirect(data.url)
}
