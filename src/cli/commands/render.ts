import { readFile, writeFile } from "node:fs/promises"
import { MarkdownParser } from "../../core/parsers/markdown/markdown.js"
import { HTMLRenderer } from "../../core/renderers/html/html.js"
import { createPipeline } from "../../core/pipeline/pipeline.js"
import { CLIError } from "../errors.js"

export async function runRender(args: string[]): Promise<void> {
  const file = args[0]
  if (!file || file.startsWith("-")) {
    throw new CLIError("Usage: dice render <file> [--format html] [--output <file>]")
  }

  let outputFile: string | undefined
  let format = "html"
  for (let i = 1; i < args.length; i++) {
    const arg = args[i]
    if (arg === "--output" || arg === "-o") {
      const next = args[++i]
      if (!next || next.startsWith("-")) throw new CLIError(`Missing path after ${arg}`)
      outputFile = next
    } else if (arg === "--format") {
      format = args[++i] ?? ""
      if (format !== "html") throw new CLIError(`Unsupported output format: ${format}`)
    } else {
      throw new CLIError(`Unknown option: ${arg}`)
    }
  }

  let input: string
  try {
    input = await readFile(file, "utf8")
  } catch (error) {
    throw new CLIError(`Unable to read file: ${file}`, { cause: error })
  }

  let output: string
  try {
    output = await createPipeline({
      parser: new MarkdownParser(),
      renderer: new HTMLRenderer()
    }).run(input)
  } catch (error) {
    throw new CLIError(`Unable to render Markdown: ${error instanceof Error ? error.message : String(error)}`, { cause: error })
  }

  if (outputFile) {
    try {
      await writeFile(outputFile, output, "utf8")
    } catch (error) {
      throw new CLIError(`Unable to write output file: ${outputFile}`, { cause: error })
    }
    process.stdout.write(`HTML written to ${outputFile}\n`)
  } else {
    process.stdout.write(`${output}\n`)
  }
}
