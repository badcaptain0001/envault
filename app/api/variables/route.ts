import { NextResponse } from "next/server"

import { requireUser } from "@/lib/auth"
import { variableCreateSchema } from "@/lib/schemas"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const user = await requireUser()
    const body = await request.json()

    if ("value" in (body as Record<string, unknown>)) {
      return NextResponse.json(
        { error: "Plaintext values are not allowed" },
        { status: 400 }
      )
    }

    const parsed = variableCreateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", parsed.data.projectId)
      .eq("user_id", user.id)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const { data, error } = await supabase
      .from("variables")
      .insert({
        project_id: parsed.data.projectId,
        user_id: user.id,
        key: parsed.data.key,
        value_encrypted: parsed.data.valueEncrypted,
        description: parsed.data.description || null,
        type: parsed.data.type,
        tags: parsed.data.tags ?? [],
      })
      .select("*")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ variable: data }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
