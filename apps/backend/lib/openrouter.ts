import { OpenRouter } from "@openrouter/sdk"

if (!process.env.OPENROUTER_API_KEY) {
  throw new Error("OPENROUTER_API_KEY is missing")
}

export const openrouter = new OpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
  httpReferer: "http://localhost:3000",
  appTitle: "Scoutly",
})
