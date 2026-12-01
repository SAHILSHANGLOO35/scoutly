import type { Request, Response } from "express"

export const conversation = async (req: Request, res: Response) => {
  // Step 1 - get the query from the user

  // Step 2 - make sure user has access/credits to hit the endpoint

  // Step 3 - check if we have web search indez for a similar query

  // Step 4 - web search to gather sources

  // Step 5 - do some context engineering on the prompt + web search responses

  // Step 6 - hit the LLM and stream back the response

  // Step 7 - also stream back the sources and the follow up questions (ehich we can get from another parallel LLM call)

  return res.status(200).json({ message: "OK" })
}
