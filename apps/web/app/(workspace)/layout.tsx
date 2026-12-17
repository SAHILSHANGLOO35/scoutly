"use client"

import { supabase } from "@/lib/supabase"
import type { User } from "@supabase/supabase-js"
import axios from "axios"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)
  const navigate = useRouter()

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

  const handleLogout = () => {
    supabase.auth.signOut()
    navigate.push("/")
    setUser(null)
  }

  return (
    <div>
      <h1>Conversation Page</h1>
      <div>Email - {user?.email}</div>
      {user && (
        <div>
          <button className="border px-2 py-1" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
      {children}
    </div>
  )
}
