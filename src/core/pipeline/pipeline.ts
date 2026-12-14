import type { Parser } from "../contracts/parser"
import type { Processor } from "../contracts/processor"
import type { Renderer } from "../contracts/renderer"
import type { Document } from "../document/nodes"
import { PipelineError } from "./errors"

export type PipelineConfig<TInput = string, TOutput = string> = {
  parser: Parser<TInput>
  processors?: Processor[]
  renderer: Renderer<TOutput>
}

export function createPipeline<TInput = string, TOutput = string>(
  config: PipelineConfig<TInput, TOutput>
) {
  const processors = config.processors ?? []

  return {
    async run(input: TInput): Promise<TOutput> {
      let document: Document

      try {
        document = await config.parser.parse(input)
      } catch (error) {
        throw new PipelineError(`Parser "${config.parser.id}" failed`, { cause: error })
      }

      for (const processor of processors) {
        try {
          document = await processor.process(document)
        } catch (error) {
          throw new PipelineError(`Processor "${processor.id}" failed`, { cause: error })
        }
      }

      try {
        return await config.renderer.render(document)
      } catch (error) {
        throw new PipelineError(`Renderer "${config.renderer.id}" failed`, { cause: error })
      }
    }
  }
}
