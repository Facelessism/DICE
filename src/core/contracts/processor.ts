import type { Document } from "../document/nodes.js"

export interface Processor {
  readonly id: string
  process(document: Document): Promise<Document>
}
