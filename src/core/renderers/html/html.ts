import type { Renderer } from "../../contracts/renderer.js"
import type { BlockNode, Document, InlineNode, ListItemNode } from "../../document/nodes.js"
import { documentSchema } from "../../document/schema.js"

export class HTMLRenderError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "HTMLRenderError"
  }
}

export class HTMLRenderer implements Renderer<string> {
  readonly id = "html"

  async render(document: Document): Promise<string> {
    const validation = documentSchema.safeParse(document)
    if (!validation.success) {
      throw new HTMLRenderError(`Invalid DICE document: ${validation.error.issues.map(issue => issue.message).join("; ")}`)
    }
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

  private safeUrl(value: string): string {
    const normalized = value.trim().replace(/[\u0000-\u0020]+/g, "")
    if (/^(?:javascript|vbscript|data):/i.test(normalized)) {
      throw new HTMLRenderError(`Unsafe URL scheme is not allowed: ${value}`)
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(normalized) && !/^(?:https?|mailto|tel):/i.test(normalized)) {
      throw new HTMLRenderError(`Unsupported URL scheme: ${value}`)
    }
    return this.escape(value)
  }

  private renderInline(node: InlineNode): string {
    switch (node.type) {
      case "text":
        return this.escape(node.value)
      case "emphasis":
        return `<em>${node.children.map(child => this.renderInline(child)).join("")}</em>`
      case "strong":
        return `<strong>${node.children.map(child => this.renderInline(child)).join("")}</strong>`
      case "delete":
        return `<del>${node.children.map(child => this.renderInline(child)).join("")}</del>`
      case "link":
        return `<a href="${this.safeUrl(node.url)}"${node.title ? ` title="${this.escape(node.title)}"` : ""}>${node.children.map(child => this.renderInline(child)).join("")}</a>`
      case "image":
        return `<img src="${this.safeUrl(node.url)}" alt="${this.escape(node.alt)}"${node.title ? ` title="${this.escape(node.title)}"` : ""}>`
      case "inlineCode":
        return `<code>${this.escape(node.value)}</code>`
      case "hardBreak":
        return "<br>"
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
      case "list": {
        const tag = node.ordered ? "ol" : "ul"
        const start = node.ordered && node.start && node.start !== 1 ? ` start="${node.start}"` : ""
        return `<${tag}${start}>\n${node.children.map(item => this.renderListItem(item)).join("\n")}\n</${tag}>`
      }
      case "quote":
        return `<blockquote>\n${node.children.map(child => this.renderBlock(child)).join("\n")}\n</blockquote>`
      case "thematicBreak":
        return "<hr>"
    }
  }
}
