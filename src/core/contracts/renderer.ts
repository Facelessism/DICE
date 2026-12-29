import type { Document } from "../document/nodes.js"

export interface Renderer<TOutput = string> {
  readonly id: string
  render(document: Document): Promise<TOutput>
}
