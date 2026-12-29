# DICE

**Document Intermediate Compilation Engine** is a modular document compiler built around a versioned intermediate representation (IR).

DICE converts source documents into a structured representation, optionally processes that representation, and renders it into an output format.

## Current capabilities

- Versioned document IR: `dice.document/v1`
- Runtime IR validation with Zod
- Markdown parsing for headings, paragraphs, fenced code, lists, blockquotes, thematic breaks, links, images, emphasis, strong text, strikethrough, inline code and hard breaks
- Explicit errors for unsupported Markdown tokens instead of silently dropping content
- HTML rendering with HTML escaping and URL-scheme validation
- Parser, processor and renderer contracts
- Sequential processing pipeline with validation at every stage
- CLI for parsing Markdown into JSON IR and rendering Markdown into HTML
- TypeScript public API

## Architecture

```text
Source document
      |
      v
    Parser
      |
      v
  DICE Document IR <--- Runtime schema validation
      |
      v
  Processors (zero or more, each validated)
      |
      v
  DICE Document IR
      |
      v
   Renderer
      |
      v
    Output
```

The IR is the boundary between input parsers, processors and output renderers. The current schema is versioned as `dice.document/v1`; incompatible structural changes require a new schema version.

## Requirements

- Node.js 22 or later
- pnpm 10 or later

## Development

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
```

## CLI

Parse Markdown into DICE IR:

```bash
pnpm cli -- parse examples/hello.md
pnpm cli -- parse examples/hello.md --output document.json
```

Render Markdown into HTML:

```bash
pnpm cli -- render examples/hello.md
pnpm cli -- render examples/hello.md --format html --output output.html
```

Run help:

```bash
pnpm cli -- --help
```

## Public API

After building, DICE exposes its public API from the package root. The source entry point is `src/index.ts`.

```ts
import { MarkdownParser, HTMLRenderer, createPipeline } from "dice"

const pipeline = createPipeline({
  parser: new MarkdownParser(),
  renderer: new HTMLRenderer()
})

const html = await pipeline.run("# Hello, DICE")
```

## Markdown compatibility

DICE intentionally supports a defined subset of Markdown. Unsupported token types currently raise `MarkdownParseError`; they are not silently discarded. Tables and raw HTML are not currently supported. Contributions should add IR representation, parsing, rendering and tests together when introducing new syntax.

The HTML renderer rejects executable URL schemes including `javascript:`, `vbscript:` and `data:`. It permits relative URLs and the `http:`, `https:`, `mailto:` and `tel:` schemes.

## Contributing

1. Open or select an issue describing the change.
2. Keep parser, IR schema, renderer and tests consistent when adding a node type.
3. Add regression tests for bugs and edge cases.
4. Run `pnpm typecheck`, `pnpm test` and `pnpm build` before opening a pull request.
5. Describe behaviour changes and any compatibility implications in the pull request.

## Project status

DICE is under active development. The current release establishes the versioned IR, Markdown parser, HTML renderer, validated processing pipeline, public API and CLI. Additional syntax, renderers, processors and tooling are planned.

## License

MIT. See [LICENSE](LICENSE).
