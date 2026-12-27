"use client"

import { useState } from "react"
import type { User } from "@supabase/supabase-js"
import Image from "next/image"

import { SidebarToggle } from "@/public/icons/sidebar-toggle"
import { PenEdit } from "@/public/icons/pen-edit"
import SidebarItem from "./sidebar-item"
import { RecentChats } from "./recent-chats"
import { SidebarFooter } from "./sidebar-footer"
import { useChatHistory } from "@/lib/chat-history"
import { useRouter } from "next/navigation"

type SidebarProps = {
  user: User | null
  onLogout: () => Promise<boolean>
}

export default function Sidebar({ user, onLogout }: SidebarProps) {
  const router = useRouter()
  const {
    conversations,
    isLoading: isLoadingConversations,
    error: conversationsError,
    refreshConversations,
  } = useChatHistory()
  // Desktop state (unchanged behaviour)
  const [isOpen, setIsOpen] = useState(true)
  // Mobile state (starts closed so the chat is full screen)
  const [mobileOpen, setMobileOpen] = useState(false)

  // Only called from click handlers, so window is always available
  const setOpen = (value: boolean) => {
    if (window.matchMedia("(max-width: 639px)").matches) {
      setMobileOpen(value)
    } else {
      setIsOpen(value)
    }
  }

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 sm:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        className={`fixed top-0 left-0 z-50 h-full shrink-0 overflow-hidden transition-[width,background-color] duration-300 ease-in-out sm:relative ${
          isOpen ? "sm:w-64" : "sm:mr-1.25 sm:w-10"
        } ${
          mobileOpen
            ? "max-sm:w-64 max-sm:bg-workspace-shell"
            : "max-sm:pointer-events-none max-sm:w-13"
        }`}
      >
        {/* Expanded Sidebar */}
        <div
          className={`absolute inset-y-0 left-0 flex w-64 flex-col justify-between pr-2 transition-opacity duration-200 max-sm:py-4 max-sm:pl-3 ${
            isOpen
              ? "sm:visible sm:opacity-100 sm:delay-100"
              : "sm:pointer-events-none sm:invisible sm:opacity-0"
          } ${
            mobileOpen
              ? "max-sm:visible max-sm:opacity-100 max-sm:delay-100"
              : "max-sm:pointer-events-none max-sm:invisible max-sm:opacity-0"
          }`}
        >
          <div className="flex min-h-0 flex-1 flex-col space-y-8">
            {/* Logo */}
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center">
                <h2 className="text-xl font-semibold tracking-tight">
                  scoutly
                </h2>
              </div>

              <SidebarToggle
                className="size-7.5 cursor-pointer rounded-sm p-1 transition-colors duration-200 hover:bg-neutral-800"
                onClick={() => setOpen(false)}
              />
            </div>

            {/* New Chat */}
            <div className="space-y-1">
              <SidebarItem
                icon={<PenEdit className="size-4.75" />}
                label="New Chat"
                onClick={() => router.push("/chat")}
              />
            </div>

            {/* Recent Sessions */}
            <div className="flex min-h-0 flex-1 flex-col space-y-3 pt-6">
              <div className="px-1.25 text-[13px] text-neutral-600">
                Sessions
              </div>

              <div className="relative -mr-4 min-h-0 flex-1">
                <div className="scrollbar-thin h-full space-y-1 overflow-y-auto overscroll-contain pr-4 [scrollbar-color:var(--color-neutral-700)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-neutral-500 [&::-webkit-scrollbar-track]:bg-transparent">
                  {isLoadingConversations && conversations.length === 0 ? (
                    <div className="h-8 animate-pulse rounded-md bg-neutral-800 px-1.25"></div>
                  ) : conversationsError ? (
                    <div className="px-1.25 py-2 text-xs text-neutral-500">
                      <p>{conversationsError}</p>
                      <button
                        type="button"
                        onClick={() => void refreshConversations()}
                        className="mt-2 underline underline-offset-2 hover:text-neutral-300 focus-visible:outline-2 focus-visible:outline-neutral-400"
                      >
                        Try again
                      </button>
                    </div>
                  ) : conversations.length > 0 ? (
                    conversations.map((conversation) => (
                      <RecentChats
                        key={conversation.id}
                        title={conversation.title}
                        link={`/chat/${encodeURIComponent(conversation.id)}`}
                      />
                    ))
                  ) : (
                    <p className="px-1.25 py-2 text-xs text-neutral-500">
                      Your conversations will appear here.
                    </p>
                  )}
                </div>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-linear-to-t from-neutral-950/30 to-transparent" />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-2 shrink-0">
            <SidebarFooter user={user} onLogout={onLogout} />
          </div>
        </div>

        {/* Collapsed Sidebar (on mobile: just the floating logo) */}
        <div
          className={`absolute inset-y-0 left-0 flex w-10 flex-col justify-between transition-opacity duration-200 max-sm:w-13 max-sm:pt-2 max-sm:pl-3 ${
            isOpen
              ? "sm:pointer-events-none sm:invisible sm:opacity-0"
              : "sm:visible sm:opacity-100 sm:delay-100"
          } ${
            mobileOpen
              ? "max-sm:pointer-events-none max-sm:invisible max-sm:opacity-0"
              : "max-sm:visible max-sm:opacity-100 max-sm:delay-100"
          }`}
        >
          <div className="flex min-h-0 w-10 flex-1 flex-col space-y-6">
            {/* Logo row: same 40px height and position as expanded */}
            <div className="flex h-10 w-full items-center">
              <button
                type="button"
                aria-label="Open sidebar"
                onClick={() => setOpen(true)}
                className="flex size-10 shrink-0 cursor-pointer items-center justify-center max-sm:pointer-events-auto"
              >
                <Image
                  src="/images/logo-dark.png"
                  alt="Scoutly Logo"
                  draggable={false}
                  width={30}
                  height={3}
                  className="max-sm:hidden"
                />
                <SidebarToggle className="hidden size-6 max-sm:block" />
              </button>
            </div>

            <div className="space-y-1 max-sm:hidden">
              <SidebarItem
                icon={<PenEdit className="size-4.75" />}
                label="New Chat"
                collapsed
              />
            </div>
          </div>

          {/* Footer: avatar centered on the same point as the expanded footer's avatar */}
          <div className="mt-2 shrink-0 max-sm:hidden">
            <SidebarFooter user={user} onLogout={onLogout} collapsed />
          </div>
        </div>
      </div>
    </>
  )
}
