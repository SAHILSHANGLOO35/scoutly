import type { Request, Response } from "express"
import { client } from "../../services/tavily.service"
import { generateAnswer } from "../../services/llm.service"

export const getConversations = async (req: Request, res: Response) => {
  res.json({
    userId: req.userId,
  })
}

export const conversationById = async (req: Request, res: Response) => {}

export const conversation = async (req: Request, res: Response) => {
  // Step 1 - Get and validate the user's query
  const query = req.body?.query

  if (typeof query !== "string" || !query.trim()) {
    return res.status(400).json({
      error: "A valid query is required",
    })
  }

  try {
    // Step 2 - Verify user access and credits

    // Step 3 - Check for cached search results

    // Step 4 - Perform web search
    const webSearchResponse = await client.search(query.trim(), {
      searchDepth: "advanced",
      includeFavicon: true,
      includeUsage: true,
    })

    const webSearchResult = webSearchResponse.results.map((result, index) => ({
      id: index + 1,
      title: result.title,
      url: result.url,
      content: result.content,
      score: result.score,
      favicon: result.favicon,
    }))

    if (res.destroyed) return

    // Step 5 - Initialize streaming response headers
    res.setHeader("Content-Type", "text/plain; charset=utf-8")
    res.setHeader("Cache-Control", "no-cache, no-transform")
    res.setHeader("Connection", "keep-alive")
    res.setHeader("X-Accel-Buffering", "no")

    res.flushHeaders()

    // Step 6 - Generate and stream the LLM answer
    await generateAnswer({
      query,
      webSearchResult,
      res,
    })

    if (res.destroyed || res.writableEnded) return

    // Step 7 - Stream sources after the answer
    res.write("\n\n<SOURCES>\n")

    res.write(
      JSON.stringify(webSearchResult.map(({ content, ...source }) => source))
    )

    res.write("\n</SOURCES>\n")

    // Step 8 - Generate follow-up questions
    // TODO: Implement follow-up generation

    // Step 9 - Persist conversation to database
    // TODO: Save query, fullAnswer, sources and follow-ups
  } catch (error) {
    console.error("Conversation error:", error)

    if (!res.headersSent) {
      return res.status(500).json({
        error: "Failed to generate answer",
      })
    }

    if (!res.destroyed && !res.writableEnded) {
      res.write("\n\n<ERROR>Failed to complete the answer.</ERROR>\n")
    }
  } finally {
    // Step 10 - Always terminate the response
    if (!res.writableEnded && !res.destroyed) {
      res.end()
    }

    console.log("Conversation response finished")
  }
}

export const followUp = async (req: Request, res: Response) => {
  // Step 1 - get the existing chat from the db

  // Step 2 - forward the full history to the LLM

  // TODO: do context engineering here

  // Step 3 - Stream the response to the user
}
