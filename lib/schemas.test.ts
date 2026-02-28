import { describe, expect, it } from "vitest"

import { variableCreateSchema } from "@/lib/schemas"

describe("payload schemas", () => {
  it("rejects plaintext variable field", () => {
    const result = variableCreateSchema.safeParse({
      projectId: "fa334f55-8f1a-4217-acc2-4e0ca2f4ded8",
      key: "API_KEY",
      valueEncrypted: "iv:cipher",
      value: "plaintext",
      type: "secret",
    })

    expect(result.success).toBe(false)
  })

  it("accepts encrypted variable payload", () => {
    const result = variableCreateSchema.safeParse({
      projectId: "fa334f55-8f1a-4217-acc2-4e0ca2f4ded8",
      key: "API_KEY",
      valueEncrypted: "iv:cipher",
      type: "secret",
      tags: ["backend"],
    })

    expect(result.success).toBe(true)
  })
})
