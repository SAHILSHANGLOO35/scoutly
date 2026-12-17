"use client"

import { supabase } from "@/lib/supabase"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import type { MouseEvent, ReactNode } from "react"

type AuthLinkProps = {
  className: string
  children: ReactNode
}

export default function AuthLink({ className, children }: AuthLinkProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleClick = async (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()

    if (loading) return

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.getSession()

      if (error) throw error

      router.push(data.session ? "/chat" : "/signin")
    } catch (error) {
      console.error("Session check failed:", error)
      router.push("/signin")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Link
      href="/signin"
      onClick={handleClick}
      aria-busy={loading}
      className={className}
    >
      {children}
    </Link>
  )
}
