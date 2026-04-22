import { Router } from "express";
import * as postController from "../controllers/post.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { z } from "zod";

const router = Router();

const commentSchema = z.object({
  text: z
    .string()
    .min(1, "Comment cannot be empty")
    .max(500, "Comment too long"),
});

router.get("/user/:userId", postController.getUserPosts);
router.get("/:id", postController.getPost);
router.get("/:id/comments", postController.getComments);

router.use(authMiddleware);

router.get("/feed/all", postController.getFeed);
router.post("/", upload.single("image"), postController.createPost);
router.delete("/:id", postController.deletePost);
router.post("/:id/like", postController.likePost);
router.post("/:id/comment", validate(commentSchema), postController.addComment);

export default router;
