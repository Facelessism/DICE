# DICE

Document Intermediate Compilation Engine

An extensible document processing engine built around a versioned document intermediate representation.

## Overview

DICE treats documents as compilable artifacts.

It converts source documents into a structured intermediate representation, processes that representation through a pipeline, and renders it into different output formats.

## Current Capabilities

- Versioned Document IR (`dice.document/v1`)
- Runtime document validation using Zod
- Markdown parsing
- HTML rendering
- Extensible parser, processor and renderer contracts
- Sequential processing pipeline
- CLI for parsing and rendering documents
- Automated unit tests

## Architecture

```text
Markdown
   ↓
Parser
   ↓
DICE Document IR
   ↓
Processors
   ↓
DICE Document IR
   ↓
Renderer
   ↓
Output
```

The Core is independent of input formats, output formats and deployment runtimes.

## Development

```bash
pnpm install
pnpm typecheck
pnpm test
```

## CLI

```bash
pnpm cli -- parse examples/hello.md
pnpm cli -- render examples/hello.md
```

## Project Status

DICE is under active development. The current implementation establishes the document representation, processing pipeline, Markdown parser, HTML renderer and initial CLI.

Upcoming work includes CLI hardening, HTTP API support, additional validation and deployment.

## License

MIT License
