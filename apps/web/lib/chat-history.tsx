"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import { fetchConversations, type ConversationSummary } from "@/lib/chat-api"

type ChatHistoryContextValue = {
  conversations: ConversationSummary[]
  isLoading: boolean
  error: string | null
  refreshConversations: () => Promise<void>
}

const ChatHistoryContext = createContext<ChatHistoryContextValue | null>(null)

export function ChatHistoryProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const requestId = useRef(0)

  const refreshConversations = useCallback(async () => {
    const currentRequestId = ++requestId.current
    setIsLoading(true)
    setError(null)

    try {
      const result = await fetchConversations()
      if (currentRequestId === requestId.current) setConversations(result)
    } catch (cause) {
      if (currentRequestId === requestId.current) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Couldn't load your conversations."
        )
      }
    } finally {
      if (currentRequestId === requestId.current) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refreshConversations()
  }, [refreshConversations])

  return (
    <ChatHistoryContext.Provider
      value={{ conversations, isLoading, error, refreshConversations }}
    >
      {children}
    </ChatHistoryContext.Provider>
  )
}

export function useChatHistory() {
  const context = useContext(ChatHistoryContext)
  if (!context) {
    throw new Error("useChatHistory must be used inside ChatHistoryProvider.")
  }
  return context
}
