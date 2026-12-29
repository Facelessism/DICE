import { describe, expect, it } from "vitest"
import type { Parser } from "../../src/core/contracts/parser.js"
import type { Processor } from "../../src/core/contracts/processor.js"
import type { Renderer } from "../../src/core/contracts/renderer.js"
import type { Plugin } from "../../src/core/contracts/plugin.js"
import type { Document } from "../../src/core/document/nodes.js"
import { createDocument } from "../../src/core/document/document.js"

describe("Core contracts", () => {
  it("defines a parser contract", async () => {
    const parser: Parser = {
      id: "test-parser",
      async parse() {
        return createDocument()
      }
    }

    expect(parser.id).toBe("test-parser")
    expect(await parser.parse("input")).toEqual(createDocument())
  })

  it("defines a processor contract", async () => {
    const processor: Processor = {
      id: "test-processor",
      async process(document: Document) {
        return document
      }
    }

    const document = createDocument()

    expect(processor.id).toBe("test-processor")
    expect(await processor.process(document)).toEqual(document)
  })

  it("defines a renderer contract", async () => {
    const renderer: Renderer = {
      id: "test-renderer",
      async render() {
        return "<p>Hello</p>"
      }
    }

    expect(renderer.id).toBe("test-renderer")
    expect(await renderer.render(createDocument())).toBe("<p>Hello</p>")
  })

  it("defines a plugin contract", () => {
    const plugin: Plugin = {
      id: "test-plugin",
      version: "1.0.0"
    }

    expect(plugin).toEqual({
      id: "test-plugin",
      version: "1.0.0"
    })
  })
})
