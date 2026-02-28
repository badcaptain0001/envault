import { NextResponse } from "next/server"

import { requireUser } from "@/lib/auth"
import { variableUpdateSchema } from "@/lib/schemas"
import { createClient } from "@/lib/supabase/server"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser()
    const { id: projectId } = await params
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("variables")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ variables: data ?? [] })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser()
    const body = await request.json()

    if ("value" in (body as Record<string, unknown>)) {
      return NextResponse.json(
        { error: "Plaintext values are not allowed" },
        { status: 400 }
      )
    }

    const parsed = variableUpdateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { id } = await params
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    }

    if (parsed.data.key !== undefined) updates.key = parsed.data.key
    if (parsed.data.valueEncrypted !== undefined) {
      updates.value_encrypted = parsed.data.valueEncrypted
    }
    if (parsed.data.description !== undefined) {
      updates.description = parsed.data.description || null
    }
    if (parsed.data.type !== undefined) updates.type = parsed.data.type
    if (parsed.data.tags !== undefined) updates.tags = parsed.data.tags

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("variables")
      .update(updates)
      .eq("id", id)
      .eq("user_id", user.id)
      .select("*")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ variable: data })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser()
    const { id } = await params
    const supabase = await createClient()

    const { error } = await supabase
      .from("variables")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
