"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { FormEvent, KeyboardEvent, RefObject } from "react"
import ReactMarkdown from "react-markdown"
import { useRouter } from "next/navigation"
import { LuArrowUp, LuExternalLink } from "react-icons/lu"
import {
  askQuestion,
  fetchConversation,
  type ChatMessage,
} from "@/lib/chat-api"
import { useChatHistory } from "@/lib/chat-history"
import { supabase } from "@/lib/supabase"

const suggestedPrompts = [
  {
    title: "Legal Insights",
    prompt:
      "Explore the latest updates and key discussions on legal topics today.",
  },
  {
    title: "Global Justice",
    prompt: "Discover important trends and changes shaping international law.",
  },
  {
    title: "Modern Law & Technology",
    prompt:
      "Explore the latest updates and key discussions on legal topics today.",
  },
]

function AnswerContent({ content }: { content: string }) {
  return (
    <div className="max-w-none text-sm leading-7 text-chat-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_blockquote]:border-l-2 [&_blockquote]:border-chat-foreground/20 [&_blockquote]:pl-4 [&_h1]:mt-7 [&_h1]:mb-3 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_li]:my-1 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-chat-foreground/5 [&_pre]:p-3 [&_strong]:font-semibold [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6">
      <ReactMarkdown
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

function ChatComposer({
  question,
  onQuestionChange,
  onSubmit,
  onKeyDown,
  questionInput,
  disabled,
  className,
}: {
  question: string
  onQuestionChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void
  questionInput: RefObject<HTMLTextAreaElement | null>
  disabled: boolean
  className: string
}) {
  return (
    <form onSubmit={onSubmit} className={className}>
      <label className="sr-only" htmlFor="chat-question">
        Ask a question
      </label>
      <div className="rounded-lg border border-chat-foreground/10 bg-chat-card p-3 text-left">
        <textarea
          ref={questionInput}
          id="chat-question"
          value={question}
          onChange={(event) => onQuestionChange(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask Scoutly"
          rows={2}
          disabled={disabled}
          className="max-h-40 min-h-16 w-full resize-none bg-transparent px-1 py-1 text-sm leading-6 text-chat-foreground outline-none placeholder:text-chat-muted disabled:opacity-60"
        />
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-chat-muted">
            Enter to ask · Shift + Enter for a new line
          </p>
          <button
            type="submit"
            aria-label="Send question"
            disabled={!question.trim() || disabled}
            className="flex size-8 cursor-pointer items-center justify-center rounded-md bg-primary text-primary-foreground transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <LuArrowUp aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>
    </form>
  )
}

export default function ChatExperience({
  conversationId,
}: {
  conversationId?: string
}) {
  const router = useRouter()
  const { refreshConversations } = useChatHistory()
  const [displayName, setDisplayName] = useState("there")
  const [question, setQuestion] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [startedConversationId, setStartedConversationId] = useState<
    string | undefined
  >()
  const [isLoadingConversation, setIsLoadingConversation] = useState(
    Boolean(conversationId)
  )
  const [conversationLoadAttempt, setConversationLoadAttempt] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const questionInput = useRef<HTMLTextAreaElement>(null)
  const messageEnd = useRef<HTMLDivElement>(null)
  const requestController = useRef<AbortController | null>(null)

  useEffect(() => {
    let isActive = true
    const loadUser = async () => {
      const { data, error: authError } = await supabase.auth.getUser()
      if (authError) {
        console.error("Failed to load chat greeting:", authError.message)
        return
      }
      if (!isActive) return

      const user = data.user
      const name = [
        user?.user_metadata.full_name,
        user?.user_metadata.name,
        user?.email?.split("@")[0],
      ].find(
        (value): value is string =>
          typeof value === "string" && value.trim().length > 0
      )
      setDisplayName(name ?? "there")
    }

    void loadUser()
    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    if (!conversationId) {
      setMessages([])
      setStartedConversationId(undefined)
      setIsLoadingConversation(false)
      setError(null)
      return
    }

    const controller = new AbortController()
    setMessages([])
    setStartedConversationId(undefined)
    setIsLoadingConversation(true)
    setError(null)

    void fetchConversation(conversationId, controller.signal)
      .then((conversation) => setMessages(conversation.messages))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Couldn't load this conversation."
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingConversation(false)
      })

    return () => controller.abort()
  }, [conversationId, conversationLoadAttempt])

  useEffect(() => {
    messageEnd.current?.scrollIntoView({ block: "end" })
  }, [messages, isLoadingConversation])

  useEffect(
    () => () => {
      requestController.current?.abort()
    },
    []
  )

  const updateMessage = useCallback(
    (messageId: number, update: (message: ChatMessage) => ChatMessage) => {
      setMessages((current) =>
        current.map((message) =>
          message.id === messageId ? update(message) : message
        )
      )
    },
    []
  )

  const sendQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = question.trim()
    if (!query || isSubmitting || isLoadingConversation) return

    const activeConversationId = conversationId ?? startedConversationId
    const userMessageId = -Date.now()
    const assistantMessageId = userMessageId - 1
    const userMessage: ChatMessage = {
      id: userMessageId,
      role: "User",
      content: query,
      sources: [],
      followUps: [],
    }
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: "Assistant",
      content: "",
      sources: [],
      followUps: [],
    }

    setQuestion("")
    setError(null)
    setMessages((current) => [...current, userMessage, assistantMessage])
    setIsSubmitting(true)

    const controller = new AbortController()
    requestController.current = controller

    try {
      const result = await askQuestion({
        query,
        conversationId: activeConversationId,
        signal: controller.signal,
        onConversationId: (id) => setStartedConversationId(id),
        onAnswer: (answer) => {
          updateMessage(assistantMessageId, (message) => ({
            ...message,
            content: answer,
          }))
        },
      })

      updateMessage(assistantMessageId, (message) => ({
        ...message,
        sources: result.sources,
        followUps: result.followUps,
      }))
      await refreshConversations()

      if (!conversationId) {
        router.replace(`/chat/${encodeURIComponent(result.conversationId)}`)
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(
          cause instanceof Error
            ? cause.message
            : "The answer couldn't be completed. Please try again."
        )
        updateMessage(assistantMessageId, (message) => ({
          ...message,
          content: "The answer couldn't be completed.",
        }))
        await refreshConversations()
      }
    } finally {
      if (requestController.current === controller) {
        requestController.current = null
        setIsSubmitting(false)
      }
    }
  }

  const handleQuestionKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  const hasConversation = Boolean(
    conversationId || startedConversationId || messages.length > 0
  )

  const retryLoading = () => {
    if (conversationId) {
      setError(null)
      setConversationLoadAttempt((attempt) => attempt + 1)
    }
  }

  const errorNotice = error ? (
    <div
      role="alert"
      className="w-full max-w-3xl text-left text-sm text-red-400"
    >
      <span>{error}</span>
      {conversationId && messages.length === 0 ? (
        <button
          type="button"
          onClick={retryLoading}
          className="ml-2 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
        >
          Try again
        </button>
      ) : null}
    </div>
  ) : null

  const composerDisabled =
    isLoadingConversation ||
    isSubmitting ||
    Boolean(conversationId && error && messages.length === 0)

  return (
    <main className="scrollbar-none flex min-h-0 flex-1 flex-col overflow-y-auto">
      {hasConversation ? (
        <>
          <section
            aria-label="Conversation"
            aria-busy={isLoadingConversation || isSubmitting}
            className="flex-1"
          >
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 py-8 sm:px-8">
              {isLoadingConversation && messages.length === 0 ? (
                <p role="status" className="text-sm text-chat-muted">
                  Loading conversation…
                </p>
              ) : null}

              {messages.map((message) => (
                <article
                  key={message.id}
                  className={
                    message.role === "User"
                      ? "ml-auto max-w-[90%] rounded-2xl bg-chat-card px-4 py-3 text-sm leading-6 sm:max-w-[80%]"
                      : "w-full"
                  }
                >
                  {message.role === "User" ? (
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  ) : (
                    <>
                      {message.content ? (
                        <AnswerContent content={message.content} />
                      ) : isSubmitting && !error ? (
                        <p role="status" className="text-sm text-chat-muted">
                          Searching the web and preparing an answer…
                        </p>
                      ) : null}

                      {message.sources.length > 0 ? (
                        <section
                          aria-label="Sources"
                          className="mt-5 border-t border-chat-foreground/10 pt-4"
                        >
                          <h2 className="mb-3 text-sm font-medium">Sources</h2>
                          <ul className="grid auto-rows-fr gap-2 sm:grid-cols-2">
                            {message.sources.map((source) => (
                              <li key={`${message.id}-${source.id}`}>
                                <a
                                  href={source.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex h-full min-w-0 items-start gap-3 rounded-md border border-chat-foreground/10 bg-chat-card px-3 py-2.5 text-sm transition-colors hover:border-chat-foreground/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                >
                                  {source.favicon ? (
                                    <img
                                      src={source.favicon}
                                      alt=""
                                      loading="lazy"
                                      className="mt-0.5 size-4 shrink-0 rounded-sm"
                                    />
                                  ) : (
                                    <LuExternalLink
                                      aria-hidden="true"
                                      className="mt-0.5 size-4 shrink-0 text-chat-muted"
                                    />
                                  )}
                                  <span className="min-w-0">
                                    <span className="line-clamp-2 block min-h-10 font-medium">
                                      {source.title}
                                    </span>
                                    <span className="mt-1 block truncate text-xs text-chat-muted">
                                      {new URL(source.url).hostname}
                                    </span>
                                  </span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </section>
                      ) : null}

                      {message.followUps.length > 0 ? (
                        <section
                          aria-label="Suggested follow-up questions"
                          className="mt-4 flex flex-wrap gap-2"
                        >
                          {message.followUps.map((followUp) => (
                            <button
                              key={followUp}
                              type="button"
                              onClick={() => {
                                setQuestion(followUp)
                                questionInput.current?.focus()
                              }}
                              className="rounded-full border border-chat-foreground/15 px-3 py-1.5 text-left text-xs text-chat-muted transition-colors hover:border-chat-foreground/30 hover:text-chat-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                              {followUp}
                            </button>
                          ))}
                        </section>
                      ) : null}
                    </>
                  )}
                </article>
              ))}
              <div ref={messageEnd} />
            </div>
          </section>
          <div className="sticky bottom-0 z-10 shrink-0 bg-chat-bg">
            {errorNotice ? (
              <div className="mx-auto mb-2 w-full max-w-3xl px-5 sm:px-8">
                {errorNotice}
              </div>
            ) : null}
            <ChatComposer
              question={question}
              onQuestionChange={setQuestion}
              onSubmit={sendQuestion}
              onKeyDown={handleQuestionKeyDown}
              questionInput={questionInput}
              disabled={composerDisabled}
              className="mx-auto w-full max-w-3xl shrink-0 px-5 pb-4 sm:px-8"
            />
          </div>
        </>
      ) : (
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center-safe px-5 py-4 text-center sm:px-8">
          <h1 className="text-3xl leading-tight font-medium tracking-wide sm:text-4xl">
            Hello, {displayName}
          </h1>
          <p className="text-2xl leading-tight font-medium tracking-wide text-chat-muted sm:text-4xl">
            Let&apos;s make your research easier.
          </p>
          <p className="mt-2 max-w-xl text-sm leading-6 text-chat-muted">
            Your personal AI assistant for web research and knowledge.
          </p>

          {errorNotice ? <div className="mt-5">{errorNotice}</div> : null}
          <ChatComposer
            question={question}
            onQuestionChange={setQuestion}
            onSubmit={sendQuestion}
            onKeyDown={handleQuestionKeyDown}
            questionInput={questionInput}
            disabled={composerDisabled}
            className="mt-7 w-full max-w-3xl"
          />

          <section
            aria-label="Suggested questions"
            className="mt-5 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {suggestedPrompts.map(({ title, prompt }) => (
              <button
                key={title}
                type="button"
                onClick={() => {
                  setQuestion(prompt)
                  questionInput.current?.focus()
                }}
                className="cursor-pointer rounded-lg border border-chat-foreground/10 bg-chat-card p-4 text-left transition-colors hover:border-chat-foreground/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="block text-sm font-medium text-chat-foreground">
                  {title}
                </span>
                <span className="mt-1 block text-xs leading-4 text-chat-muted">
                  {prompt}
                </span>
              </button>
            ))}
          </section>
        </div>
      )}
    </main>
  )
}
