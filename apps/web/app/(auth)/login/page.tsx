"use client"

import { supabase } from "@/lib/supabase"

export default function Auth() {
  const handleAuth = async (provider: "google" | "github") => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/conversation`,
      },
    })

    if (error) {
      console.error("Authentication error:", error.message)
      alert(error.message)
    }
  }

  return (
    <div className="flex flex-col items-start space-y-4">
      <button className="border p-2" onClick={() => handleAuth("google")}>
        Login with Google
      </button>

      <button className="border p-2" onClick={() => handleAuth("github")}>
        Login with GitHub
      </button>
    </div>
  )
}
