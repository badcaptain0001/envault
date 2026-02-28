export type Project = {
  id: string
  user_id: string
  name: string
  description: string | null
  created_at: string
  updated_at: string
}

export type VariableType = "required" | "optional" | "secret"

export type VariableCipher = {
  id: string
  project_id: string
  user_id: string
  key: string
  value_encrypted: string
  description: string | null
  type: VariableType
  tags: string[]
  created_at: string
  updated_at: string
}

export type VaultState = {
  isLocked: boolean
  derivedKey: CryptoKey | null
  autoLockMinutes: number
  lastActivityAt: number
}

export type ProjectWithCount = Project & {
  variable_count: number
}
