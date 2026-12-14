export type TextNode = {
  type: "text"
  value: string
}

export type HeadingNode = {
  type: "heading"
  level: 1 | 2 | 3 | 4 | 5 | 6
  children: InlineNode[]
}

export type ParagraphNode = {
  type: "paragraph"
  children: InlineNode[]
}

export type EmphasisNode = {
  type: "emphasis"
  children: InlineNode[]
}

export type StrongNode = {
  type: "strong"
  children: InlineNode[]
}

export type LinkNode = {
  type: "link"
  url: string
  title?: string
  children: InlineNode[]
}

export type InlineCodeNode = {
  type: "inlineCode"
  value: string
}

export type CodeBlockNode = {
  type: "codeBlock"
  language?: string
  value: string
}

export type ListItemNode = {
  type: "listItem"
  children: BlockNode[]
}

export type ListNode = {
  type: "list"
  ordered: boolean
  children: ListItemNode[]
}

export type QuoteNode = {
  type: "quote"
  children: BlockNode[]
}

export type ThematicBreakNode = {
  type: "thematicBreak"
}

export type InlineNode =
  | TextNode
  | EmphasisNode
  | StrongNode
  | LinkNode
  | InlineCodeNode

export type BlockNode =
  | HeadingNode
  | ParagraphNode
  | CodeBlockNode
  | ListNode
  | QuoteNode
  | ThematicBreakNode

export type Document = {
  schema: "dice.document/v1"
  type: "document"
  children: BlockNode[]
}
