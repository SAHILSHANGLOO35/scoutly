import { Router } from "express"
import { conversation, followUp } from "../../controllers/chat/chat.controller"

export const chatRouter = Router()

chatRouter.post("/scoutly", conversation)

chatRouter.post("/scoutly_follow_up", followUp)
