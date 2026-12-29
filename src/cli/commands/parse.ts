import { readFile, writeFile } from "node:fs/promises"
import { MarkdownParser } from "../../core/parsers/markdown/markdown.js"
import { documentSchema } from "../../core/document/schema.js"
import { CLIError } from "../errors.js"

export async function runParse(args: string[]): Promise<void> {
  const file = args[0]
  if (!file || file.startsWith("-")) {
    throw new CLIError("Usage: dice parse <file> [--output <file>]")
  }

  let outputFile: string | undefined
  for (let i = 1; i < args.length; i++) {
    const arg = args[i]
    if (arg === "--output" || arg === "-o") {
      const next = args[++i]
      if (!next || next.startsWith("-")) throw new CLIError(`Missing path after ${arg}`)
      outputFile = next
    } else if (arg !== "--json") {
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
    const document = await new MarkdownParser().parse(input)
    const validation = documentSchema.safeParse(document)
    if (!validation.success) throw new Error(validation.error.message)
    output = `${JSON.stringify(validation.data, null, 2)}\n`
  } catch (error) {
    throw new CLIError(`Unable to parse Markdown: ${error instanceof Error ? error.message : String(error)}`, { cause: error })
  }

  if (outputFile) {
    try {
      await writeFile(outputFile, output, "utf8")
    } catch (error) {
      throw new CLIError(`Unable to write output file: ${outputFile}`, { cause: error })
    }
    process.stdout.write(`DICE IR written to ${outputFile}\n`)
  } else {
    process.stdout.write(output)
  }
}
