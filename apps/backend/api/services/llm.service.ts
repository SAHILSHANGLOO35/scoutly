import type { Response } from "express"
import { openrouter } from "../../lib/openrouter"
import { PROMPT_TEMPLATE, SYSTEM_PROMPT } from "../../prompt"

interface SearchSource {
  id: number
  title: string
  url: string
  content: string
  score: number
  favicon?: string | null
}

export interface HistoryMessage {
  role: "User" | "Assistant"
  content: string
}

interface GenerateAnswerParams {
  query: string
  webSearchResult: SearchSource[]
  history?: HistoryMessage[]
  res: Response
}

export async function generateAnswer({
  query,
  webSearchResult,
  history = [],
  res,
}: GenerateAnswerParams): Promise<string> {
  // Limit the amount of history sent to the model
  const conversationHistory = history.slice(-12).map((message) => ({
    role: message.role,
    content: message.content.slice(0, 6000),
  }))

  const userPrompt = PROMPT_TEMPLATE.replace(
    /\{\{WEB_SEARCH_RESULTS\}\}|\{\{USER_QUERY\}\}|\{\{CONVERSATION_HISTORY\}\}/g,
    (placeholder) => {
      switch (placeholder) {
        case "{{WEB_SEARCH_RESULTS}}":
          return JSON.stringify(
            webSearchResult.map(({ id, title, url, content }) => ({
              id,
              title,
              url,
              content,
            }))
          )

        case "{{CONVERSATION_HISTORY}}":
          return JSON.stringify(conversationHistory)

        case "{{USER_QUERY}}":
          return query

        default:
          return placeholder
      }
    }
  )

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

  for await (const event of stream) {
    if (res.destroyed || res.writableEnded) {
      throw new Error("Client disconnected")
    }

    if (event.type === "response.output_text.delta") {
      fullAnswer += event.delta
      res.write(event.delta)
    }

    if (event.type === "response.completed") {
      return fullAnswer
    }

    if (event.type === "response.failed") {
      throw new Error(event.response.error?.message ?? "LLM response failed")
    }

    if (event.type === "response.incomplete") {
      throw new Error("LLM response was incomplete")
    }
  }

  throw new Error("LLM stream ended unexpectedly")
}
