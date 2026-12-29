import { z } from "zod"

const text = z.object({
  type: z.literal("text"),
  value: z.string()
}).strict()

const inline: z.ZodTypeAny = z.lazy(() =>
  z.discriminatedUnion("type", [
    text,
    z.object({ type: z.literal("emphasis"), children: z.array(inline).min(1) }).strict(),
    z.object({ type: z.literal("strong"), children: z.array(inline).min(1) }).strict(),
    z.object({ type: z.literal("delete"), children: z.array(inline).min(1) }).strict(),
    z.object({
      type: z.literal("link"),
      url: z.string().min(1),
      title: z.string().optional(),
      children: z.array(inline).min(1)
    }).strict(),
    z.object({
      type: z.literal("image"),
      url: z.string().min(1),
      title: z.string().optional(),
      alt: z.string()
    }).strict(),
    z.object({ type: z.literal("inlineCode"), value: z.string() }).strict(),
    z.object({ type: z.literal("hardBreak") }).strict()
  ])
)

const block: z.ZodTypeAny = z.lazy(() =>
  z.discriminatedUnion("type", [
    z.object({
      type: z.literal("heading"),
      level: z.number().int().min(1).max(6),
      children: z.array(inline).min(1)
    }).strict(),
    z.object({ type: z.literal("paragraph"), children: z.array(inline).min(1) }).strict(),
    z.object({
      type: z.literal("codeBlock"),
      language: z.string().min(1).optional(),
      value: z.string()
    }).strict(),
    z.object({
      type: z.literal("list"),
      ordered: z.boolean(),
      start: z.number().int().positive().optional(),
      children: z.array(z.object({
        type: z.literal("listItem"),
        children: z.array(block).min(1)
      }).strict()).min(1)
    }).strict(),
    z.object({ type: z.literal("quote"), children: z.array(block).min(1) }).strict(),
    z.object({ type: z.literal("thematicBreak") }).strict()
  ])
)

export const documentSchema = z.object({
  schema: z.literal("dice.document/v1"),
  type: z.literal("document"),
  children: z.array(block)
}).strict()

