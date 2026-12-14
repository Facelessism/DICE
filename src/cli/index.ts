
import { runParse } from "./commands/parse"
import { runRender } from "./commands/render"
import { CLIError } from "./errors"

const commands: Record<string, (args: string[]) => Promise<void>> = {
  parse: runParse,
  render: runRender
}

function showHelp(): void {
  process.stdout.write(`
DICE - Document Intermediate Compilation Engine

Usage:
  dice <command> [options]

Commands:
  parse <file>             Parse Markdown into DICE IR
  render <file>            Render Markdown into HTML

Options:
  --output, -o <file>      Write output to a file
  --format <format>        Select output format (html)
  --json                   Output DICE IR as JSON
  --help                   Show this help message
`)
}

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  if (args[0] === "--") args.shift()
  const command = args.shift()

  if (!command || command === "--help" || command === "-h") {
    showHelp()
    return
  }

  const handler = commands[command]

  if (!handler) {
    throw new CLIError(`Unknown command: ${command}`)
  }

  await handler(args)
}

main().catch(error => {
  const message = error instanceof Error ? error.message : String(error)
  process.stderr.write(`DICE: ${message}\n`)
  process.exitCode = 1
})

