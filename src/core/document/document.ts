import type { BlockNode, Document } from "./nodes.js"

export const DOCUMENT_SCHEMA = "dice.document/v1" as const

export function createDocument(children: BlockNode[] = []): Document {
  return {
    schema: DOCUMENT_SCHEMA,
    type: "document",
    children
  }
}
