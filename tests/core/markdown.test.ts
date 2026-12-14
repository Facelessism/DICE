import { describe, expect, it } from "vitest"
import { MarkdownParser } from "../../src/core/parsers/markdown/markdown"
import { documentSchema } from "../../src/core/document/schema"

const parser = new MarkdownParser()

describe("MarkdownParser", () => {
  it("parses headings and paragraphs", async () => {
    const document = await parser.parse("# Hello\n\nWorld")

    expect(document).toEqual({
      schema: "dice.document/v1",
      type: "document",
      children: [
        {
          type: "heading",
          level: 1,
          children: [{ type: "text", value: "Hello" }]
        },
        {
          type: "paragraph",
          children: [{ type: "text", value: "World" }]
        }
      ]
    })
  })

  it("parses inline formatting", async () => {
    const document = await parser.parse("**bold** and *italic* with `code`")

    expect(document.children[0]).toEqual({
      type: "paragraph",
      children: [
        {
          type: "strong",
          children: [{ type: "text", value: "bold" }]
        },
        {
          type: "text",
          value: " and "
        },
        {
          type: "emphasis",
          children: [{ type: "text", value: "italic" }]
        },
        {
          type: "text",
          value: " with "
        },
        {
          type: "inlineCode",
          value: "code"
        }
      ]
    })
  })

  it("parses links", async () => {
    const document = await parser.parse("[DICE](https://example.com)")

    expect(document.children[0]).toEqual({
      type: "paragraph",
      children: [{
        type: "link",
        url: "https://example.com",
        children: [{ type: "text", value: "DICE" }]
      }]
    })
  })

  it("parses code blocks", async () => {
    const document = await parser.parse("```ts\nconst x = 1\n```")

    expect(document.children[0]).toEqual({
      type: "codeBlock",
      language: "ts",
      value: "const x = 1"
    })
  })

  it("parses lists", async () => {
    const document = await parser.parse("- One\n- Two\n\n1. First\n2. Second")

    expect(document.children).toHaveLength(2)

    expect(document.children[0]).toEqual({
      type: "list",
      ordered: false,
      children: [
        {
          type: "listItem",
          children: [{
            type: "paragraph",
            children: [{ type: "text", value: "One" }]
          }]
        },
        {
          type: "listItem",
          children: [{
            type: "paragraph",
            children: [{ type: "text", value: "Two" }]
          }]
        }
      ]
    })

    expect(document.children[1]).toEqual({
      type: "list",
      ordered: true,
      children: [
        {
          type: "listItem",
          children: [{
            type: "paragraph",
            children: [{ type: "text", value: "First" }]
          }]
        },
        {
          type: "listItem",
          children: [{
            type: "paragraph",
            children: [{ type: "text", value: "Second" }]
          }]
        }
      ]
    })
  })

  it("parses blockquotes and thematic breaks", async () => {
    const document = await parser.parse("> Hello\n\n---")

    expect(document.children).toEqual([
      {
        type: "quote",
        children: [{
          type: "paragraph",
          children: [{ type: "text", value: "Hello" }]
        }]
      },
      {
        type: "thematicBreak"
      }
    ])
  })

  it("handles empty input", async () => {
    expect(await parser.parse("")).toEqual({
      schema: "dice.document/v1",
      type: "document",
      children: []
    })
  })

  it("produces valid DICE IR", async () => {
    const document = await parser.parse(
      "# DICE\n\nA **document** engine with [plugins](https://example.com)."
    )

    expect(documentSchema.safeParse(document).success).toBe(true)
  })
})
