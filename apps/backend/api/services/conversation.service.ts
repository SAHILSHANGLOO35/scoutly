import { db } from "@scoutly/db"
import { randomUUID } from "node:crypto"

const { User, Conversation, Message } = db.orm.public

// Retrieve conversations for the authenticated user
export async function getUserConversations(
  supabaseAuthId: string,
  limit = 20,
  offset = 0
) {
  return await Conversation.where((conversation) =>
    conversation.user.some({ supabaseAuthId })
  )
    .select("id", "title", "slug", "createdAt", "updatedAt")
    .orderBy([
      (conversation) => conversation.updatedAt.desc(),
      (conversation) => conversation.id.desc(),
    ])
    .limit(limit)
    .offset(offset)
    .all()
}

// Retrieve a conversation only if the user owns it
export async function getOwnedConversation(
  conversationId: string,
  supabaseAuthId: string
) {
  return await Conversation.where({ id: conversationId })
    .where((conversation) => conversation.user.some({ supabaseAuthId }))
    .first()
}

// Retrieve the latest messages of an owned conversation
export async function getConversationWithMessages(
  conversationId: string,
  supabaseAuthId: string,
  beforeId?: number
) {
  return await Conversation.where({ id: conversationId })
    .where((conversation) => conversation.user.some({ supabaseAuthId }))
    .include("messages", (messages) => {
      const filtered =
        beforeId === undefined
          ? messages
          : messages.where((message) => message.id.lt(beforeId))

      return filtered.orderBy((message) => message.id.desc()).limit(50)
    })
    .first()
}

// Create a conversation and its first user message atomically
export async function createConversation(
  supabaseAuthId: string,
  query: string
) {
  const user = await User.whereUnique({ supabaseAuthId }).select("id").first()

  if (!user) return null

  const title = query.slice(0, 80)

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

  return await db.transaction(async (tx) => {
    const conversation = await tx.orm.public.Conversation.create({
      title,
      slug: `${slug || "chat"}-${randomUUID()}`,
      userId: user.id,
    })

    await tx.orm.public.Message.create({
      conversationId: conversation.id,
      content: query,
      role: "User",
    })

    return conversation
  })
}

// Retrieve a bounded amount of history for the LLM
export async function getRecentMessages(conversationId: string) {
  const messages = await Message.where({ conversationId })
    .select("id", "role", "content")
    .orderBy((message) => message.id.desc())
    .limit(12)
    .all()

  return messages.reverse()
}

// Save a follow-up question
export async function saveUserMessage(conversationId: string, query: string) {
  return await Message.create({
    conversationId,
    content: query,
    role: "User",
  })
}

// Save an assistant message and update conversation activity
export async function saveAssistantMessage({
  conversationId,
  content,
  sources,
  followUps,
}: {
  conversationId: string
  content: string
  sources: {
    id: number
    title: string
    url: string
    score: number
    favicon: string | null
  }[]
  followUps: string[]
}) {
  return await db.transaction(async (tx) => {
    const message = await tx.orm.public.Message.create({
      conversationId,
      content,
      role: "Assistant",
      sources,
      followUps,
    })

    await tx.orm.public.Conversation.where({ id: conversationId }).update({
      updatedAt: new Date(),
    })

    return message
  })
}
