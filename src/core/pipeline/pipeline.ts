import type { Parser } from "../contracts/parser.js"
import type { Processor } from "../contracts/processor.js"
import type { Renderer } from "../contracts/renderer.js"
import type { Document } from "../document/nodes.js"
import { documentSchema } from "../document/schema.js"
import { PipelineError } from "./errors.js"

export type PipelineConfig<TInput = string, TOutput = string> = {
  parser: Parser<TInput>
  processors?: Processor[]
  renderer: Renderer<TOutput>
}

function validateDocument(document: unknown, stage: string): Document {
  const result = documentSchema.safeParse(document)
  if (!result.success) {
    throw new PipelineError(`Invalid DICE document after ${stage}: ${result.error.issues.map(issue => issue.message).join("; ")}`)
  }
  return result.data as Document
}

export function createPipeline<TInput = string, TOutput = string>(
  config: PipelineConfig<TInput, TOutput>
) {
  const processors = [...(config.processors ?? [])]

  return {
    async run(input: TInput): Promise<TOutput> {
      let document: Document

      try {
        document = validateDocument(await config.parser.parse(input), `parser "${config.parser.id}"`)
      } catch (error) {
        if (error instanceof PipelineError) throw error
        throw new PipelineError(`Parser "${config.parser.id}" failed`, { cause: error })
      }

      for (const processor of processors) {
        try {
          document = validateDocument(
            await processor.process(document),
            `processor "${processor.id}"`
          )
        } catch (error) {
          if (error instanceof PipelineError) throw error
          throw new PipelineError(`Processor "${processor.id}" failed`, { cause: error })
        }
      }

      try {
        return await config.renderer.render(document)
      } catch (error) {
        if (error instanceof PipelineError) throw error
        throw new PipelineError(`Renderer "${config.renderer.id}" failed`, { cause: error })
      }
    }
  }
}
