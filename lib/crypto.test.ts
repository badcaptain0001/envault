import { describe, expect, it } from "vitest"

import { decryptValue, encryptValue, generateSessionKey } from "@/lib/crypto"

describe("crypto helpers", () => {
  it("encrypts and decrypts values", async () => {
    const key = await generateSessionKey()
    const encrypted = await encryptValue("super-secret", key)
    const decrypted = await decryptValue(encrypted, key)

    expect(encrypted).toContain(":")
    expect(decrypted).toBe("super-secret")
  })

  it("fails decrypt with wrong key", async () => {
    const keyA = await generateSessionKey()
    const keyB = await generateSessionKey()

    const encrypted = await encryptValue("top-secret", keyA)

    await expect(decryptValue(encrypted, keyB)).rejects.toThrowError()
  })
})
