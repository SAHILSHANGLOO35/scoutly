import type { Response } from "express"
import { openrouter } from "../../lib/openrouter"
import { PROMPT_TEMPLATE, SYSTEM_PROMPT } from "../../prompt"

interface SearchSource {
  id: number
  title: string
  url: string
  content: string
  score: number
  favicon?: string
}

interface GenerateAnswerParams {
  query: string
  webSearchResult: SearchSource[]
  res: Response
}

export async function generateAnswer({
  query,
  webSearchResult,
  res,
}: GenerateAnswerParams): Promise<string> {
  // 1. Prepare the prompt with web search context
  const userPrompt = PROMPT_TEMPLATE.replace(
    /\{\{WEB_SEARCH_RESULTS\}\}|\{\{USER_QUERY\}\}/g,
    (placeholder) =>
      placeholder === "{{WEB_SEARCH_RESULTS}}"
        ? JSON.stringify(
            webSearchResult.map(({ id, title, url, content }) => ({
              id,
              title,
              url,
              content,
            }))
          )
        : query
  )

  // 2. Initialize the OpenRouter stream
  const stream = await openrouter.responses.send({
    responsesRequest: {
      model: process.env.OPENROUTER_MODEL!,
      instructions: SYSTEM_PROMPT,
      input: userPrompt,
      stream: true,
    },
  })

  if (!(stream instanceof ReadableStream)) {
    throw new Error("Expected a streaming response")
  }

  let fullAnswer = ""
  let completed = false

  // 3. Stream the answer directly to the client
  for await (const event of stream) {
    if (res.destroyed || res.writableEnded) {
      break
    }

    if (event.type === "response.output_text.delta") {
      fullAnswer += event.delta
      res.write(event.delta)
    }

    if (event.type === "response.completed") {
      completed = true
      console.log("LLM generation completed")
      break
    }

    if (event.type === "response.failed") {
      throw new Error(event.response.error?.message ?? "LLM response failed")
    }

    if (event.type === "response.incomplete") {
      throw new Error("LLM response was incomplete")
    }
  }

  // 4. Verify successful completion
  if (!completed && !res.destroyed && !res.writableEnded) {
    throw new Error("LLM stream ended unexpectedly")
  }

  // 5. Return the complete answer for future persistence
  return fullAnswer
}
