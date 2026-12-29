# Contributing to DICE

Thank you for considering a contribution to DICE.

## Before starting

- Check existing issues and pull requests to avoid duplicate work.
- For substantial changes, open an issue first to discuss the intended behaviour and scope.
- Keep changes focused. Avoid combining unrelated refactors and features.

## Development setup

Requirements: Node.js 22+ and pnpm 10+.

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
```

## Working on the document IR

The document schema is versioned. When adding a node:

1. Add its TypeScript type in `src/core/document/nodes.ts`.
2. Add runtime validation in `src/core/document/schema.ts`.
3. Update parsers and renderers that should support it.
4. Add parser, schema and renderer tests.
5. Document the behaviour and any compatibility implications.

Do not silently discard source content. Unsupported Markdown tokens should produce an explicit parse error until support is implemented.

## Pull requests

- Include tests for new behaviour and regression fixes.
- Keep public API changes deliberate and documented.
- Run typechecking, tests and the build before submitting.
- Explain what changed, why it changed and how it was tested.

## Security

Never render untrusted input as raw HTML. URL handling must preserve the renderer's scheme restrictions. Report suspected vulnerabilities privately to the repository maintainer rather than opening a public issue with exploit details.
