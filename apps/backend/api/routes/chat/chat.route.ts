import { Router } from "express"
import {
  conversation,
  conversationById,
  followUp,
  getConversations,
} from "../../controllers/chat/chat.controller"
import { middleware } from "../../middlewares/middleware"

export const chatRouter = Router()

chatRouter.use(middleware)

// Get past conversations
chatRouter.get("/conversations", getConversations)

// Start a new conversation
chatRouter.post("/conversations", conversation)

// Get a specific conversation with messages
chatRouter.get("/conversations/:conversationId", conversationById)

// Continue an existing conversation
chatRouter.post("/conversations/:conversationId/messages", followUp)
