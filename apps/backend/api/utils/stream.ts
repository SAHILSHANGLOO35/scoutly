import type { Response } from "express"

export function initializeStream(res: Response, conversationId: string) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8")

  res.setHeader("Cache-Control", "no-cache, no-transform")
  res.setHeader("Connection", "keep-alive")
  res.setHeader("X-Accel-Buffering", "no")

  // Send the conversation ID before streaming the answer
  res.setHeader("X-Conversation-Id", conversationId)

  res.flushHeaders()
}

export function writeBlock(
  res: Response,
  name: "SOURCES" | "METADATA" | "ERROR",
  data: unknown
) {
  if (res.destroyed || res.writableEnded) return

  res.write(`\n\n<${name}>\n`)
  res.write(JSON.stringify(data))
  res.write(`\n</${name}>\n`)
}

export function closeStream(res: Response) {
  if (!res.destroyed && !res.writableEnded) {
    res.end()
  }
}
