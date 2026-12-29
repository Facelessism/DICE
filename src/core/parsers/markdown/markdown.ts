import { marked, type Token, type Tokens } from "marked"
import type { Parser } from "../../contracts/parser.js"
import type { BlockNode, InlineNode, Document } from "../../document/nodes.js"
import { createDocument } from "../../document/document.js"

export class MarkdownParseError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = "MarkdownParseError"
  }
}

export class MarkdownParser implements Parser<string> {
  readonly id = "markdown"

  async parse(input: string): Promise<Document> {
    if (typeof input !== "string") {
      throw new MarkdownParseError("Markdown input must be a string")
    }

    try {
      const tokens = marked.lexer(input)
      return createDocument(tokens.flatMap(token => this.parseBlock(token)))
    } catch (error) {
      if (error instanceof MarkdownParseError) throw error
      throw new MarkdownParseError("Unable to parse Markdown", { cause: error })
    }
  }

  private unsupported(token: Token, context: "block" | "inline"): never {
    throw new MarkdownParseError(
      `Unsupported ${context} Markdown token "${token.type}". The source was not silently discarded.`
    )
  }

  private parseBlock(token: Token): BlockNode[] {
    switch (token.type) {
      case "space":
        return []

      case "heading":
        return [{
          type: "heading",
          level: token.depth as 1 | 2 | 3 | 4 | 5 | 6,
          children: this.parseInline(token.tokens)
        }]

      case "paragraph":
        return [{
          type: "paragraph",
          children: this.parseInline(token.tokens)
        }]

      case "text":
        return [{
          type: "paragraph",
          children: this.parseInline(token.tokens ?? [token])
        }]

      case "code":
        return [{
          type: "codeBlock",
          ...(token.lang ? { language: token.lang } : {}),
          value: token.text
        }]

      case "blockquote":
        return [{
          type: "quote",
          children: (token.tokens ?? []).flatMap(child => this.parseBlock(child))
        }]

      case "list":
        return [{
          type: "list",
          ordered: token.ordered,
          ...(token.ordered && token.start !== 1 ? { start: token.start } : {}),
          children: token.items.map((item: Tokens.ListItem) => ({
            type: "listItem",
            children: item.tokens.flatMap(child => this.parseBlock(child))
          }))
        }]

      case "hr":
        return [{ type: "thematicBreak" }]

      default:
        return this.unsupported(token, "block")
    }
  }

  private parseInline(tokens: Token[] = []): InlineNode[] {
    return tokens.flatMap(token => this.parseInlineToken(token))
  }

  private parseInlineToken(token: Token): InlineNode[] {
    switch (token.type) {
      case "text":
        return token.tokens?.length
          ? this.parseInline(token.tokens)
          : [{ type: "text", value: token.text }]

      case "escape":
        return [{ type: "text", value: token.text }]

      case "strong":
        return [{
          type: "strong",
          children: this.parseInline(token.tokens)
        }]

      case "em":
        return [{
          type: "emphasis",
          children: this.parseInline(token.tokens)
        }]

      case "del":
        return [{
          type: "delete",
          children: this.parseInline(token.tokens)
        }]

      case "codespan":
        return [{
          type: "inlineCode",
          value: token.text
        }]

      case "br":
        return [{ type: "hardBreak" }]

      case "link":
        return [{
          type: "link",
          url: token.href,
          ...(token.title ? { title: token.title } : {}),
          children: this.parseInline(token.tokens)
        }]

      case "image":
        return [{
          type: "image",
          url: token.href,
          alt: token.text,
          ...(token.title ? { title: token.title } : {})
        }]

      default:
        return this.unsupported(token, "inline")
    }
  }
}
