import { NextResponse } from "next/server"

import { requireUser } from "@/lib/auth"
import { projectCreateSchema } from "@/lib/schemas"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const user = await requireUser()
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("projects")
      .select("*, variables(count)")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const projects = (data ?? []).map((row) => ({
      id: row.id,
      user_id: row.user_id,
      name: row.name,
      description: row.description,
      created_at: row.created_at,
      updated_at: row.updated_at,
      variable_count:
        Array.isArray(row.variables) && row.variables.length > 0
          ? (row.variables[0] as { count: number }).count
          : 0,
    }))

    return NextResponse.json({ projects })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser()
    const body = await request.json()
    const parsed = projectCreateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        name: parsed.data.name,
        description: parsed.data.description || null,
      })
      .select("*")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ project: { ...data, variable_count: 0 } }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
