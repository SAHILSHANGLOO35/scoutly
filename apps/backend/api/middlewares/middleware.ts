import type { NextFunction, Request, Response } from "express"
import { createSupabaseClient } from "../../lib/supabaseClient"

const supabase = createSupabaseClient()

export const middleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Unauthorized User!",
      })
    }

    const token = authHeader.slice(7)

    const { data, error } = await supabase.auth.getUser(token)

    if (error || !data.user) {
      return res.status(401).json({
        message: "Unauthorized User!",
      })
    }

    req.userId = data.user.id

    next()
  } catch (error) {
    console.error("Authentication error:", error)

    return res.status(500).json({
      message: "Authentication failed",
    })
  }
}
