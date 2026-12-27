"use client"

import { supabase } from "@/lib/supabase"
import type { User } from "@supabase/supabase-js"
import axios from "axios"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Sidebar from "./_components/sidebar/sidebar"
import { GoChevronDown } from "react-icons/go"

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)
  const navigate = useRouter()

  // get user
  useEffect(() => {
    const getUser = async () => {
      const { data, error } = await supabase.auth.getUser()

      if (error) {
        console.error(error.message)
        return
      }

      if (data.user) {
        setUser(data.user)

        // Remove the leftover empty OAuth URL fragment
        if (window.location.href.endsWith("#")) {
          window.history.replaceState(
            window.history.state,
            "",
            window.location.pathname + window.location.search
          )
        }
      }
    }

    getUser()
  }, [])

  // get conversations
  useEffect(() => {
    const getExistingConversations = async () => {
      if (user) {
        const {
          data: { session },
        } = await supabase.auth.getSession()

        const token = session?.access_token

        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/conversations`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        console.log(res.data)
      }
    }

    getExistingConversations()
  }, [user])

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error("Failed to sign out:", error.message)
      return false
    }

    navigate.push("/")
    setUser(null)
    return true
  }

  const avatarUrl =
    user?.user_metadata.avatar_url || user?.user_metadata?.picture

  return (
    <div className="h-dvh overflow-hidden bg-workspace-shell text-workspace-shell-fg">
      <div className="relative flex h-full p-0 sm:p-4 sm:pl-2">
        <Sidebar user={user} onLogout={handleLogout} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col rounded-none bg-chat-bg text-chat-foreground sm:rounded-2xl">
          <div className="flex w-full shrink-0 items-center justify-between px-4 py-2">
            <div className="hidden items-center justify-center gap-1.5 text-lg leading-none font-medium sm:flex">
              <span className="flex items-center">Scoutly 1.0</span>
              <GoChevronDown strokeWidth={1} className="shrink-0" />
            </div>
            <div className="relative ml-auto flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-neutral-800 text-sm font-semibold">
              {!user ? (
                <div className="absolute inset-0 animate-pulse rounded-md bg-neutral-700" />
              ) : avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="size-full object-cover brightness-105"
                />
              ) : (
                <span className="text-neutral-400">
                  {user.email?.[0]?.toUpperCase()}
                </span>
              )}
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
