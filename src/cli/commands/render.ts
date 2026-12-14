
import { readFile, writeFile } from "node:fs/promises"
import { MarkdownParser } from "../../core/parsers/markdown/markdown"
import { HTMLRenderer } from "../../core/renderers/html/html"
import { createPipeline } from "../../core/pipeline/pipeline"
import { CLIError } from "../errors"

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
      outputFile = args[++i]

      if (!outputFile) {
        throw new CLIError(`Missing path after ${arg}`)
      }
    } else if (arg === "--format") {
      format = args[++i] ?? ""

      if (format !== "html") {
        throw new CLIError(`Unsupported output format: ${format}`)
      }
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

  const pipeline = createPipeline({
    parser: new MarkdownParser(),
    renderer: new HTMLRenderer()
  })

  const output = await pipeline.run(input)

  if (outputFile) {
    await writeFile(outputFile, output, "utf8")
    process.stdout.write(`HTML written to ${outputFile}\n`)
  } else {
    process.stdout.write(output + "\n")
  }
}

