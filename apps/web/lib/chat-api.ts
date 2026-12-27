import axios, { type AxiosResponse } from "axios"
import { supabase } from "@/lib/supabase"

export type ChatSource = {
  id: number
  title: string
  url: string
  score: number
  favicon: string | null
}

export type ChatMessage = {
  id: number
  role: "User" | "Assistant"
  content: string
  sources: ChatSource[]
  followUps: string[]
}

export type ConversationSummary = {
  id: string
  title: string
}

export type Conversation = ConversationSummary & {
  messages: ChatMessage[]
}

type StreamMetadata = {
  conversationId: string
  messageId: number
  status: "completed"
}

type ChatResponse = {
  conversationId: string
  sources: ChatSource[]
  followUps: string[]
}

const CHAT_ENDPOINT = "/conversations"
const FOLLOW_UPS_TAG = "<FOLLOW_UPS>"
const SOURCES_TAG = "<SOURCES>"

async function getAccessToken() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession()

  if (error) {
    throw new Error(`Couldn't verify your session: ${error.message}`)
  }

  if (!session?.access_token) {
    throw new Error("Sign in to use Scoutly chat.")
  }

  return session.access_token
}

function getBackendUrl() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/+$/, "")

  if (!backendUrl) {
    throw new Error("NEXT_PUBLIC_BACKEND_URL is not configured.")
  }

  return backendUrl
}

function parseErrorResponse(error: unknown) {
  const body: unknown = axios.isAxiosError(error) ? error.response?.data : null
  if (typeof body === "object" && body !== null) {
    const record = body as Record<string, unknown>
    const message = record.message ?? record.error
    if (typeof message === "string" && message.trim()) return message
  }

  if (axios.isAxiosError(error) && error.response) {
    return `Request failed (${error.response.status}). Please try again.`
  }

  return error instanceof Error
    ? error.message
    : "Request failed. Please try again."
}

async function request<T>(
  sendRequest: () => Promise<AxiosResponse<T>>
): Promise<AxiosResponse<T>> {
  try {
    return await sendRequest()
  } catch (error) {
    if (axios.isCancel(error)) throw error
    throw new Error(parseErrorResponse(error))
  }
}

function parseSources(value: unknown): ChatSource[] {
  if (value === null || value === undefined) return []
  if (!Array.isArray(value)) {
    throw new Error("The chat service returned invalid source data.")
  }

  return value.map((item): ChatSource => {
    if (typeof item !== "object" || item === null) {
      throw new Error("The chat service returned invalid source data.")
    }

    const source = item as Record<string, unknown>
    if (
      typeof source.id !== "number" ||
      typeof source.title !== "string" ||
      typeof source.url !== "string" ||
      typeof source.score !== "number"
    ) {
      throw new Error("The chat service returned invalid source data.")
    }

    try {
      const url = new URL(source.url)
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        throw new Error("Unsupported source URL protocol.")
      }

      let favicon: string | null = null
      if (typeof source.favicon === "string") {
        try {
          const faviconUrl = new URL(source.favicon)
          if (
            faviconUrl.protocol === "https:" ||
            faviconUrl.protocol === "http:"
          ) {
            favicon = faviconUrl.toString()
          }
        } catch {
          favicon = null
        }
      }

      return {
        id: source.id,
        title: source.title,
        url: url.toString(),
        score: source.score,
        favicon,
      }
    } catch {
      throw new Error("The chat service returned an invalid source URL.")
    }
  })
}

function parseFollowUps(raw: string): string[] {
  const start = raw.lastIndexOf(FOLLOW_UPS_TAG)
  if (start === -1) return []

  const endTag = "</FOLLOW_UPS>"
  const end = raw.indexOf(endTag, start + FOLLOW_UPS_TAG.length)
  if (end === -1) return []

  try {
    const value: unknown = JSON.parse(
      raw.slice(start + FOLLOW_UPS_TAG.length, end).trim()
    )
    if (!Array.isArray(value)) return []

    return [
      ...new Set(
        value
          .filter(
            (item): item is string =>
              typeof item === "string" &&
              item.trim().length > 0 &&
              item.trim().length <= 300
          )
          .map((item) => item.trim())
      ),
    ].slice(0, 4)
  } catch {
    return []
  }
}

function getVisibleAnswer(raw: string) {
  const sourceStart = raw.indexOf(SOURCES_TAG)
  const beforeSources = sourceStart === -1 ? raw : raw.slice(0, sourceStart)
  const followUpsStart = beforeSources.lastIndexOf(FOLLOW_UPS_TAG)
  const answer =
    followUpsStart === -1
      ? beforeSources
      : beforeSources.slice(0, followUpsStart)

  if (sourceStart !== -1) return answer.trimEnd()

  const possibleTags = [SOURCES_TAG, FOLLOW_UPS_TAG]
  const incompleteTagLength = possibleTags.reduce((longest, tag) => {
    for (
      let length = Math.min(tag.length - 1, answer.length);
      length > 0;
      length--
    ) {
      if (answer.endsWith(tag.slice(0, length)))
        return Math.max(longest, length)
    }
    return longest
  }, 0)

  return answer.slice(0, answer.length - incompleteTagLength).trimEnd()
}

function parseBlock<T>(raw: string, tag: "SOURCES" | "METADATA" | "ERROR") {
  const expression = new RegExp(`<${tag}>\\s*([\\s\\S]*?)\\s*</${tag}>`)
  const match = raw.match(expression)
  if (!match?.[1]) return null

  try {
    return JSON.parse(match[1]) as T
  } catch {
    throw new Error(
      `The chat service returned invalid ${tag.toLowerCase()} data.`
    )
  }
}

export async function fetchConversations(): Promise<ConversationSummary[]> {
  const token = await getAccessToken()
  const response = await request(() =>
    axios.get<unknown>(`${getBackendUrl()}${CHAT_ENDPOINT}`, {
      headers: { Authorization: `Bearer ${token}` },
      adapter: "fetch",
      fetchOptions: { cache: "no-store" },
    })
  )

  const body = response.data
  if (typeof body !== "object" || body === null) {
    throw new Error("The chat service returned an invalid conversation list.")
  }

  const conversations = (body as Record<string, unknown>).conversations
  if (!Array.isArray(conversations)) {
    throw new Error("The chat service returned an invalid conversation list.")
  }

  return conversations.map((item): ConversationSummary => {
    if (typeof item !== "object" || item === null) {
      throw new Error("The chat service returned an invalid conversation list.")
    }
    const record = item as Record<string, unknown>
    if (typeof record.id !== "string") {
      throw new Error("The chat service returned an invalid conversation list.")
    }

    return {
      id: record.id,
      title:
        typeof record.title === "string" && record.title.trim()
          ? record.title
          : "New conversation",
    }
  })
}

export async function fetchConversation(
  conversationId: string,
  signal?: AbortSignal
): Promise<Conversation> {
  const token = await getAccessToken()
  const response = await request(() =>
    axios.get<unknown>(
      `${getBackendUrl()}${CHAT_ENDPOINT}/${encodeURIComponent(conversationId)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        adapter: "fetch",
        fetchOptions: { cache: "no-store" },
        signal,
      }
    )
  )

  const body = response.data
  if (typeof body !== "object" || body === null) {
    throw new Error("The chat service returned an invalid conversation.")
  }

  const conversation = (body as Record<string, unknown>).conversation
  if (typeof conversation !== "object" || conversation === null) {
    throw new Error("The chat service returned an invalid conversation.")
  }

  const record = conversation as Record<string, unknown>
  if (
    typeof record.id !== "string" ||
    record.id !== conversationId ||
    !Array.isArray(record.messages)
  ) {
    throw new Error("The chat service returned an invalid conversation.")
  }

  const messages = record.messages.map((item): ChatMessage => {
    if (typeof item !== "object" || item === null) {
      throw new Error("The chat service returned an invalid message.")
    }
    const message = item as Record<string, unknown>
    if (
      typeof message.id !== "number" ||
      (message.role !== "User" && message.role !== "Assistant") ||
      typeof message.content !== "string"
    ) {
      throw new Error("The chat service returned an invalid message.")
    }

    return {
      id: message.id,
      role: message.role,
      content: message.content,
      sources: parseSources(message.sources),
      followUps: Array.isArray(message.followUps)
        ? message.followUps.filter(
            (followUp): followUp is string => typeof followUp === "string"
          )
        : [],
    }
  })

  return {
    id: record.id,
    title: typeof record.title === "string" ? record.title : "New conversation",
    messages,
  }
}

export async function askQuestion({
  query,
  conversationId,
  signal,
  onAnswer,
  onConversationId,
}: {
  query: string
  conversationId?: string
  signal: AbortSignal
  onAnswer: (answer: string) => void
  onConversationId: (id: string) => void
}): Promise<ChatResponse> {
  const token = await getAccessToken()
  const endpoint = conversationId
    ? `${CHAT_ENDPOINT}/${encodeURIComponent(conversationId)}/messages`
    : CHAT_ENDPOINT
  const response = await request(() =>
    axios.post<ReadableStream<Uint8Array> | null>(
      `${getBackendUrl()}${endpoint}`,
      { query },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        responseType: "stream",
        adapter: "fetch",
        signal,
      }
    )
  )

  const conversationIdHeader = response.headers["x-conversation-id"]
  const responseConversationId =
    (typeof conversationIdHeader === "string" ? conversationIdHeader : null) ??
    conversationId
  if (!responseConversationId) {
    throw new Error("The chat service did not return a conversation ID.")
  }
  onConversationId(responseConversationId)

  if (!response.data) {
    throw new Error("The chat service did not provide a response stream.")
  }

  const reader = response.data.getReader()
  const decoder = new TextDecoder()
  let raw = ""

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      raw += decoder.decode(value, { stream: true })
      onAnswer(getVisibleAnswer(raw))
    }

    raw += decoder.decode()
    onAnswer(getVisibleAnswer(raw))
  } finally {
    reader.releaseLock()
  }

  const streamError = parseBlock<{ message?: string }>(raw, "ERROR")
  if (streamError) {
    throw new Error(streamError.message || "The answer could not be completed.")
  }

  const metadata = parseBlock<StreamMetadata>(raw, "METADATA")
  if (
    !metadata ||
    metadata.status !== "completed" ||
    metadata.conversationId !== responseConversationId ||
    !Number.isSafeInteger(metadata.messageId)
  ) {
    throw new Error("The answer was not saved. Please try again.")
  }

  const rawSources = parseBlock<unknown>(raw, "SOURCES")
  if (rawSources === null) {
    throw new Error("The chat service did not return answer sources.")
  }

  return {
    conversationId: responseConversationId,
    sources: parseSources(rawSources),
    followUps: parseFollowUps(raw),
  }
}
