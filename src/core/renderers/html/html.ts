
import type { Renderer } from "../../contracts/renderer"
import type {
  BlockNode,
  Document,
  InlineNode,
  ListItemNode
} from "../../document/nodes"

export class HTMLRenderer implements Renderer<string> {
  readonly id = "html"

  async render(document: Document): Promise<string> {
    return document.children.map(node => this.renderBlock(node)).join("\n")
  }

  private escape(value: string): string {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
  }

  private renderInline(node: InlineNode): string {
    switch (node.type) {
      case "text":
        return this.escape(node.value)

      case "emphasis":
        return `<em>${node.children.map(child => this.renderInline(child)).join("")}</em>`

      case "strong":
        return `<strong>${node.children.map(child => this.renderInline(child)).join("")}</strong>`

      case "link":
        return `<a href="${this.escape(node.url)}"${node.title ? ` title="${this.escape(node.title)}"` : ""}>${node.children.map(child => this.renderInline(child)).join("")}</a>`

      case "inlineCode":
        return `<code>${this.escape(node.value)}</code>`
    }
  }

  private renderListItem(node: ListItemNode): string {
    return `<li>${node.children.map(child => this.renderBlock(child)).join("\n")}</li>`
  }

  private renderBlock(node: BlockNode): string {
    switch (node.type) {
      case "heading":
        return `<h${node.level}>${node.children.map(child => this.renderInline(child)).join("")}</h${node.level}>`

      case "paragraph":
        return `<p>${node.children.map(child => this.renderInline(child)).join("")}</p>`

      case "codeBlock":
        return `<pre><code${node.language ? ` class="language-${this.escape(node.language)}"` : ""}>${this.escape(node.value)}</code></pre>`

      case "list":
        return node.ordered
          ? `<ol>\n${node.children.map(item => this.renderListItem(item)).join("\n")}\n</ol>`
          : `<ul>\n${node.children.map(item => this.renderListItem(item)).join("\n")}\n</ul>`

      case "quote":
        return `<blockquote>\n${node.children.map(child => this.renderBlock(child)).join("\n")}\n</blockquote>`

      case "thematicBreak":
        return "<hr>"
    }
  }
}

