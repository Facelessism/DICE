import { describe, expect, it } from "vitest"
import { createDocument } from "../../src/core/document/document.js"
import { documentSchema } from "../../src/core/document/schema.js"

const validDocument = createDocument([
  {
    type: "heading",
    level: 1,
    children: [{ type: "text", value: "Hello" }]
  },
  {
    type: "paragraph",
    children: [{ type: "text", value: "World" }]
  }
])

describe("Document IR", () => {
  it("creates an empty document", () => {
    expect(createDocument()).toEqual({
      schema: "dice.document/v1",
      type: "document",
      children: []
    })
  })

  it("validates a valid document", () => {
    expect(documentSchema.safeParse(validDocument).success).toBe(true)
  })

  it("rejects an invalid schema version", () => {
    expect(documentSchema.safeParse({
      schema: "dice.document/v2",
      type: "document",
      children: []
    }).success).toBe(false)
  })

  it("rejects unknown document properties", () => {
    expect(documentSchema.safeParse({
      ...validDocument,
      metadata: {}
    }).success).toBe(false)
  })

  it("rejects empty block children", () => {
    expect(documentSchema.safeParse(createDocument([
      { type: "paragraph", children: [] }
    ])).success).toBe(false)
  })

  it("rejects invalid heading levels", () => {
    expect(documentSchema.safeParse({
      schema: "dice.document/v1",
      type: "document",
      children: [
        {
          type: "heading",
          level: 7,
          children: [{ type: "text", value: "Invalid" }]
        }
      ]
    }).success).toBe(false)
  })

  it("rejects empty links", () => {
    expect(documentSchema.safeParse(createDocument([
      {
        type: "paragraph",
        children: [{
          type: "link",
          url: "",
          children: [{ type: "text", value: "Link" }]
        }]
      }
    ])).success).toBe(false)
  })

  it("survives JSON serialization", () => {
    const restored = JSON.parse(JSON.stringify(validDocument))

    expect(documentSchema.safeParse(restored).success).toBe(true)
    expect(restored).toEqual(validDocument)
  })
})
