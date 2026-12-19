"use client"

import { supabase } from "@/lib/supabase"
import type { User } from "@supabase/supabase-js"
import axios from "axios"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Sidebar from "./_components/sidebar/sidebar"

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

  return (
    <div className="h-dvh overflow-hidden bg-workspace-shell text-workspace-shell-fg">
      <div className="relative flex h-full p-0 sm:p-4 sm:pl-2">
        <Sidebar user={user} onLogout={handleLogout} />
        <div className="w-full rounded-none bg-chat-bg text-chat-foreground sm:rounded-2xl">
          {children}
        </div>
      </div>
    </div>
  )
}
