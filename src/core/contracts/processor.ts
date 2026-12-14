import type { Document } from "../document/nodes"

export interface Processor {
  readonly id: string
  process(document: Document): Promise<Document>
}
