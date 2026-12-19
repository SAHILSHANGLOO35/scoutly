"use client"

import { useState } from "react"
import type { User } from "@supabase/supabase-js"
import Image from "next/image"

import { SidebarToggle } from "@/public/icons/sidebar-toggle"
import { PenEdit } from "@/public/icons/pen-edit"
import SidebarItem from "./sidebar-item"
import { RecentChats } from "./recent-chats"
import { SidebarFooter } from "./sidebar-footer"

type SidebarProps = {
  user: User | null
  onLogout: () => Promise<boolean>
}

export default function Sidebar({ user, onLogout }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <div
      className={`fixed top-0 left-0 z-50 h-full shrink-0 overflow-hidden transition-[width] duration-300 ease-in-out sm:relative ${
        isOpen ? "w-64" : "mr-1.25 w-10"
      }`}
    >
      {/* Expanded Sidebar */}
      <div
        className={`absolute inset-y-0 left-0 flex w-64 flex-col justify-between pr-2 transition-opacity duration-200 ${
          isOpen
            ? "visible opacity-100 delay-100"
            : "pointer-events-none invisible opacity-0"
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col space-y-8">
          {/* Logo */}
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center">
              <h2 className="text-xl font-semibold tracking-tight">scoutly</h2>
            </div>

            <SidebarToggle
              className="size-7.5 cursor-pointer rounded-sm p-1 transition-colors duration-200 hover:bg-neutral-800"
              onClick={() => setIsOpen(false)}
            />
          </div>

          {/* New Chat */}
          <div className="space-y-1">
            <SidebarItem
              icon={<PenEdit className="size-4.75" />}
              label="New Chat"
            />
          </div>

          {/* Recent Sessions */}
          <div className="flex min-h-0 flex-1 flex-col space-y-3 pt-6">
            <div className="px-1.25 text-[13px] text-neutral-600">Sessions</div>

            <div className="relative -mr-4 min-h-0 flex-1">
              <div className="scrollbar-thin h-full space-y-1 overflow-y-auto overscroll-contain pr-4 [scrollbar-color:var(--color-neutral-700)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-neutral-500 [&::-webkit-scrollbar-track]:bg-transparent">
                <RecentChats title="First Scoutly Chatdkjhgfjhdfgjhsadjkgfhbjksdfglsdfg" />
                <RecentChats title="First Scoutly Chat" />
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

      {/* Collapsed Sidebar */}
      <div
        className={`absolute inset-y-0 left-0 flex w-10 flex-col justify-between transition-opacity duration-200 ${
          isOpen
            ? "pointer-events-none invisible opacity-0"
            : "visible opacity-100 delay-100"
        }`}
      >
        <div className="flex min-h-0 w-10 flex-1 flex-col space-y-6">
          {/* Logo row: same 40px height and position as expanded */}
          <div className="flex h-10 w-full items-center">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setIsOpen(true)}
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center"
            >
              <Image
                src="/images/logo-dark.png"
                alt="Scoutly Logo"
                draggable={false}
                width={35}
                height={35}
              />
            </button>
          </div>

          <div className="space-y-1">
            <SidebarItem
              icon={<PenEdit className="size-4.75" />}
              label="New Chat"
              collapsed
            />
          </div>
        </div>

        {/* Footer: avatar centered on the same point as the expanded footer's avatar */}
        <div className="mt-2 shrink-0">
          <SidebarFooter user={user} onLogout={onLogout} collapsed />
        </div>
      </div>
    </div>
  )
}
