import type { Request, Response } from "express"

import { client } from "../../services/tavily.service"
import { generateAnswer, type HistoryMessage } from "../../services/llm.service"

import {
  getUserConversations,
  getOwnedConversation,
  getConversationWithMessages,
  createConversation,
  getRecentMessages,
  saveUserMessage,
  saveAssistantMessage,
} from "../../services/conversation.service"

import { initializeStream, writeBlock, closeStream } from "../../utils/stream"

import { parseAnswer } from "../../utils/parseAnswer"

// Maximum allowed length of a user query
const MAX_QUERY_LENGTH = 4000

function getValidQuery(value: unknown): string | null {
  if (typeof value !== "string") return null

  const query = value.trim()

  if (!query || query.length > MAX_QUERY_LENGTH) {
    return null
  }

  return query
}

function handleControllerError(res: Response, error: unknown) {
  console.error("Conversation error:", error)

  if (res.destroyed || res.writableEnded) return

  if (!res.headersSent) {
    res.status(500).json({
      error: "Something went wrong",
    })

    return
  }

  writeBlock(res, "ERROR", {
    message: "Failed to complete the answer",
  })
}

// Shared logic for new conversations and follow-ups
async function generateAndPersistAnswer({
  conversationId,
  query,
  history = [],
  res,
}: {
  conversationId: string
  query: string
  history?: HistoryMessage[]
  res: Response
}) {
  // 1. Build a context-aware search query
  const previousQuery = history
    .filter((message) => message.role === "User")
    .at(-1)?.content

  const searchQuery = previousQuery
    ? `Context: ${previousQuery.slice(0, 150)}. Question: ${query}`
    : query

  // 2. Perform web search
  const webSearchResponse = await client.search(searchQuery.slice(0, 400), {
    searchDepth: "advanced",
    includeFavicon: true,
    includeUsage: true,
    maxResults: 8,
  })

  // 3. Normalize search results
  const webSearchResult = webSearchResponse.results.map((result, index) => ({
    id: index + 1,
    title: result.title,
    url: result.url,
    content: result.content,
    score: result.score,
    favicon: result.favicon ?? null,
  }))

  if (res.destroyed || res.writableEnded) return

  // 4. Stream the LLM answer
  const rawAnswer = await generateAnswer({
    query,
    webSearchResult,
    history,
    res,
  })

  // 5. Separate Markdown and follow-up questions
  const { content, followUps } = parseAnswer(rawAnswer)

  if (!content) {
    throw new Error("LLM returned an empty answer")
  }

  // 6. Remove full source content from stored metadata
  const sources = webSearchResult.map(({ content, ...source }) => source)

  // 7. Persist the complete assistant message
  const assistantMessage = await saveAssistantMessage({
    conversationId,
    content,
    sources,
    followUps,
  })

  // 8. Send the sources to the frontend
  writeBlock(res, "SOURCES", sources)

  // 9. Notify frontend that persistence succeeded
  writeBlock(res, "METADATA", {
    conversationId,
    messageId: assistantMessage.id,
    status: "completed",
  })
}

// GET /conversations
export const getConversations = async (req: Request, res: Response) => {
  try {
    const supabaseAuthId = req.userId

    if (!supabaseAuthId) {
      return res.status(401).json({
        error: "Unauthorized",
      })
    }

    // Pagination
    const page = Number(req.query.page ?? 1)

    if (!Number.isInteger(page) || page < 1 || page > 1000) {
      return res.status(400).json({
        error: "Invalid page number",
      })
    }

    const limit = 20
    const offset = (page - 1) * limit

    const rows = await getUserConversations(supabaseAuthId, limit + 1, offset)

    return res.status(200).json({
      conversations: rows.slice(0, limit),
      page,
      hasMore: rows.length > limit,
    })
  } catch (error) {
    handleControllerError(res, error)
  }
}

// GET /conversations/:conversationId
export const conversationById = async (req: Request, res: Response) => {
  try {
    const supabaseAuthId = req.userId
    const conversationId = req.params.conversationId

    if (!supabaseAuthId) {
      return res.status(401).json({
        error: "Unauthorized",
      })
    }

    if (typeof conversationId !== "string" || !conversationId) {
      return res.status(400).json({
        error: "Invalid conversation ID",
      })
    }

    const beforeId =
      req.query.beforeId === undefined ? undefined : Number(req.query.beforeId)

    if (
      beforeId !== undefined &&
      (!Number.isSafeInteger(beforeId) || beforeId < 1)
    ) {
      return res.status(400).json({
        error: "Invalid message cursor",
      })
    }

    const conversation = await getConversationWithMessages(
      conversationId,
      supabaseAuthId,
      beforeId
    )

    if (!conversation) {
      return res.status(404).json({
        error: "Conversation not found",
      })
    }

    const messages = [...conversation.messages].reverse()

    return res.status(200).json({
      conversation: {
        ...conversation,
        messages,
      },
      nextBeforeId: messages.length === 50 ? (messages[0]?.id ?? null) : null,
    })
  } catch (error) {
    handleControllerError(res, error)
  }
}

// POST /conversations
export const conversation = async (req: Request, res: Response) => {
  const supabaseAuthId = req.userId
  const query = getValidQuery(req.body?.query)

  if (!supabaseAuthId) {
    return res.status(401).json({
      error: "Unauthorized",
    })
  }

  if (!query) {
    return res.status(400).json({
      error: "A valid query is required (max 4000 characters)",
    })
  }

  try {
    // TODO: Verify user credits and rate limits

    // Create conversation and its first user message
    const newConversation = await createConversation(supabaseAuthId, query)

    if (!newConversation) {
      return res.status(409).json({
        error: "Application user has not been provisioned",
      })
    }

    if (res.destroyed) return

    // Initialize streaming response
    initializeStream(res, newConversation.id)

    // Search, generate, stream and persist
    await generateAndPersistAnswer({
      conversationId: newConversation.id,
      query,
      history: [],
      res,
    })
  } catch (error) {
    handleControllerError(res, error)
  } finally {
    closeStream(res)
  }
}

// POST /conversations/:conversationId/messages
export const followUp = async (req: Request, res: Response) => {
  const supabaseAuthId = req.userId
  const conversationId = req.params.conversationId
  const query = getValidQuery(req.body?.query)

  if (!supabaseAuthId) {
    return res.status(401).json({
      error: "Unauthorized",
    })
  }

  if (typeof conversationId !== "string" || !conversationId) {
    return res.status(400).json({
      error: "Invalid conversation ID",
    })
  }

  if (!query) {
    return res.status(400).json({
      error: "A valid query is required (max 4000 characters)",
    })
  }

  try {
    // TODO: Verify user credits and rate limits

    // 1. Verify conversation ownership
    const existingConversation = await getOwnedConversation(
      conversationId,
      supabaseAuthId
    )

    if (!existingConversation) {
      return res.status(404).json({
        error: "Conversation not found",
      })
    }

    // 2. Retrieve previous messages
    const history = await getRecentMessages(conversationId)

    // 3. Save the new user query
    await saveUserMessage(conversationId, query)

    if (res.destroyed) return

    // 4. Initialize streaming
    initializeStream(res, conversationId)

    // 5. Generate the response using conversation history
    await generateAndPersistAnswer({
      conversationId,
      query,
      history,
      res,
    })
  } catch (error) {
    handleControllerError(res, error)
  } finally {
    closeStream(res)
  }
}
