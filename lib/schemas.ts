import { z } from "zod"

export const projectCreateSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(500).optional().or(z.literal("")),
})

export const variableTypeSchema = z.enum(["required", "optional", "secret"])

export const variableCreateSchema = z
  .object({
    projectId: z.uuid(),
    key: z.string().min(1).max(120),
    valueEncrypted: z.string().min(1),
    description: z.string().max(500).optional().or(z.literal("")),
    type: variableTypeSchema,
    tags: z.array(z.string().min(1).max(50)).max(20).optional(),
  })
  .strict()

export const variableUpdateSchema = z
  .object({
    key: z.string().min(1).max(120).optional(),
    valueEncrypted: z.string().min(1).optional(),
    description: z.string().max(500).optional().or(z.literal("")),
    type: variableTypeSchema.optional(),
    tags: z.array(z.string().min(1).max(50)).max(20).optional(),
  })
  .strict()
