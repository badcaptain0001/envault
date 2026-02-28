import { redirect } from "next/navigation"

import { VaultShell } from "@/components/vault/vault-shell"
import { createClient } from "@/lib/supabase/server"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/")
  }

  return <VaultShell userId={user.id} email={user.email || ""}>{children}</VaultShell>
}
