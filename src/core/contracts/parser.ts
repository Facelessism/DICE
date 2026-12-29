import type { Document } from "../document/nodes.js"

export interface Parser<TInput = string> {
  readonly id: string
  parse(input: TInput): Promise<Document>
}
