import { describe, expect, it } from "vitest"
import type { Parser } from "../../src/core/contracts/parser.js"
import type { Processor } from "../../src/core/contracts/processor.js"
import type { Renderer } from "../../src/core/contracts/renderer.js"
import { createDocument } from "../../src/core/document/document.js"
import { PipelineError } from "../../src/core/pipeline/errors.js"
import { createPipeline } from "../../src/core/pipeline/pipeline.js"

const document = createDocument([
  {
    type: "paragraph",
    children: [{ type: "text", value: "Hello" }]
  }
])

describe("Pipeline", () => {
  it("runs parser, processors, and renderer in order", async () => {
    const calls: string[] = []

    const parser: Parser = {
      id: "parser",
      async parse() {
        calls.push("parser")
        return document
      }
    }

    const firstProcessor: Processor = {
      id: "first",
      async process(input) {
        calls.push("first")
        return input
      }
    }

    const secondProcessor: Processor = {
      id: "second",
      async process(input) {
        calls.push("second")
        return input
      }
    }

    const renderer: Renderer = {
      id: "renderer",
      async render() {
        calls.push("renderer")
        return "output"
      }
    }

    const pipeline = createPipeline({
      parser,
      processors: [firstProcessor, secondProcessor],
      renderer
    })

    expect(await pipeline.run("input")).toBe("output")
    expect(calls).toEqual([
      "parser",
      "first",
      "second",
      "renderer"
    ])
  })

  it("runs without processors", async () => {
    const parser: Parser = {
      id: "parser",
      async parse() {
        return document
      }
    }

    const renderer: Renderer = {
      id: "renderer",
      async render() {
        return "output"
      }
    }

    const pipeline = createPipeline({ parser, renderer })

    expect(await pipeline.run("input")).toBe("output")
  })

  it("passes each processor output to the next processor", async () => {
    const parser: Parser = {
      id: "parser",
      async parse() {
        return createDocument()
      }
    }

    const first: Processor = {
      id: "first",
      async process(input) {
        return createDocument([
          {
            type: "paragraph",
            children: [{ type: "text", value: "processed" }]
          }
        ])
      }
    }

    const second: Processor = {
      id: "second",
      async process(input) {
        expect(input.children).toHaveLength(1)
        return input
      }
    }

    const renderer: Renderer = {
      id: "renderer",
      async render(input) {
        return input.children[0]?.type ?? "empty"
      }
    }

    const pipeline = createPipeline({
      parser,
      processors: [first, second],
      renderer
    })

    expect(await pipeline.run("input")).toBe("paragraph")
  })

  it("wraps parser failures", async () => {
    const parser: Parser = {
      id: "markdown",
      async parse() {
        throw new Error("invalid input")
      }
    }

    const renderer: Renderer = {
      id: "renderer",
      async render() {
        return "output"
      }
    }

    const pipeline = createPipeline({ parser, renderer })

    await expect(pipeline.run("input")).rejects.toMatchObject({
      name: "PipelineError",
      message: 'Parser "markdown" failed'
    })
  })

  it("wraps processor failures", async () => {
    const parser: Parser = {
      id: "parser",
      async parse() {
        return document
      }
    }

    const processor: Processor = {
      id: "normalizer",
      async process() {
        throw new Error("processing failed")
      }
    }

    const renderer: Renderer = {
      id: "renderer",
      async render() {
        return "output"
      }
    }

    const pipeline = createPipeline({
      parser,
      processors: [processor],
      renderer
    })

    await expect(pipeline.run("input")).rejects.toMatchObject({
      name: "PipelineError",
      message: 'Processor "normalizer" failed'
    })
  })

  it("wraps renderer failures", async () => {
    const parser: Parser = {
      id: "parser",
      async parse() {
        return document
      }
    }

    const renderer: Renderer = {
      id: "html",
      async render() {
        throw new Error("render failed")
      }
    }

    const pipeline = createPipeline({ parser, renderer })

    await expect(pipeline.run("input")).rejects.toMatchObject({
      name: "PipelineError",
      message: 'Renderer "html" failed'
    })
  })

  it("preserves the original error as cause", async () => {
    const cause = new Error("original")

    const parser: Parser = {
      id: "parser",
      async parse() {
        throw cause
      }
    }

    const renderer: Renderer = {
      id: "renderer",
      async render() {
        return "output"
      }
    }

    const pipeline = createPipeline({ parser, renderer })

    try {
      await pipeline.run("input")
      expect.fail("Expected pipeline to throw")
    } catch (error) {
      expect(error).toBeInstanceOf(PipelineError)
      expect((error as PipelineError).cause).toBe(cause)
    }
  })

  it("rejects invalid parser output", async () => {
    const parser: Parser = {
      id: "broken-parser",
      async parse() {
        return { schema: "wrong", type: "document", children: [] } as never
      }
    }
    const renderer: Renderer = {
      id: "renderer",
      async render() { return "output" }
    }
    await expect(createPipeline({ parser, renderer }).run("input"))
      .rejects.toThrow("Invalid DICE document after parser")
  })

  it("rejects invalid processor output", async () => {
    const parser: Parser = {
      id: "parser",
      async parse() { return document }
    }
    const processor: Processor = {
      id: "broken-processor",
      async process() { return { schema: "wrong" } as never }
    }
    const renderer: Renderer = {
      id: "renderer",
      async render() { return "output" }
    }
    await expect(createPipeline({ parser, processors: [processor], renderer }).run("input"))
      .rejects.toThrow("Invalid DICE document after processor")
  })
})
