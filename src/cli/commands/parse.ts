
import { readFile, writeFile } from "node:fs/promises"
import { MarkdownParser } from "../../core/parsers/markdown/markdown"
import { CLIError } from "../errors"

export async function runParse(args: string[]): Promise<void> {
  const file = args[0]

  if (!file || file.startsWith("-")) {
    throw new CLIError("Usage: dice parse <file> [--output <file>]")
  }

  let outputFile: string | undefined

  for (let i = 1; i < args.length; i++) {
    const arg = args[i]

    if (arg === "--output" || arg === "-o") {
      outputFile = args[++i]

      if (!outputFile) {
        throw new CLIError(`Missing path after ${arg}`)
      }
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

  const document = await new MarkdownParser().parse(input)
  const output = JSON.stringify(document, null, 2) + "\n"

  if (outputFile) {
    await writeFile(outputFile, output, "utf8")
    process.stdout.write(`DICE IR written to ${outputFile}\n`)
  } else {
    process.stdout.write(output)
  }
}

