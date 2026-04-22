import { Router } from "express";
import * as chatController from "../controllers/chat.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { z } from "zod";

const router = Router();

router.use(authMiddleware);

const messageSchema = z.object({
  text: z
    .string()
    .min(1, "Message cannot be empty")
    .max(1000, "Message too long"),
});

const conversationSchema = z.object({
  receiverId: z.number().int().positive("Invalid receiver ID"),
});

router
  .route("/")
  .get(chatController.getUserConversations)
  .post(validate(conversationSchema), chatController.getOrCreateConversation);

router
  .route("/:conversationId/messages")
  .get(chatController.getMessages)
  .post(validate(messageSchema), chatController.sendMessage);

router.put("/:conversationId/read", chatController.markAsRead);

export default router;
