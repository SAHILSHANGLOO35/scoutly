"use client"

import { supabase } from "@/lib/supabase"
import type { User } from "@supabase/supabase-js"
import { useEffect, useRef, useState } from "react"
import { LuArrowUp } from "react-icons/lu"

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

export default function ChatPage() {
  const [user, setUser] = useState<User | null>(null)
  const [question, setQuestion] = useState("")
  const questionInput = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    let isActive = true

    const getUser = async () => {
      const { data, error } = await supabase.auth.getUser()

      if (error) {
        console.error("Failed to load chat greeting:", error.message)
        return
      }

      if (isActive) setUser(data.user)
    }

    void getUser()

    return () => {
      isActive = false
    }
  }, [])

  const displayName =
    [
      user?.user_metadata.full_name,
      user?.user_metadata.name,
      user?.email?.split("@")[0],
    ].find(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0
    ) ?? "there"

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-5 py-12 text-center sm:px-8">
        <h1 className="text-3xl leading-tight font-medium tracking-wide sm:text-4xl">
          Hello, {displayName}
        </h1>
        <p className="text-2xl leading-tight font-medium tracking-wide text-chat-muted sm:text-4xl">
          Let's make your research easier.
        </p>
        <p className="mt-2 max-w-xl text-sm leading-6 text-chat-muted">
          Your personal AI assistant for documents, research, and knowledge.
        </p>

        <div className="mt-7 w-full max-w-3xl rounded-lg border border-chat-foreground/10 bg-chat-card p-3 text-left">
          <label className="sr-only" htmlFor="chat-question">
            Ask a question
          </label>
          <textarea
            ref={questionInput}
            id="chat-question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask Scoutly"
            rows={2}
            className="max-h-40 min-h-16 w-full resize-none bg-transparent px-1 py-1 text-base leading-6 text-chat-foreground outline-none placeholder:text-chat-muted"
          />
          <div className="flex justify-end pt-2">
            <button
              type="button"
              aria-label="Submit question"
              disabled={!question.trim()}
              className="flex size-8 cursor-pointer items-center justify-center rounded-md bg-primary text-primary-foreground transition-all duration-200 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <LuArrowUp aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>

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
    </main>
  )
}
