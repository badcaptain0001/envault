import { NextResponse } from "next/server"

import { requireUser } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const user = await requireUser()
    const { projectId } = await params
    const supabase = await createClient()

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id,name")
      .eq("id", projectId)
      .eq("user_id", user.id)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const { data: variables, error } = await supabase
      .from("variables")
      .select("key,value_encrypted,type,tags,description")
      .eq("project_id", projectId)
      .eq("user_id", user.id)
      .order("key", { ascending: true })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      project,
      variables: variables ?? [],
      exportedAt: new Date().toISOString(),
    })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
