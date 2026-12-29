
import { describe, expect, it } from "vitest"
import { HTMLRenderer } from "../../src/core/renderers/html/html.js"
import { MarkdownParser } from "../../src/core/parsers/markdown/markdown.js"
import { createDocument } from "../../src/core/document/document.js"

const renderer = new HTMLRenderer()

describe("HTMLRenderer", () => {
  it("renders headings and paragraphs", async () => {
    const document = createDocument([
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

    expect(await renderer.render(document)).toBe(
      "<h1>Hello</h1>\n<p>World</p>"
    )
  })

  it("renders inline formatting", async () => {
    const document = createDocument([
      {
        type: "paragraph",
        children: [
          { type: "strong", children: [{ type: "text", value: "Bold" }] },
          { type: "text", value: " and " },
          { type: "emphasis", children: [{ type: "text", value: "italic" }] },
          { type: "inlineCode", value: "code" }
        ]
      }
    ])

    expect(await renderer.render(document)).toBe(
      "<p><strong>Bold</strong> and <em>italic</em><code>code</code></p>"
    )
  })

  it("renders links with escaped attributes", async () => {
    const document = createDocument([
      {
        type: "paragraph",
        children: [{
          type: "link",
          url: 'https://example.com/?a=1&b="2"',
          title: "Example",
          children: [{ type: "text", value: "Visit" }]
        }]
      }
    ])

    expect(await renderer.render(document)).toBe(
      '<p><a href="https://example.com/?a=1&amp;b=&quot;2&quot;" title="Example">Visit</a></p>'
    )
  })

  it("renders code blocks", async () => {
    const document = createDocument([
      {
        type: "codeBlock",
        language: "ts",
        value: "const x = 1"
      }
    ])

    expect(await renderer.render(document)).toBe(
      '<pre><code class="language-ts">const x = 1</code></pre>'
    )
  })

  it("renders ordered and unordered lists", async () => {
    const document = createDocument([
      {
        type: "list",
        ordered: false,
        children: [{
          type: "listItem",
          children: [{
            type: "paragraph",
            children: [{ type: "text", value: "One" }]
          }]
        }]
      },
      {
        type: "list",
        ordered: true,
        children: [{
          type: "listItem",
          children: [{
            type: "paragraph",
            children: [{ type: "text", value: "First" }]
          }]
        }]
      }
    ])

    expect(await renderer.render(document)).toBe(
      "<ul>\n<li><p>One</p></li>\n</ul>\n<ol>\n<li><p>First</p></li>\n</ol>"
    )
  })

  it("renders blockquotes and thematic breaks", async () => {
    const document = createDocument([
      {
        type: "quote",
        children: [{
          type: "paragraph",
          children: [{ type: "text", value: "Quoted" }]
        }]
      },
      { type: "thematicBreak" }
    ])

    expect(await renderer.render(document)).toBe(
      "<blockquote>\n<p>Quoted</p>\n</blockquote>\n<hr>"
    )
  })

  it("escapes HTML-sensitive characters", async () => {
    const document = createDocument([
      {
        type: "paragraph",
        children: [{
          type: "text",
          value: '<script>alert("x") & test</script>'
        }]
      }
    ])

    expect(await renderer.render(document)).toBe(
      '<p>&lt;script&gt;alert(&quot;x&quot;) &amp; test&lt;/script&gt;</p>'
    )
  })

  it("renders an empty document", async () => {
    expect(await renderer.render(createDocument())).toBe("")
  })

  it("renders Markdown through DICE IR", async () => {
    const parser = new MarkdownParser()
    const document = await parser.parse("# DICE\n\nA **document** engine.")
    const html = await renderer.render(document)

    expect(html).toBe(
      "<h1>DICE</h1>\n<p>A <strong>document</strong> engine.</p>"
    )
  })

  it("rejects executable URL schemes", async () => {
    const document = createDocument([{
      type: "paragraph",
      children: [{
        type: "link",
        url: "javascript:alert(1)",
        children: [{ type: "text", value: "Run" }]
      }]
    }])
    await expect(renderer.render(document)).rejects.toThrow("Unsafe URL scheme")
  })

  it("renders images, strikethrough and hard breaks", async () => {
    const document = createDocument([{
      type: "paragraph",
      children: [
        { type: "image", url: "/image.png", alt: "diagram" },
        { type: "delete", children: [{ type: "text", value: "removed" }] },
        { type: "hardBreak" }
      ]
    }])
    expect(await renderer.render(document)).toBe(
      '<p><img src="/image.png" alt="diagram"><del>removed</del><br></p>'
    )
  })

  it("rejects malformed IR before rendering", async () => {
    await expect(renderer.render({
      schema: "dice.document/v1",
      type: "document",
      children: [{ type: "heading", level: 9, children: [] }]
    } as never)).rejects.toThrow("Invalid DICE document")
  })
})
