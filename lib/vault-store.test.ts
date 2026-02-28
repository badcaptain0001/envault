import { beforeEach, describe, expect, it } from "vitest"

import { generateSessionKey } from "@/lib/crypto"
import { useVaultStore } from "@/lib/vault-store"

describe("vault store", () => {
  beforeEach(() => {
    useVaultStore.setState({
      derivedKey: null,
      isLocked: true,
      lastActivityAt: Date.now(),
      autoLockMinutes: 15,
    })
  })

  it("unlocks and locks vault", async () => {
    const key = await generateSessionKey()
    useVaultStore.getState().setDerivedKey(key)

    expect(useVaultStore.getState().isLocked).toBe(false)
    expect(useVaultStore.getState().derivedKey).toBeTruthy()

    useVaultStore.getState().lockVault()

    expect(useVaultStore.getState().isLocked).toBe(true)
    expect(useVaultStore.getState().derivedKey).toBeNull()
  })

  it("clamps auto-lock minutes", () => {
    useVaultStore.getState().setAutoLockMinutes(0)
    expect(useVaultStore.getState().autoLockMinutes).toBe(1)

    useVaultStore.getState().setAutoLockMinutes(999)
    expect(useVaultStore.getState().autoLockMinutes).toBe(120)
  })
})
