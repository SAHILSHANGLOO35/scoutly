import { Router } from "express"
import {
  conversation,
  conversationById,
  followUp,
  getConversations,
} from "../../controllers/chat/chat.controller"
import { middleware } from "../../middlewares/middleware"

export const chatRouter = Router()

// Past conversations
chatRouter.get("/conversations", middleware, getConversations)

chatRouter.get("/conversation/:conversationId", middleware, conversationById)

chatRouter.post("/conversation", middleware, conversation)

chatRouter.post("/conversation/follow_up", middleware, followUp)
