import { marked, type Token, type Tokens } from "marked"
import type { Parser } from "../../contracts/parser"
import type { BlockNode, InlineNode, Document } from "../../document/nodes"
import { createDocument } from "../../document/document"

export class MarkdownParser implements Parser<string> {
  readonly id = "markdown"

  async parse(input: string): Promise<Document> {
    const tokens = marked.lexer(input)
    return createDocument(tokens.flatMap(token => this.parseBlock(token)))
  }

  private parseBlock(token: Token): BlockNode[] {
    switch (token.type) {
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

      case "blockquote": {
        const tokens = token.tokens ?? []

        return [{
          type: "quote",
          children: tokens.flatMap(token => this.parseBlock(token))
        }]
      }

      case "list":
        return [{
          type: "list",
          ordered: token.ordered,
          children: token.items.map((item: Tokens.ListItem) => ({
            type: "listItem",
            children: item.tokens.flatMap((token: Token) => this.parseBlock(token))
          }))
        }]

      case "hr":
        return [{ type: "thematicBreak" }]

      default:
        return []
    }
  }

  private parseInline(tokens: Token[] = []): InlineNode[] {
    return tokens.flatMap(token => this.parseInlineToken(token))
  }

  private parseInlineToken(token: Token): InlineNode[] {
    switch (token.type) {
      case "text":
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

      case "codespan":
        return [{ type: "inlineCode", value: token.text }]

      case "link":
        return [{
          type: "link",
          url: token.href,
          ...(token.title ? { title: token.title } : {}),
          children: this.parseInline(token.tokens)
        }]

      default:
        return []
    }
  }
}
