import { z } from "zod"

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
})

const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
})

function throwEnvError(scope: "public" | "server", error: z.ZodError): never {
  const details = error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ")

  throw new Error(
    `Invalid ${scope} env configuration. ${details}. ` +
      "Create .env.local from .env.example and set your Supabase values."
  )
}

const publicEnvInput = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
}

const parsedPublic = publicEnvSchema.safeParse(publicEnvInput)
if (!parsedPublic.success) {
  throwEnvError("public", parsedPublic.error)
}

export const publicEnv = parsedPublic.data

const serverEnvInput = {
  ...publicEnvInput,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
}

const parsedServer = serverEnvSchema.safeParse(serverEnvInput)
if (!parsedServer.success) {
  throwEnvError("server", parsedServer.error)
}

export const serverEnv = parsedServer.data
