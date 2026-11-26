import express from "express"
import { createConversation, getConversations, getMessages, saveMessage, updateConversation } from "../controllers/chat.controller.js"

const router = express.Router()

// api's

// create conversation
router.get("/create-conversation",createConversation)

// get all conversation
router.get("/get-conversation",getConversations)

// update conversation
router.post("/update-conversation",updateConversation)

// save message
router.post("/save-message",saveMessage)

// get  messages
router.post("/get-message/:conversationId", getMessages)

export default router